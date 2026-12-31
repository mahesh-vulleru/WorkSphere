import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyPreferences, categories, updatePreferences,
  type Action, type Activity, type ActivitySource, type Preferences,
} from './activity';

function readPreferences(key: string): Preferences {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

// The timeline remounts this hook when the account changes.
export function useClientActivities(load: ActivitySource['load'], storageKey: string) {
  const [events, setEvents] = useState<Activity[]>([]);
  const [preferences, setPreferences] = useState(() => readPreferences(storageKey));
  const [temporary, setTemporary] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const rows = await load(controller.signal);
      if (controller.signal.aborted) return;
      const ids = new Set<string>();
      for (const row of rows) {
        if (!row.id || ids.has(row.id) || !categories.includes(row.category)
          || typeof row.title !== 'string' || typeof row.description !== 'string'
          || !Number.isFinite(row.timestamp) || isNaN(new Date(row.timestamp).getTime())) {
          throw new Error('Invalid activity');
        }
        ids.add(row.id);
      }
      setEvents([...rows].sort((a, b) => b.timestamp - a.timestamp));
    } catch {
      if (!controller.signal.aborted) {
        setEvents([]);
        setFailed(true);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, [load]);

  useEffect(() => {
    void refresh();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [refresh]);

  function manage(action: Action) {
    const next = updatePreferences(preferences, events, action);
    setPreferences(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }

  return { items: applyPreferences(events, preferences), refresh, manage, loading, failed, temporary };
}

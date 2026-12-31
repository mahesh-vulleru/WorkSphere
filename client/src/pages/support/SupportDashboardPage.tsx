import { useCallback, useEffect, useState } from 'react';
import { DisputeQueue } from '../../components/support/DisputeQueue';
import { TicketInbox } from '../../components/support/TicketInbox';
import {
  fetchSupportDisputes,
  fetchSupportTickets,
  type SupportDispute,
  type SupportTicket,
} from '../../services/supportService';

export function SupportDashboardPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [disputes, setDisputes] = useState<SupportDispute[]>([]);
  const [disputesLoading, setDisputesLoading] = useState(true);
  const [disputesError, setDisputesError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSupportTickets();
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load support tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDisputes = useCallback(async () => {
    setDisputesLoading(true);
    setDisputesError(null);
    try {
      const data = await fetchSupportDisputes();
      setDisputes(data);
    } catch (err) {
      setDisputesError(err instanceof Error ? err.message : 'Failed to load disputes.');
    } finally {
      setDisputesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
    void loadDisputes();
  }, [loadTickets, loadDisputes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Support Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor support ticket metrics, incoming queues, and resolution workflows.
        </p>
      </div>

      <TicketInbox
        tickets={tickets}
        loading={loading}
        error={error}
        onRetry={() => void loadTickets()}
        onTicketUpdated={(updated) =>
          setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
        }
      />

      <DisputeQueue
        disputes={disputes}
        loading={disputesLoading}
        error={disputesError}
        onRetry={() => void loadDisputes()}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { decodeImage } from './ClientImageValidator';
import { compressImage, defaults, drawCrop } from './clientImageCompression';

export function useClientLogo(saveImage: (image: Blob | null, signal: AbortSignal) => Promise<void>, preview: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [selection, setSelection] = useState<{ file: File; bitmap: ImageBitmap }>();
  const [settings, setSettings] = useState(defaults);
  const [output, setOutput] = useState<Blob>();
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => { pending.current?.abort(); }, []);
  useEffect(() => () => selection?.bitmap.close(), [selection]);

  useEffect(() => {
    if (!selection || !canvas.current) return;
    const target = canvas.current;
    let cancelled = false;
    const failed = () => {
      if (!cancelled) setError('Could not process this image. Reset or choose another file.');
    };
    try {
      drawCrop(target, selection.bitmap, settings);
    } catch {
      failed();
      return;
    }
    const timer = window.setTimeout(() => {
      compressImage(target).then(blob => {
        if (!cancelled) setOutput(blob);
      }, failed);
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selection, settings]);

  function reset(remove = false) {
    setSelection(undefined);
    setSettings(defaults);
    setOutput(undefined);
    setRemoved(remove);
    setMessage('');
    setError('');
  }

  async function select(files: FileList) {
    if (pending.current || !files.length) return;
    setMessage('');
    if (files.length !== 1) {
      setError('Choose one file at a time.');
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy('Checking image…');
    try {
      const file = files[0];
      const bitmap = await decodeImage(file);
      if (controller.signal.aborted) {
        bitmap.close();
        return;
      }
      reset();
      setSelection({ file, bitmap });
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Invalid image.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy('');
    }
  }

  async function save() {
    if (pending.current || (!removed && !output)) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(preview ? 'Saving preview…' : 'Saving image…');
    setError('');
    try {
      await saveImage(output ?? null, controller.signal);
      if (controller.signal.aborted) return;
      reset();
      setMessage(preview ? 'Preview saved in memory only. Nothing was uploaded.' : 'Image changes saved.');
    } catch {
      if (!controller.signal.aborted) setError('Image changes could not be saved. Please retry.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy('');
    }
  }

  function adjust(next: typeof settings) {
    setError('');
    setOutput(undefined);
    setSettings({ ...next });
  }

  return {
    canvas, selection, settings, output, removed, busy, error, message,
    dirty: Boolean(selection || removed), adjust, reset, select, save,
  };
}

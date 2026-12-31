import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';

interface JobDeadlineCountdownProps {
  deadlineIso: string;
}

function getRemaining(deadlineIso: string) {
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, label: 'Deadline passed' };
  }
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return {
    expired: false,
    label: days > 0 ? `${days}d ${hours}h left` : `${hours}h ${minutes}m left`,
  };
}

export function JobDeadlineCountdown({ deadlineIso }: JobDeadlineCountdownProps) {
  const [remaining, setRemaining] = useState(() => getRemaining(deadlineIso));

  useEffect(() => {
    setRemaining(getRemaining(deadlineIso));
    const timer = window.setInterval(() => {
      setRemaining(getRemaining(deadlineIso));
    }, 60000);
    return () => window.clearInterval(timer);
  }, [deadlineIso]);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
        remaining.expired
          ? 'bg-rose-50 text-rose-700'
          : 'bg-amber-50 text-amber-700'
      }`}
    >
      <Timer className="h-3.5 w-3.5" />
      {remaining.label}
    </span>
  );
}

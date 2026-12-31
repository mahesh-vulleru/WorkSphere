import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({ label = 'Loading...', className = '' }: SpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 py-8 text-slate-500 ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

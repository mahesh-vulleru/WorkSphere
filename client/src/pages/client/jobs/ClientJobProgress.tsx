import { Check } from 'lucide-react';

export const steps = ['Job details', 'Skills and experience', 'Budget and timeline', 'Review and publish'];

export function ClientJobProgress({ step }: { step: number }) {
  return (
    <ol aria-label="Job creation progress" className="mb-5 grid grid-cols-4 gap-2">
      {steps.map((label, index) => (
        <li key={label} aria-current={index === step ? 'step' : undefined}
          className={`flex flex-col items-center gap-2 rounded-lg border-b-2 px-1 py-3 text-center text-xs font-medium sm:text-sm
            ${index <= step ? 'border-brand-600 text-brand-700' : 'border-slate-200 text-slate-500'}`}>
          <span className={`grid h-7 w-7 place-items-center rounded-full ${index <= step ? 'bg-brand-600 text-white' : 'bg-slate-100'}`}>
            {index < step ? <Check size={16} aria-hidden /> : index + 1}
          </span>
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{['Details', 'Skills', 'Budget', 'Review'][index]}</span>
        </li>
      ))}
    </ol>
  );
}

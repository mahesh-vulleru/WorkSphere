import type { HTMLAttributes } from 'react';

export type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/80',
  brand: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80',
  danger: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80',
};

export function Badge({ variant = 'neutral', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

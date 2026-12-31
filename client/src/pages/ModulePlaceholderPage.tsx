import { Layers } from 'lucide-react';
import { EmptyState } from '../components/ui';

interface ModulePlaceholderPageProps {
  title: string;
  owner: string;
  description: string;
}

export function ModulePlaceholderPage({ title, owner, description }: ModulePlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{owner}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      </div>
      <EmptyState icon={Layers} title={`${title} Module`} description={description} />
    </div>
  );
}

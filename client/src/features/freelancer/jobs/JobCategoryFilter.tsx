export const JOB_CATEGORIES = [
  'All',
  'Web Development',
  'Backend Development',
  'UI/UX Design',
  'Mobile Development',
  'Data Science',
] as const;

interface JobCategoryFilterProps {
  value: string;
  onChange: (category: string) => void;
}

export function JobCategoryFilter({ value, onChange }: JobCategoryFilterProps) {
  return (
    <select
      aria-label="Filter jobs by category"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
    >
      {JOB_CATEGORIES.map((category) => (
        <option key={category} value={category === 'All' ? '' : category}>
          {category}
        </option>
      ))}
    </select>
  );
}

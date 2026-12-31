export const AVAILABLE_SKILLS = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'MongoDB',
  'Figma',
] as const;

interface JobSkillsFilterProps {
  selected: string[];
  onChange: (skills: string[]) => void;
}

export function JobSkillsFilter({ selected, onChange }: JobSkillsFilterProps) {
  const toggleSkill = (skill: string) => {
    onChange(
      selected.includes(skill)
        ? selected.filter((s) => s !== skill)
        : [...selected, skill]
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-slate-500">Skills:</span>
      {AVAILABLE_SKILLS.map((skill) => {
        const active = selected.includes(skill);
        return (
          <button
            key={skill}
            type="button"
            onClick={() => toggleSkill(skill)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              active
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {skill}
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
        >
          Clear
        </button>
      )}
    </div>
  );
}

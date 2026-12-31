import { useId, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { catalog, levels, normalizeSkill, skillError } from './ClientJobValidation';
import { control, secondary, type StepProps } from './ClientJobBasicDetails';

const allSkills = Array.from(new Set(catalog.flatMap(category => category.skills))).sort();

export function ClientJobSkillsSelector({ job, change, errors }: StepProps) {
  const [term, setTerm] = useState('');
  const [warning, setWarning] = useState('');
  const list = useId();
  const suggested = catalog.find(item => item.name === job.category)?.skills ?? [];
  const available = (item: string) => !skillError(job.skills, item);

  function add(value: string) {
    const error = skillError(job.skills, value);
    setWarning(error);
    if (error) return;
    change({ skills: [...job.skills, normalizeSkill(value)] });
    setTerm('');
  }

  return (
    <div className="space-y-5 text-sm">
      <label className="block font-medium">Required experience
        <select className={control} value={job.experience} aria-invalid={Boolean(errors.experience)}
          onChange={event => change({ experience: event.target.value })}>
          <option value="">Select experience</option>
          {levels.map(level => <option key={level}>{level}</option>)}
        </select>
      </label>
      <div>
        <div className="flex items-end gap-2">
          <label className="min-w-0 flex-1 font-medium">Search or add a skill
            <input list={list} className={control} value={term} maxLength={48} placeholder="Type a skill, then press Enter"
              onChange={e => { setTerm(e.target.value); setWarning(''); }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  add(term);
                }
              }} />
          </label>
          <datalist id={list}>{allSkills.filter(available).map(item => <option key={item} value={item} />)}</datalist>
          <button type="button" className={secondary} onClick={() => add(term)}>Add skill</button>
        </div>
        {warning && <p role="alert" className="mt-2 text-rose-700">{warning}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {job.skills.map(skill => (
          <button key={skill} type="button" aria-label={`Remove ${skill}`}
            className="flex max-w-full items-center gap-2 rounded-full bg-brand-50 px-3 py-2 text-brand-700 hover:bg-brand-100"
            onClick={() => { setWarning(''); change({ skills: job.skills.filter(item => item !== skill) }); }}>
            <span className="break-all">{skill}</span><X size={15} aria-hidden />
          </button>
        ))}
      </div>
      {suggested.some(available) && (
        <div>
          <h3 className="mb-2 font-medium">Suggested for {job.category}</h3>
          <div className="flex flex-wrap gap-2">
            {suggested.filter(available).map(skill => (
              <button type="button" key={skill} className={`${secondary} inline-flex items-center gap-1`} onClick={() => add(skill)}>
                <Plus size={14} aria-hidden />{skill}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

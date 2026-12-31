export const catalog = [
  { name: 'Development & IT', areas: ['Web development', 'Mobile apps', 'Infrastructure'], skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS'] },
  { name: 'Design & Creative', areas: ['UI/UX design', 'Brand identity', 'Illustration'], skills: ['Figma', 'Prototyping', 'Illustrator', 'Photoshop'] },
  { name: 'AI & Machine Learning', areas: ['Machine learning', 'Natural language processing', 'Computer vision'], skills: ['Python', 'PyTorch', 'TensorFlow', 'NLP'] },
  { name: 'Growth & Marketing', areas: ['SEO', 'Social media', 'Advertising'], skills: ['SEO', 'Google Ads', 'Email marketing', 'Analytics'] },
  { name: 'Writing & Content', areas: ['Copywriting', 'Editing', 'Technical writing'], skills: ['Copywriting', 'Editing', 'Research', 'SEO'] },
  { name: 'Video & Animation', areas: ['Video editing', 'Motion graphics', '3D animation'], skills: ['Premiere Pro', 'After Effects', 'Blender'] },
  { name: 'Data & Analytics', areas: ['Data analysis', 'Dashboards', 'Data engineering'], skills: ['SQL', 'Python', 'Tableau', 'Power BI'] },
  { name: 'Product & Strategy', areas: ['Product management', 'Business strategy', 'Market research'], skills: ['Agile', 'Product strategy', 'Research', 'Jira'] },
];

export const projectTypes = ['One-time project', 'Ongoing work'];
export const locations = ['Remote', 'Onsite', 'Hybrid'];
export const levels = ['Entry level', 'Intermediate', 'Expert'];
export const currencies = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'];

export function emptyJob() {
  return {
    title: '', description: '', category: '', subcategory: '', projectType: '', workplace: '',
    skills: [] as string[], experience: '', budgetType: 'fixed', currency: 'USD',
    budgetMin: '', budgetMax: '', hours: '', deadline: '', start: '', completion: '',
  };
}

export type Job = ReturnType<typeof emptyJob>;
export type Errors = Partial<Record<keyof Job, string>>;
export const stepFields: (keyof Job)[][] = [
  ['title', 'description', 'category', 'subcategory', 'projectType', 'workplace'],
  ['experience', 'skills'],
  ['budgetType', 'currency', 'budgetMin', 'budgetMax', 'hours', 'deadline', 'start', 'completion'],
];

export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}

function validDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date;
}

export function duration(start: string, end: string) {
  if (!validDate(start) || !validDate(end) || end < start) return null;
  return (Date.parse(end) - Date.parse(start)) / 86400000 + 1;
}

export function normalizeSkill(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

export function skillError(skills: string[], candidate: string) {
  const skill = normalizeSkill(candidate);
  if (!skill || skill.length > 48) return 'Enter a skill of 1–48 characters.';
  if (skills.some(item => normalizeSkill(item).toLowerCase() === skill.toLowerCase())) return 'This skill is already selected.';
  return '';
}

function amount(value: string) {
  return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0 && Number(value) <= 100000000;
}

export function estimate(job: Job) {
  const hourly = job.budgetType === 'hourly';
  if (!amount(job.budgetMin) || !amount(job.budgetMax) || +job.budgetMin > +job.budgetMax) return null;
  if (hourly && (!/^\d+$/.test(job.hours) || +job.hours < 1 || +job.hours > 100000)) return null;
  const multiplier = hourly ? +job.hours : 1;
  const cost = (value: string) => Math.round(Number(value) * 100) * multiplier / 100;
  return { min: cost(job.budgetMin), max: cost(job.budgetMax) };
}

export function formattedCost(job: Job) {
  const total = estimate(job);
  if (!total || !currencies.includes(job.currency)) return 'Not calculated';
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: job.currency });
  return total.min === total.max ? money.format(total.min) : `${money.format(total.min)} – ${money.format(total.max)}`;
}

export function validateJob(job: Job, today = localDate()): Errors {
  const errors: Errors = {};
  const category = catalog.find(item => item.name === job.category);
  if (job.title.trim().length < 5 || job.title.length > 120) errors.title = 'Use 5–120 characters for the title.';
  if (job.description.trim().length < 40 || job.description.length > 5000) errors.description = 'Describe your project in 40–5,000 characters.';
  if (!category) errors.category = 'Choose a category.';
  if (!category?.areas.includes(job.subcategory)) errors.subcategory = 'Choose a matching subcategory.';
  if (!projectTypes.includes(job.projectType)) errors.projectType = 'Choose a project type.';
  if (!locations.includes(job.workplace)) errors.workplace = 'Select a work arrangement.';
  if (!levels.includes(job.experience)) errors.experience = 'Choose an experience level.';
  if (!job.skills.length || job.skills.some((skill, i) => skillError(job.skills.slice(0, i), skill))) {
    errors.skills = 'Add at least one skill without duplicates.';
  }
  if (!['fixed', 'hourly'].includes(job.budgetType)) errors.budgetType = 'Select a budget type.';
  if (!currencies.includes(job.currency)) errors.currency = 'Choose a currency.';
  if (!amount(job.budgetMin)) errors.budgetMin = 'Minimum must be positive, up to 100 million, with at most two decimals.';
  if (!amount(job.budgetMax)) errors.budgetMax = 'Maximum must be positive, up to 100 million, with at most two decimals.';
  else if (+job.budgetMax < +job.budgetMin) errors.budgetMax = 'Maximum must be at least the minimum.';
  if (job.budgetType === 'hourly' && (!/^\d+$/.test(job.hours) || +job.hours < 1 || +job.hours > 100000)) {
    errors.hours = 'Enter 1–100,000 whole working hours.';
  }
  if (!validDate(job.deadline) || job.deadline < today) errors.deadline = 'Applications must close today or later.';
  if (!validDate(job.start) || job.start < today || job.start < job.deadline) errors.start = 'Start on or after the application deadline.';
  if (!validDate(job.completion) || job.completion < today || job.completion < job.start) errors.completion = 'Finish on or after the start date.';
  return errors;
}

export function nextStep(step: number, errors: Errors) {
  const blocked = stepFields.findIndex(fields => fields.some(key => errors[key]));
  return blocked >= 0 && blocked <= step ? blocked : Math.min(step + 1, 3);
}

export function completionPercent(job: Job, errors: Errors) {
  const required = stepFields.flat().filter(key => key !== 'hours' || job.budgetType === 'hourly');
  return Math.round(100 * required.filter(key => !errors[key]).length / required.length);
}

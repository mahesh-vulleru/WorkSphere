import type { Request, Response } from 'express';

const JOBS = [
  {
    id: 'job-1',
    title: 'React + TypeScript Admin Dashboard',
    clientName: 'Northstar Labs',
    category: 'Web Development',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    budgetType: 'fixed',
    budgetMin: 1200,
    budgetMax: 1800,
    currency: 'USD',
    postedAt: '2026-12-30T09:00:00.000Z',
    description: 'Build a responsive analytics dashboard consuming REST endpoints.',
  },
  {
    id: 'job-2',
    title: 'Node.js REST API & MongoDB Schema',
    clientName: 'Peak Commerce',
    category: 'Backend Development',
    skills: ['Node.js', 'Express', 'MongoDB'],
    budgetType: 'hourly',
    budgetMin: 35,
    budgetMax: 55,
    currency: 'USD',
    postedAt: '2026-12-29T14:30:00.000Z',
    description: 'Design and implement secure Express APIs with role-based access control.',
  },
];

export function listFreelancerJobs(req: Request, res: Response): void {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const category =
    typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
  const rawSkills = typeof req.query.skills === 'string' ? req.query.skills : '';
  const requiredSkills = rawSkills
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const budgetType =
    typeof req.query.budgetType === 'string' ? req.query.budgetType.trim().toLowerCase() : '';
  const minBudget = req.query.minBudget !== undefined ? Number(req.query.minBudget) : undefined;
  const maxBudget = req.query.maxBudget !== undefined ? Number(req.query.maxBudget) : undefined;
  const filtered = JOBS.filter((job) => {
    const matchesSearch =
      !search ||
      job.title.toLowerCase().includes(search) ||
      job.description.toLowerCase().includes(search) ||
      job.skills.some((s) => s.toLowerCase().includes(search));
    const matchesCategory = !category || job.category.toLowerCase() === category;
    const jobSkills = job.skills.map((s) => s.toLowerCase());
    const matchesSkills =
      requiredSkills.length === 0 || requiredSkills.every((s) => jobSkills.includes(s));
    const matchesType = !budgetType || job.budgetType === budgetType;
    const matchesMin = minBudget === undefined || Number.isNaN(minBudget) || job.budgetMax >= minBudget;
    const matchesMax = maxBudget === undefined || Number.isNaN(maxBudget) || job.budgetMin <= maxBudget;
    return (
      matchesSearch &&
      matchesCategory &&
      matchesSkills &&
      matchesType &&
      matchesMin &&
      matchesMax
    );
  });
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);
  res.status(200).json({
    items,
    page,
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
  });
}

export function getFreelancerJobDetail(req: Request, res: Response): void {
  const { jobId } = req.params;
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) {
    res.status(404).json({ message: 'Job not found.' });
    return;
  }
  res.status(200).json({
    ...job,
    estimatedDuration: job.budgetType === 'fixed' ? '2 - 4 weeks' : '1 - 3 months',
    requirements: [
      'Strong experience with the listed skills',
      'Clean, well-structured, responsive implementation',
      'Clear async communication and milestone updates',
    ],
    client: {
      name: job.clientName,
      location: 'United States',
      rating: 4.8,
      jobsPosted: 12,
    },
  });
}

const savedJobs = new Set<string>(['job-1']);

export function listSavedJobs(_req: Request, res: Response): void {
  res.status(200).json(Array.from(savedJobs));
}

export function saveJob(req: Request, res: Response): void {
  const { jobId } = req.params;
  if (!JOBS.some((j) => j.id === jobId)) {
    res.status(404).json({ message: 'Job not found.' });
    return;
  }
  savedJobs.add(jobId);
  res.status(200).json(Array.from(savedJobs));
}

export function unsaveJob(req: Request, res: Response): void {
  const { jobId } = req.params;
  savedJobs.delete(jobId);
  res.status(200).json(Array.from(savedJobs));
}

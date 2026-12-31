import type { FreelancerJobDetail, FreelancerJobSummary, JobListResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export const MOCK_JOBS: FreelancerJobSummary[] = [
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
  {
    id: 'job-3',
    title: 'SaaS Landing Page Redesign',
    clientName: 'BrightFlow',
    category: 'UI/UX Design',
    skills: ['Figma', 'Tailwind CSS', 'React'],
    budgetType: 'fixed',
    budgetMin: 700,
    budgetMax: 1000,
    currency: 'USD',
    postedAt: '2026-12-28T11:15:00.000Z',
    description: 'Modernize our marketing site with mobile-first responsive layouts.',
  },
];

export async function fetchFreelancerJobs(
  page = 1,
  limit = 10,
  search = '',
  category = '',
  skills: string[] = [],
  budgetType = '',
  minBudget?: number,
  maxBudget?: number
): Promise<JobListResponse> {
  const query = search.trim().toLowerCase();
  const cat = category.trim().toLowerCase();
  const skillSet = skills.map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    const filtered = MOCK_JOBS.filter((job) => {
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.skills.some((s) => s.toLowerCase().includes(query));
      const matchesCategory = !cat || job.category.toLowerCase() === cat;
      const jobSkills = job.skills.map((s) => s.toLowerCase());
      const matchesSkills =
        skillSet.length === 0 || skillSet.every((s) => jobSkills.includes(s));
      const matchesType = !budgetType || job.budgetType === budgetType;
      const matchesMin = minBudget === undefined || job.budgetMax >= minBudget;
      const matchesMax = maxBudget === undefined || job.budgetMin <= maxBudget;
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
    return {
      items,
      page,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    };
  }
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (query) params.set('search', search.trim());
  if (cat) params.set('category', category.trim());
  if (skillSet.length > 0) params.set('skills', skills.join(','));
  if (budgetType) params.set('budgetType', budgetType);
  if (minBudget !== undefined) params.set('minBudget', String(minBudget));
  if (maxBudget !== undefined) params.set('maxBudget', String(maxBudget));
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/jobs?${params.toString()}`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load jobs (${res.status})`);
  return res.json() as Promise<JobListResponse>;
}

export async function fetchFreelancerJobDetail(jobId: string): Promise<FreelancerJobDetail> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    const job = MOCK_JOBS.find((j) => j.id === jobId);
    if (!job) throw new Error('Job not found.');
    return {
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
    };
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/jobs/${encodeURIComponent(jobId)}`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load job (${res.status})`);
  return res.json() as Promise<FreelancerJobDetail>;
}

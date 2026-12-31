import type { FreelancerProject } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export const mockProjects: FreelancerProject[] = [
  {
    id: 'proj-1',
    title: 'React Analytics Portal',
    clientName: 'Northstar Labs',
    brief: 'Build responsive KPI overview, filters, and exportable reports.',
    status: 'active',
    dueDate: '2027-01-25T00:00:00.000Z',
    budget: 2400,
    milestones: [
      {
        id: 'ms-1',
        title: 'UI Wireframes & Layout',
        dueDate: '2027-01-08T00:00:00.000Z',
        amount: 800,
        status: 'approved',
      },
      {
        id: 'ms-2',
        title: 'Dashboard Charts & API Integration',
        dueDate: '2027-01-18T00:00:00.000Z',
        amount: 1600,
        status: 'in_progress',
      },
    ],
  },
  {
    id: 'proj-2',
    title: 'Node.js Auth Microservice',
    clientName: 'Peak Commerce',
    brief: 'Deliver JWT access/refresh token endpoints with role middleware.',
    status: 'completed',
    dueDate: '2026-12-20T00:00:00.000Z',
    budget: 1500,
    milestones: [
      {
        id: 'ms-3',
        title: 'Auth Endpoints & Tests',
        dueDate: '2026-12-20T00:00:00.000Z',
        amount: 1500,
        status: 'approved',
      },
    ],
  },
];

export async function fetchFreelancerProjects(): Promise<FreelancerProject[]> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    return mockProjects.map((p) => ({ ...p, milestones: [...p.milestones] }));
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/projects`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load projects (${res.status})`);
  return res.json() as Promise<FreelancerProject[]>;
}

export async function fetchFreelancerProjectDetail(projectId: string): Promise<FreelancerProject> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    const found = mockProjects.find((p) => p.id === projectId);
    if (!found) throw new Error('Project not found.');
    return { ...found, milestones: [...found.milestones] };
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/projects/${encodeURIComponent(projectId)}`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load project (${res.status})`);
  return res.json() as Promise<FreelancerProject>;
}

export async function submitMilestoneDeliverable(
  projectId: string,
  milestoneId: string,
  note: string,
  url: string
): Promise<FreelancerProject> {
  if (USE_MOCK) {
    const project = mockProjects.find((p) => p.id === projectId);
    if (!project) throw new Error('Project not found.');
    const ms = project.milestones.find((m) => m.id === milestoneId);
    if (!ms) throw new Error('Milestone not found.');
    ms.deliverableNote = note.trim();
    ms.deliverableUrl = url.trim();
    ms.status = 'submitted';
    return { ...project, milestones: [...project.milestones] };
  }
  const res = await fetch(
    `${API_BASE_URL}/v1/freelancer/projects/${encodeURIComponent(
      projectId
    )}/milestones/${encodeURIComponent(milestoneId)}/deliverables`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ note: note.trim(), url: url.trim() }),
    }
  );
  if (!res.ok) throw new Error(`Failed to submit deliverable (${res.status})`);
  return res.json() as Promise<FreelancerProject>;
}

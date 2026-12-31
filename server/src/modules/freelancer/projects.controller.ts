import type { Request, Response } from 'express';

export const projectStore = [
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
];

export function listFreelancerProjects(_req: Request, res: Response): void {
  res.status(200).json(projectStore);
}

export function getFreelancerProjectDetail(req: Request, res: Response): void {
  const { projectId } = req.params;
  const project = projectStore.find((p) => p.id === projectId);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }
  res.status(200).json(project);
}

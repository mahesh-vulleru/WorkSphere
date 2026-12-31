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

export function submitMilestoneDeliverable(req: Request, res: Response): void {
  const { projectId, milestoneId } = req.params;
  const { note, url } = (req.body ?? {}) as { note?: string; url?: string };
  if (!note?.trim()) {
    res.status(400).json({ message: 'Deliverable note is required.' });
    return;
  }
  const project = projectStore.find((p) => p.id === projectId);
  if (!project) {
    res.status(404).json({ message: 'Project not found.' });
    return;
  }
  const milestone = project.milestones.find((m) => m.id === milestoneId) as
    | ((typeof project.milestones)[number] & { deliverableNote?: string; deliverableUrl?: string })
    | undefined;
  if (!milestone) {
    res.status(404).json({ message: 'Milestone not found.' });
    return;
  }
  milestone.status = 'submitted';
  milestone.deliverableNote = note.trim();
  milestone.deliverableUrl = typeof url === 'string' ? url.trim() : '';
  res.status(200).json(project);
}

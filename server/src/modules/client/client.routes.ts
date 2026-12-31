import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import type { ClientJobLifecycleRecord } from './clientJobLifecycle';
import { createClientJobStatusHandlers, type ClientJobRepository } from './clientJobs.controller';

/**
 * Builds the Client module router for job status lifecycle endpoints.
 * Ready to be mounted at `/api/client` in `server/src/routes/index.ts`
 * once the shared Job model repository is connected.
 */
export function createClientRoutes<T extends ClientJobLifecycleRecord>(
  repository: ClientJobRepository<T>,
): Router {
  const router = Router();
  const { pauseJob, resumeJob, closeJob } = createClientJobStatusHandlers(repository);

  router.use(authenticate, authorizeRoles('Client'));
  router.patch('/jobs/:jobId/pause', pauseJob);
  router.patch('/jobs/:jobId/resume', resumeJob);
  router.patch('/jobs/:jobId/close', closeJob);

  return router;
}

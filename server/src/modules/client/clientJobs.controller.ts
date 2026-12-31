import type { Response } from 'express';
import type { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendError, sendSuccess } from '../../utils/response.util';
import {
  closeJobRecord,
  transitionJobRecord,
  validateClosureInput,
  type ClientJobLifecycleRecord,
  type ClientJobToggleStatus,
  type JobClosureDetails,
} from './clientJobLifecycle';

export interface ClientJobRepository<T extends ClientJobLifecycleRecord = ClientJobLifecycleRecord> {
  findById: (jobId: string) => Promise<T | null>;
  saveStatus: (jobId: string, status: ClientJobToggleStatus, updatedAt: string) => Promise<T>;
  closeJob?: (jobId: string, closure: JobClosureDetails, updatedAt: string) => Promise<T>;
}

/**
 * Factory for Client Job pause/resume/close route handlers.
 * Enforces authentication, Client role, job ownership, and valid lifecycle transitions.
 */
export function createClientJobStatusHandlers<T extends ClientJobLifecycleRecord>(
  repository: ClientJobRepository<T>,
) {
  async function handleStatusChange(
    req: AuthenticatedRequest,
    res: Response,
    targetStatus: ClientJobToggleStatus,
  ): Promise<void> {
    const requesterId = req.user?.sub?.trim();
    if (!requesterId) {
      sendError(res, 'Authentication required.', 401);
      return;
    }

    if (req.user?.role !== 'Client') {
      sendError(res, 'Forbidden. Only client accounts can update job status.', 403);
      return;
    }

    const jobId = typeof req.params.jobId === 'string' ? req.params.jobId.trim() : '';
    if (!jobId) {
      sendError(res, 'A valid job ID is required.', 400);
      return;
    }

    try {
      const existing = await repository.findById(jobId);
      if (!existing) {
        sendError(res, 'Job not found.', 404);
        return;
      }

      const result = transitionJobRecord(existing, requesterId, targetStatus);
      if (!result.ok) {
        sendError(res, result.message, result.statusCode);
        return;
      }

      const saved = await repository.saveStatus(
        existing.id,
        targetStatus,
        result.job.updatedAt,
      );
      const message =
        targetStatus === 'Paused'
          ? 'Job paused. New proposals are temporarily disabled.'
          : 'Job resumed and is accepting proposals again.';

      sendSuccess(res, saved, 200, message);
    } catch {
      sendError(res, 'Unable to update job status right now. Please try again.', 500);
    }
  }

  async function closeJob(req: AuthenticatedRequest, res: Response): Promise<void> {
    const requesterId = req.user?.sub?.trim();
    if (!requesterId) {
      sendError(res, 'Authentication required.', 401);
      return;
    }

    if (req.user?.role !== 'Client') {
      sendError(res, 'Forbidden. Only client accounts can close jobs.', 403);
      return;
    }

    const jobId = typeof req.params.jobId === 'string' ? req.params.jobId.trim() : '';
    if (!jobId) {
      sendError(res, 'A valid job ID is required.', 400);
      return;
    }

    const inputCheck = validateClosureInput(req.body);
    if (!inputCheck.ok) {
      sendError(res, inputCheck.message, inputCheck.statusCode, inputCheck.errors);
      return;
    }

    if (!repository.closeJob) {
      sendError(res, 'Job closure persistence is not yet configured.', 501);
      return;
    }

    try {
      const existing = await repository.findById(jobId);
      if (!existing) {
        sendError(res, 'Job not found.', 404);
        return;
      }

      const result = closeJobRecord(existing, requesterId, req.body);
      if (!result.ok) {
        sendError(res, result.message, result.statusCode);
        return;
      }

      if (!result.job.closure) {
        sendError(res, 'Unable to build closure details.', 500);
        return;
      }

      const saved = await repository.closeJob(
        existing.id,
        result.job.closure,
        result.job.updatedAt,
      );
      sendSuccess(res, saved, 200, 'Job closed. Existing proposals and project records are preserved.');
    } catch {
      sendError(res, 'Unable to close this job right now. Please try again.', 500);
    }
  }

  return {
    pauseJob: (req: AuthenticatedRequest, res: Response) => handleStatusChange(req, res, 'Paused'),
    resumeJob: (req: AuthenticatedRequest, res: Response) => handleStatusChange(req, res, 'Published'),
    closeJob,
  };
}

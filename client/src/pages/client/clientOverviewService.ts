export interface ClientOverviewCounts {
  openJobs: number;
  proposalsReceived: number;
  activeProjects: number;
  pendingMilestones: number;
}

export interface ClientOverviewSource {
  // Change this key whenever the signed-in account changes. Access must be
  // scoped by the server using the authenticated session, never by this key.
  accountKey: string;
  load: (signal: AbortSignal) => Promise<ClientOverviewCounts>;
}

// Development preview only. Never substitute sample counts for a failed request.
export const developmentOverview: ClientOverviewSource | undefined = import.meta.env.DEV
  ? {
      accountKey: 'development-preview',
      async load(signal) {
        await new Promise<void>(resolve => window.setTimeout(resolve, 350));
        signal.throwIfAborted();
        return { openJobs: 6, proposalsReceived: 1284, activeProjects: 4, pendingMilestones: 9 };
      },
    }
  : undefined;

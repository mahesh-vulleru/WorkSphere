import type { ActivitySource, Category } from './activity';

// Sample events are never used as a fallback for an authenticated request.
export const developmentActivity: ActivitySource | undefined = import.meta.env.DEV
  ? createPreview()
  : undefined;

function createPreview(): ActivitySource {
  const events: [Category, string, string, number][] = [
    ['Proposals', 'New proposal received', 'A proposal arrived for the storefront redesign.', 4],
    ['Projects', 'Delivery submitted', 'The mobile prototype is ready for review.', 52],
    ['Milestones', 'Milestone completed', 'Homepage wireframes were approved.', 180],
    ['Payments', 'Payment processing', 'The wireframe milestone payment is processing.', 390],
    ['Jobs', 'Job updated', 'The storefront redesign deadline changed.', 1440],
    ['Projects', 'Freelancer hired', 'A designer joined the mobile prototype project.', 1660],
    ['Jobs', 'Job created', 'The storefront redesign brief was published.', 2880],
    ['Payments', 'Payment released', 'The discovery milestone was paid.', 5760],
    ['Projects', 'Delivery revised', 'An updated brand guide was submitted.', 11520],
  ];
  const now = Date.now();
  return {
    accountKey: 'preview',
    async load(signal) {
      await new Promise(resolve => window.setTimeout(resolve, 300));
      signal.throwIfAborted();
      return events.map(([category, title, description, minutes], index) => ({
        id: String(index), category, title, description, timestamp: now - minutes * 60000,
        read: index >= 4, bookmarked: index === 1,
      }));
    },
  };
}

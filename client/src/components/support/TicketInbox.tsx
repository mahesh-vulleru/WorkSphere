import { useEffect, useState } from 'react';
import { AlertCircle, Inbox, RefreshCw, Search, X } from 'lucide-react';
import {
  assignSupportTicket,
  createTicketNote,
  fetchSupportAgents,
  fetchTicketReplies,
  updateSupportTicketPriority,
  updateSupportTicketStatus,
  type SupportTicket,
  type TicketPriority,
  type TicketReply,
  type TicketStatus,
  type TicketUser,
} from '../../services/supportService';

interface TicketInboxProps {
  tickets: SupportTicket[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  onTicketUpdated?: (updated: SupportTicket) => void;
}

const STATUS_STYLES: Record<TicketStatus, string> = {
  open: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  waiting: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  low: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  medium: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  high: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  urgent: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

function formatLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getRequesterDisplay(ticket: SupportTicket): string {
  if (!ticket.requester) return 'Unknown requester';
  return ticket.requester.name || ticket.requester.email || 'Unknown requester';
}

const PAGE_SIZE = 10;

export function TicketInbox({ tickets, loading, error, onRetry, onTicketUpdated }: TicketInboxProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriority>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replies, setReplies] = useState<TicketReply[]>([]);
  const [repliesLoading, setRepliesLoading] = useState(false);
  const [repliesError, setRepliesError] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteSubmitting, setNoteSubmitting] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSuccess, setNoteSuccess] = useState(false);
  const [agents, setAgents] = useState<TicketUser[]>([]);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assignSuccess, setAssignSuccess] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>('open');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<TicketPriority>('medium');
  const [priorityUpdating, setPriorityUpdating] = useState(false);
  const [priorityError, setPriorityError] = useState<string | null>(null);
  const [prioritySuccess, setPrioritySuccess] = useState(false);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closeSuccess, setCloseSuccess] = useState(false);
  const [reopening, setReopening] = useState(false);
  const [reopenError, setReopenError] = useState<string | null>(null);
  const [reopenSuccess, setReopenSuccess] = useState(false);

  useEffect(() => {
    if (!selectedTicket) {
      setReplies([]);
      setRepliesError(null);
      setNoteText('');
      setNoteError(null);
      setNoteSuccess(false);
      setSelectedAssigneeId('');
      setAssignError(null);
      setAssignSuccess(false);
      setSelectedStatus('open');
      setStatusError(null);
      setStatusSuccess(false);
      setSelectedPriority('medium');
      setPriorityError(null);
      setPrioritySuccess(false);
      setCloseError(null);
      setCloseSuccess(false);
      setReopenError(null);
      setReopenSuccess(false);
      return;
    }

    setSelectedAssigneeId(selectedTicket.assignee?._id ?? '');
    setAssignError(null);
    setAssignSuccess(false);
    setSelectedStatus(selectedTicket.status);
    setStatusError(null);
    setStatusSuccess(false);
    setSelectedPriority(selectedTicket.priority);
    setPriorityError(null);
    setPrioritySuccess(false);
    setCloseError(null);
    setCloseSuccess(false);
    setReopenError(null);
    setReopenSuccess(false);

    let cancelled = false;
    setRepliesLoading(true);
    setRepliesError(null);
    fetchTicketReplies(selectedTicket._id)
      .then((data) => {
        if (!cancelled) setReplies(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setRepliesError(err instanceof Error ? err.message : 'Failed to load conversation.');
        }
      })
      .finally(() => {
        if (!cancelled) setRepliesLoading(false);
      });

    fetchSupportAgents()
      .then((data) => {
        if (!cancelled) setAgents(data);
      })
      .catch(() => {
        // Non-blocking: agent list will remain empty if fetch fails
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTicket]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket || noteSubmitting) return;
    const trimmed = noteText.trim();
    if (!trimmed) {
      setNoteError('Internal note cannot be empty.');
      return;
    }

    setNoteSubmitting(true);
    setNoteError(null);
    setNoteSuccess(false);
    try {
      const created = await createTicketNote(selectedTicket._id, trimmed);
      setReplies((prev) => [...prev, created]);
      setNoteText('');
      setNoteSuccess(true);
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Failed to add internal note.');
    } finally {
      setNoteSubmitting(false);
    }
  }

  async function handleAssignTicket() {
    if (!selectedTicket || assigning) return;
    setAssigning(true);
    setAssignError(null);
    setAssignSuccess(false);
    try {
      const updated = await assignSupportTicket(
        selectedTicket._id,
        selectedAssigneeId || null
      );
      setSelectedTicket(updated);
      onTicketUpdated?.(updated);
      setAssignSuccess(true);
    } catch (err) {
      setAssignError(err instanceof Error ? err.message : 'Failed to assign ticket.');
    } finally {
      setAssigning(false);
    }
  }

  async function handleUpdateStatus() {
    if (!selectedTicket || statusUpdating) return;
    setStatusUpdating(true);
    setStatusError(null);
    setStatusSuccess(false);
    try {
      const updated = await updateSupportTicketStatus(selectedTicket._id, selectedStatus);
      setSelectedTicket(updated);
      onTicketUpdated?.(updated);
      setStatusSuccess(true);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Failed to update ticket status.');
    } finally {
      setStatusUpdating(false);
    }
  }

  async function handleUpdatePriority() {
    if (!selectedTicket || priorityUpdating) return;
    setPriorityUpdating(true);
    setPriorityError(null);
    setPrioritySuccess(false);
    try {
      const updated = await updateSupportTicketPriority(selectedTicket._id, selectedPriority);
      setSelectedTicket(updated);
      onTicketUpdated?.(updated);
      setPrioritySuccess(true);
    } catch (err) {
      setPriorityError(err instanceof Error ? err.message : 'Failed to update ticket priority.');
    } finally {
      setPriorityUpdating(false);
    }
  }

  async function handleCloseTicket() {
    if (!selectedTicket || closing || selectedTicket.status === 'resolved') return;
    setClosing(true);
    setCloseError(null);
    setCloseSuccess(false);
    setReopenError(null);
    setReopenSuccess(false);
    try {
      const updated = await updateSupportTicketStatus(selectedTicket._id, 'resolved');
      setSelectedTicket(updated);
      setSelectedStatus(updated.status);
      onTicketUpdated?.(updated);
      setCloseSuccess(true);
    } catch (err) {
      setCloseError(err instanceof Error ? err.message : 'Failed to close ticket.');
    } finally {
      setClosing(false);
    }
  }

  async function handleReopenTicket() {
    if (!selectedTicket || reopening || selectedTicket.status !== 'resolved') return;
    setReopening(true);
    setReopenError(null);
    setReopenSuccess(false);
    try {
      const updated = await updateSupportTicketStatus(selectedTicket._id, 'open');
      setSelectedTicket(updated);
      setSelectedStatus(updated.status);
      onTicketUpdated?.(updated);
      setReopenSuccess(true);
    } catch (err) {
      setReopenError(err instanceof Error ? err.message : 'Failed to reopen ticket.');
    } finally {
      setReopening(false);
    }
  }

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, priorityFilter, assigneeFilter, tickets]);

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 h-5 w-36 animate-pulse rounded bg-slate-200" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold">Unable to load ticket inbox</h2>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
            </div>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-white px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-300 hover:bg-rose-100"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          )}
        </div>
      </section>
    );
  }

  if (tickets.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Inbox className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">No tickets in inbox</h2>
        <p className="mt-1 text-sm text-slate-500">
          Support tickets will appear here once submitted.
        </p>
      </section>
    );
  }

  const assignedAgents = Array.from(
    new Map(
      tickets
        .filter((t) => t.assignee)
        .map((t) => [t.assignee!._id, t.assignee!])
    ).values()
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTickets = tickets.filter((ticket) => {
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    if (!matchesPriority) return false;
    const matchesAssignee =
      assigneeFilter === 'all'
        ? true
        : assigneeFilter === 'unassigned'
          ? !ticket.assignee
          : ticket.assignee?._id === assigneeFilter;
    if (!matchesAssignee) return false;
    if (!normalizedQuery) return true;

    const ticketNumber = ticket.ticketNumber.toLowerCase();
    const subject = (ticket.subject ?? '').toLowerCase();
    const requesterName = (ticket.requester?.name ?? '').toLowerCase();
    return (
      ticketNumber.includes(normalizedQuery) ||
      subject.includes(normalizedQuery) ||
      requesterName.includes(normalizedQuery)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTickets = filteredTickets.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Ticket Inbox</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {filteredTickets.length} {filteredTickets.length === 1 ? 'ticket' : 'tickets'}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | TicketPriority)}
              aria-label="Filter by priority"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="all">All priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            {priorityFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setPriorityFilter('all')}
                className="text-xs font-medium text-slate-600 underline hover:text-slate-900"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Filter by assigned agent"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="all">All agents</option>
              <option value="unassigned">Unassigned</option>
              {assignedAgents.map((agent) => (
                <option key={agent._id} value={agent._id}>
                  {agent.name || agent.email}
                </option>
              ))}
            </select>
            {assigneeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setAssigneeFilter('all')}
                className="text-xs font-medium text-slate-600 underline hover:text-slate-900"
              >
                Reset
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by #, subject, or requester..."
            aria-label="Search tickets"
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          </div>
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-slate-900">No matching tickets found</p>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting or clearing your search query.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3">Ticket Number</th>
                  <th scope="col" className="px-6 py-3">Requester</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {paginatedTickets.map((ticket) => (
                  <tr
                    key={ticket._id}
                    onClick={() => setSelectedTicket(ticket)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTicket(ticket);
                      }
                    }}
                    tabIndex={0}
                    className="cursor-pointer hover:bg-slate-50 focus:bg-slate-50 focus:outline-none"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-sm font-medium text-slate-900">
                      {ticket.ticketNumber}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {getRequesterDisplay(ticket)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[ticket.status]}`}
                      >
                        {formatLabel(ticket.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_STYLES[ticket.priority]}`}
                      >
                        {formatLabel(ticket.priority)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="divide-y divide-slate-200 md:hidden">
            {paginatedTickets.map((ticket) => (
              <div
                key={ticket._id}
                onClick={() => setSelectedTicket(ticket)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTicket(ticket);
                  }
                }}
                role="button"
                tabIndex={0}
                className="cursor-pointer space-y-2 p-4 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-900">
                    {ticket.ticketNumber}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_STYLES[ticket.priority]}`}
                  >
                    {formatLabel(ticket.priority)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-600">{getRequesterDisplay(ticket)}</span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[ticket.status]}`}
                  >
                    {formatLabel(ticket.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3">
            <p className="text-xs text-slate-600">
              Page <span className="font-medium text-slate-900">{safePage}</span> of{' '}
              <span className="font-medium text-slate-900">{totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-detail-title"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-medium text-slate-500">
                  {selectedTicket.ticketNumber}
                </p>
                <h3 id="ticket-detail-title" className="mt-1 text-lg font-semibold text-slate-900">
                  {selectedTicket.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[selectedTicket.status]}`}
                >
                  Status: {formatLabel(selectedTicket.status)}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_STYLES[selectedTicket.priority]}`}
                >
                  Priority: {formatLabel(selectedTicket.priority)}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Description
                </h4>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedTicket.description}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Requester Name
                  </dt>
                  <dd className="mt-1 text-slate-900">
                    {selectedTicket.requester?.name || 'Unknown'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Requester Email
                  </dt>
                  <dd className="mt-1 text-slate-900">
                    {selectedTicket.requester?.email || 'Not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Assigned Agent
                  </dt>
                  <dd className="mt-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedAssigneeId}
                        onChange={(e) => {
                          setSelectedAssigneeId(e.target.value);
                          if (assignError) setAssignError(null);
                          if (assignSuccess) setAssignSuccess(false);
                        }}
                        aria-label="Select assigned agent"
                        disabled={assigning}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 disabled:opacity-60"
                      >
                        <option value="">Unassigned</option>
                        {agents.map((agent) => (
                          <option key={agent._id} value={agent._id}>
                            {agent.name || agent.email}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleAssignTicket()}
                        disabled={assigning}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {assigning ? 'Saving...' : 'Assign'}
                      </button>
                    </div>
                    {assignError && <p className="text-xs text-rose-600">{assignError}</p>}
                    {assignSuccess && (
                      <p className="text-xs text-emerald-700">Ticket assignment updated.</p>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Ticket Status
                  </dt>
                  <dd className="mt-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedStatus}
                        onChange={(e) => {
                          setSelectedStatus(e.target.value as TicketStatus);
                          if (statusError) setStatusError(null);
                          if (statusSuccess) setStatusSuccess(false);
                        }}
                        aria-label="Select ticket status"
                        disabled={statusUpdating}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 disabled:opacity-60"
                      >
                        <option value="open">Open</option>
                        <option value="assigned">Assigned</option>
                        <option value="waiting">Waiting</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleUpdateStatus()}
                        disabled={statusUpdating}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {statusUpdating ? 'Updating...' : 'Update'}
                      </button>
                    </div>
                    {statusError && <p className="text-xs text-rose-600">{statusError}</p>}
                    {statusSuccess && (
                      <p className="text-xs text-emerald-700">Ticket status updated.</p>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Ticket Priority
                  </dt>
                  <dd className="mt-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPriority}
                        onChange={(e) => {
                          setSelectedPriority(e.target.value as TicketPriority);
                          if (priorityError) setPriorityError(null);
                          if (prioritySuccess) setPrioritySuccess(false);
                        }}
                        aria-label="Select ticket priority"
                        disabled={priorityUpdating}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 disabled:opacity-60"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleUpdatePriority()}
                        disabled={priorityUpdating}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {priorityUpdating ? 'Updating...' : 'Update'}
                      </button>
                    </div>
                    {priorityError && <p className="text-xs text-rose-600">{priorityError}</p>}
                    {prioritySuccess && (
                      <p className="text-xs text-emerald-700">Ticket priority updated.</p>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Created Date
                  </dt>
                  <dd className="mt-1 text-slate-900">
                    {new Date(selectedTicket.createdAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4">
              <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Conversation &amp; Internal Notes
              </h4>

              {repliesLoading ? (
                <p className="mt-2 text-sm text-slate-500">Loading conversation...</p>
              ) : repliesError ? (
                <p className="mt-2 text-sm text-rose-600">{repliesError}</p>
              ) : replies.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No replies or internal notes yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {replies.map((reply) => (
                    <div
                      key={reply._id}
                      className={`rounded-lg border p-3 text-sm ${
                        reply.isInternal
                          ? 'border-amber-200 bg-amber-50'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900">
                            {reply.author?.name || reply.author?.email || 'Support'}
                          </span>
                          {reply.isInternal && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                              Internal Note
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500">
                          {new Date(reply.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-slate-700">{reply.message}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddNote} className="mt-4 space-y-2">
                <label
                  htmlFor="internal-note-input"
                  className="block text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  Add Internal Note (Support Only)
                </label>
                <textarea
                  id="internal-note-input"
                  rows={3}
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    if (noteError) setNoteError(null);
                    if (noteSuccess) setNoteSuccess(false);
                  }}
                  placeholder="Write an internal note visible only to support staff..."
                  disabled={noteSubmitting}
                  className="w-full rounded-lg border border-amber-300 bg-amber-50/40 p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-60"
                />
                {noteError && <p className="text-xs text-rose-600">{noteError}</p>}
                {noteSuccess && (
                  <p className="text-xs text-emerald-700">Internal note added.</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={noteSubmitting}
                    className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {noteSubmitting ? 'Saving Note...' : 'Add Internal Note'}
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div>
                {closeError && <p className="text-xs text-rose-600">{closeError}</p>}
                {closeSuccess && <p className="text-xs text-emerald-700">Ticket closed.</p>}
                {reopenError && <p className="text-xs text-rose-600">{reopenError}</p>}
                {reopenSuccess && <p className="text-xs text-emerald-700">Ticket reopened.</p>}
              </div>
              <div className="flex items-center gap-2">
                {selectedTicket.status === 'resolved' ? (
                  <button
                    type="button"
                    onClick={() => void handleReopenTicket()}
                    disabled={reopening}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reopening ? 'Reopening...' : 'Reopen Ticket'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleCloseTicket()}
                    disabled={closing}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {closing ? 'Closing...' : 'Close Ticket'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

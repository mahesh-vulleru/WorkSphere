import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';

export interface ProjectChatMessage {
  id: string;
  sender: 'freelancer' | 'client';
  text: string;
  sentAt: string;
}

const INITIAL_MESSAGES: ProjectChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'client',
    text: 'Welcome aboard! Let me know when milestone 2 wireframes are ready.',
    sentAt: '2026-12-30T10:00:00.000Z',
  },
  {
    id: 'msg-2',
    sender: 'freelancer',
    text: 'Thanks! I will share the first draft by tomorrow afternoon.',
    sentAt: '2026-12-30T10:15:00.000Z',
  },
];

interface ProjectChatPanelProps {
  clientName: string;
  initialMessages?: ProjectChatMessage[];
}

export function ProjectChatPanel({
  clientName,
  initialMessages = INITIAL_MESSAGES,
}: ProjectChatPanelProps) {
  const [messages, setMessages] = useState<ProjectChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState('');

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, sender: 'freelancer', text, sentAt: new Date().toISOString() },
    ]);
    setDraft('');
  };

  return (
    <section className="flex h-96 flex-col rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <header className="border-b border-slate-100 px-5 py-3">
        <h2 className="text-sm font-semibold text-slate-900">Chat with {clientName}</h2>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => {
          const isMe = msg.sender === 'freelancer';
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                  isMe ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-900'
                }`}
              >
                <p>{msg.text}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    isMe ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  {new Date(msg.sentAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-100 p-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3.5 py-2 text-white hover:bg-indigo-700"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}

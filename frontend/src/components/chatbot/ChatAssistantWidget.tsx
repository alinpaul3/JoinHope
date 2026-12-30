import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { extractApiErrorMessage } from '../../services/api';
import { sendChatbotMessage } from '../../services/chatbot.service';
import type { ChatMessage } from '../../types';
import { Badge, ParticipationBadge } from '../common/Badge';

const VOLUNTEER_PROMPTS = [
  'Are there any remote volunteering opportunities?',
  'I want to volunteer in environmental conservation.',
  'How does the matching score work?',
  'What is the status of my applications?',
];

const ADMIN_PROMPTS = [
  'Give me a summary of current platform activity.',
  'How do I formally close a completed project?',
  'How does volunteer allocation work after approval?',
  'How do I issue and revoke certificates?',
];

export function ChatAssistantWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        user?.role === 'ADMIN'
          ? 'Hello! I am the JoinHope Virtual Assistant. Ask me about platform workflows, project closure, allocation, analytics, or a summary of current activity.'
          : 'Hello! I am the JoinHope Virtual Assistant. Ask me anything about JoinHope, your applications, or describe the kind of volunteering opportunity you are looking for.',
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, sending]);

  if (!user) return null;

  const suggested =
    user.role === 'ADMIN' ? ADMIN_PROMPTS : VOLUNTEER_PROMPTS;

  const handleSend = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setError(null);
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      const res = await sendChatbotMessage(trimmed, historyPayload);
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        recommendedProjects: res.recommendedProjects,
        aiConfigured: res.aiConfigured,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to reach the JoinHope assistant.')
      );
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open JoinHope Virtual Assistant"
          className="inline-flex items-center gap-2 rounded-full bg-hope-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-hope-800 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-hope-500 focus:ring-offset-2"
        >
          <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Ask JoinHope</span>
        </button>
      ) : (
        <section
          aria-label="JoinHope Virtual Assistant"
          className="flex h-[540px] w-[min(92vw,400px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          {/* Header */}
          <header className="flex items-center justify-between bg-hope-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-4 w-4 text-hope-200" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <h2 className="font-display text-sm font-bold">
                  JoinHope Assistant
                </h2>
                <p className="text-[11px] text-hope-200">
                  {user.role === 'ADMIN' ? 'Admin Guide (Read-only)' : 'Volunteer Guide & Discovery'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1.5 text-hope-200 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-hope-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-800 shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>

                {/* Structured project discovery cards */}
                {msg.recommendedProjects && msg.recommendedProjects.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {msg.recommendedProjects.map((project) => (
                      <div
                        key={project.id}
                        className="rounded-xl border border-hope-200 bg-white p-3 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <Badge tone="emerald">
                            {project.compatibilityScore}% match
                          </Badge>
                          <ParticipationBadge type={project.participationType} />
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-slate-900">
                          {project.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {project.category} · {project.location}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600">
                          {project.reason}
                        </p>
                        <Link
                          to={`/volunteer/opportunities/${project.id}`}
                          onClick={() => setOpen(false)}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-hope-700 hover:underline"
                        >
                          View Project Details
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-hope-700" aria-hidden="true" />
                Thinking...
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            {messages.length <= 1 && !sending && (
              <div className="space-y-1.5 pt-2">
                <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Suggested questions
                </p>
                {suggested.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleSend(prompt)}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:border-hope-300 hover:bg-hope-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              aria-label="Ask JoinHope Virtual Assistant"
              disabled={sending}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hope-700 text-white transition-colors hover:bg-hope-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

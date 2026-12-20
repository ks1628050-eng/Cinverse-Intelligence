import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, Send, Bot, ExternalLink, AlertCircle, Cpu } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

const SUGGESTED_PROMPTS = [
  'Explain how the MCU is interconnected.',
  'What should I watch before Avengers: Endgame?',
  'Identify continuity issues in the MCU timeline.',
  'Tell me the story and connections of Darth Vader.',
  'Reverse engineer the narrative structure of Star Wars.',
  'Help me create a new original sci-fi cinematic universe.',
];

export default function AIAssistant() {
  const [searchParams] = useSearchParams();
  const [agentsInfo, setAgentsInfo] = useState(null);
  const [universes, setUniverses] = useState([]);
  const [universeSlug, setUniverseSlug] = useState(searchParams.get('universe') || '');
  const [forcedAgent, setForcedAgent] = useState('');
  const [input, setInput] = useState(searchParams.get('prompt') || '');
  const [conversationId, setConversationId] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get('/ai/agents').then((r) => setAgentsInfo(r.data)).catch(() => {});
    api.get('/universes').then((r) => setUniverses(r.data.universes || [])).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  async function sendMessage(text) {
    const prompt = (text ?? input).trim();
    if (!prompt || sending) return;
    setError('');
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: prompt }]);
    setSending(true);
    try {
      const res = await api.post('/ai/chat', {
        message: prompt,
        universeSlug: universeSlug || undefined,
        forcedAgent: forcedAgent || undefined,
        conversationId: conversationId || undefined,
      });
      if (res.data.conversationId) setConversationId(res.data.conversationId);
      setMessages((prev) => [...prev, { role: 'assistant', payload: res.data.response }]);
    } catch (err) {
      setError(getApiError(err, 'AI request failed.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-4">
      {/* Main Chat Panel */}
      <div className="flex flex-col xl:col-span-3">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">AI Universe Assistant</h1>
            <p className="mt-1 text-sm text-slate-400">
              Master Orchestrator routes every question to the right specialised agent with source citations.
            </p>
          </div>
          {agentsInfo?.aiMode && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
              <Cpu className="h-3.5 w-3.5" />
              {agentsInfo.aiMode.mode === 'live-llm'
                ? `Live LLM (${agentsInfo.aiMode.provider})`
                : 'Demo-Grounded Engine'}
            </div>
          )}
        </div>

        {/* Context Bar */}
        <div className="cv-card mb-4 grid gap-3 p-3.5 sm:grid-cols-2">
          <select
            value={universeSlug}
            onChange={(e) => setUniverseSlug(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          >
            <option value="">Auto-detect universe</option>
            {universes.map((u) => (
              <option key={u.id} value={u.slug}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            value={forcedAgent}
            onChange={(e) => setForcedAgent(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          >
            <option value="">Auto-route via Master Orchestrator</option>
            {(agentsInfo?.agents || []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="mb-3"><ErrorBanner message={error} /></div>}

        {/* Transcript */}
        <div className="cv-card flex h-[540px] flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/30 to-sky-600/20 text-violet-300 ring-1 ring-violet-500/30">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="font-display mt-4 text-lg font-semibold text-white">
                  Ask the Multi-Agent Desk
                </h2>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  Every answer distinguishes stored canon from assumptions and cites available references.
                </p>
                <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendMessage(p)}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-left text-xs text-slate-200 transition-colors hover:border-violet-500/50 hover:bg-violet-500/10"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2.5 text-sm text-white">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900/70 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-violet-300">
                        {m.payload.selectedAgentLabel || m.payload.agentUsed}
                      </span>
                      <StatusBadge value={m.payload.mode === 'live-llm' ? 'verified' : 'partial'} label={m.payload.mode} />
                    </div>
                    <p className="text-sm leading-relaxed text-slate-100">{m.payload.summary}</p>

                    {m.payload.findings?.length > 0 && (
                      <div className="space-y-2">
                        {m.payload.findings.map((f, fi) => (
                          <div key={fi} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white">{f.title}</span>
                              {f.confidence && <StatusBadge value={f.confidence} label={`${f.confidence} conf.`} />}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-300">{f.detail}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {m.payload.assumptions?.length > 0 && (
                      <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-amber-200/90">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <div>
                          <strong>Assumptions & Scope:</strong> {m.payload.assumptions.join(' ')}
                        </div>
                      </div>
                    )}

                    {m.payload.sources?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2.5">
                        <span className="text-[11px] font-medium text-slate-500">Sources:</span>
                        {m.payload.sources.map((s, si) =>
                          s.url ? (
                            <a
                              key={si}
                              href={s.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-0.5 text-[11px] text-sky-400 hover:border-sky-500/50"
                            >
                              {s.label} <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <span key={si} className="rounded-md border border-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
                              {s.label}
                            </span>
                          )
                        )}
                      </div>
                    )}

                    {m.payload.suggestedFollowUps?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.payload.suggestedFollowUps.map((fu) => (
                          <button
                            key={fu}
                            type="button"
                            onClick={() => sendMessage(fu)}
                            className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-[11px] text-violet-200 hover:bg-violet-500/20"
                          >
                            {fu}
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="text-[10px] text-slate-500">{m.payload.verificationNotice}</p>
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-violet-300">
                <Sparkles className="h-4 w-4 animate-pulse" />
                Orchestrating specialised agent response...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2.5 border-t border-slate-800 bg-[#0b0e18] p-3.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about watch order, character arcs, crossovers, continuity checks, or new universes..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-sky-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Agent Roster Sidebar */}
      <aside className="cv-card h-fit p-5">
        <h2 className="font-display text-sm font-semibold text-white">Active Specialist Agents</h2>
        <p className="mt-1 text-xs text-slate-400">Select an agent to lock routing, or leave auto-routing enabled.</p>
        <div className="mt-4 space-y-2.5">
          {(agentsInfo?.agents || []).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setForcedAgent(forcedAgent === a.id ? '' : a.id)}
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                forcedAgent === a.id
                  ? 'border-violet-500 bg-violet-500/15'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-semibold text-white">{a.label}</div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">{a.description}</p>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

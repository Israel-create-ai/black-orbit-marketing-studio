import { getRouteApi } from "@tanstack/react-router";
import { Check, Copy, PanelLeft, Plus, Send, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { askOrbit } from "@/lib/orbit/ai";
import { suggestions } from "@/lib/orbit/content";
import { present } from "@/lib/orbit/format";
import { Logo } from "@/components/orbit/logo";

const routeApi = getRouteApi("/studio");

type Role = "user" | "assistant";
type ChatMessage = { id: string; role: Role; content: string };
type Thread = { id: string; title: string; updatedAt: number; messages: ChatMessage[] };

const STORAGE = "black-orbit.threads.v1";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function loadThreads(): Thread[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Thread[];
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 30);
  } catch {
    return [];
  }
}

export function StudioApp() {
  const search = routeApi.useSearch();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const seeded = useRef(false);

  useEffect(() => {
    const stored = loadThreads();
    setThreads(stored);
    setCurrentId(stored[0]?.id ?? null);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE, JSON.stringify(threads.slice(0, 30)));
  }, [threads, hydrated]);

  useEffect(() => {
    if (!hydrated || seeded.current) return;
    if (search.q) {
      seeded.current = true;
      setDraft(search.q);
    }
  }, [hydrated, search.q]);

  const current = useMemo(
    () => threads.find((thread) => thread.id === currentId) ?? null,
    [threads, currentId],
  );

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [current?.messages.length, pending]);

  function openThread() {
    setCurrentId(null);
    setDraft("");
    setError("");
    setDrawer(false);
  }

  async function transmit(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setError("");
    setPending(true);
    setDraft("");
    const userMessage: ChatMessage = { id: uid(), role: "user", content };
    let threadId = currentId;
    let history: ChatMessage[] = [];
    if (!threadId || !threads.some((thread) => thread.id === threadId)) {
      threadId = uid();
      const created: Thread = {
        id: threadId,
        title: content.slice(0, 48),
        updatedAt: Date.now(),
        messages: [userMessage],
      };
      history = [userMessage];
      setThreads((prev) => [created, ...prev]);
      setCurrentId(threadId);
    } else {
      history = [...(threads.find((thread) => thread.id === threadId)?.messages ?? []), userMessage];
      const id = threadId;
      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === id
            ? { ...thread, messages: [...thread.messages, userMessage], updatedAt: Date.now(), title: thread.title || content.slice(0, 48) }
            : thread,
        ),
      );
    }
    try {
      const result = await askOrbit({
        data: { messages: history.map(({ role, content: note }) => ({ role, content: note })) },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const reply: ChatMessage = { id: uid(), role: "assistant", content: result.text };
      const id = threadId;
      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === id ? { ...thread, messages: [...thread.messages, reply], updatedAt: Date.now() } : thread,
        ),
      );
    } catch {
      setError("The transmission did not leave the room.");
    } finally {
      setPending(false);
    }
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied((value) => (value === id ? null : value)), 1400);
    } catch {
      setError("This device blocked the copy.");
    }
  }

  const engineLabel = "Live intelligence · notes stay on this device";

  return (
    <div className={collapsed ? "studio sidebar-collapsed" : "studio"}>
      <aside className={collapsed ? "side desktop-only collapsed" : "side desktop-only"}>
        <Sidebar
          threads={threads}
          currentId={currentId}
          onNew={openThread}
          onPick={(id) => {
            setCurrentId(id);
            setError("");
          }}
          onCollapse={() => setCollapsed(true)}
        />
      </aside>
      {drawer ? (
        <aside className="side side-drawer open">
          <Sidebar
            threads={threads}
            currentId={currentId}
            onNew={() => {
              openThread();
              setDrawer(false);
            }}
            onPick={(id) => {
              setCurrentId(id);
              setError("");
              setDrawer(false);
            }}
            onCollapse={() => setDrawer(false)}
            mobile
          />
        </aside>
      ) : null}
      <section className="studio-main">
        <header className="nav">
          <div className="side-head">
            <button className="icon-btn only-mobile" type="button" aria-label="Conversations" onClick={() => setDrawer(true)}>
              <PanelLeft size={18} />
            </button>
            {collapsed ? (
              <button className="icon-btn" type="button" aria-label="Show conversations" onClick={() => setCollapsed(false)}>
                <PanelLeft size={18} />
              </button>
            ) : null}
            <Logo />
          </div>
          <p className="section-kicker" style={{ margin: 0 }}>
            Studio
          </p>
        </header>
        <div className="studio-scroll" ref={scroller}>
          {!current || current.messages.length === 0 ? (
            <div className="welcome">
              <p className="eyebrow">
                <i />
                Orbit intelligence
              </p>
              <h1>Got something on your mind? Let’s chat.</h1>
              <p>
                Ask anything — from simple ideas to complex marketing challenges. Your next useful thought starts here.
              </p>
              <div className="prompt-grid">
                {suggestions.map((item) => (
                  <button key={item.kicker} className="prompt-card" type="button" onClick={() => void transmit(item.text)}>
                    <small>{item.kicker}</small>
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="transcript" aria-live="polite">
              {current.messages.map((message) => (
                <article key={message.id} className={`bubble ${message.role}`}>
                  {message.role === "assistant" ? (
                    <header>
                      <span className="who">Orbit</span>
                      <button className="copy-btn" type="button" onClick={() => void copy(message.id, message.content)}>
                        {copied === message.id ? <Check size={14} /> : <Copy size={14} />}
                        {copied === message.id ? "Copied" : "Copy"}
                      </button>
                    </header>
                  ) : (
                    <header>
                      <span className="who">You</span>
                    </header>
                  )}
                  <p className="msg">{present(message.content)}</p>
                </article>
              ))}
              {pending ? (
                <div className="think" aria-label="Composing">
                  <i />
                  <i />
                  <i />
                </div>
              ) : null}
            </div>
          )}
        </div>
        <div className="composer-wrap">
          {error ? <p className="error-line">{error}</p> : null}
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void transmit(draft);
            }}
          >
            <label className="sr-only" htmlFor="note" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>
              Message
            </label>
            <textarea
              id="note"
              rows={1}
              placeholder="Transmit a brief, a doubt, a sentence."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void transmit(draft);
                }
              }}
            />
            <button className="send" type="submit" disabled={pending || !draft.trim()} aria-label="Send">
              <Send size={18} />
            </button>
          </form>
          <p className="fine">{engineLabel}</p>
        </div>
      </section>
    </div>
  );
}

function Sidebar({
  threads,
  currentId,
  onNew,
  onPick,
  onCollapse,
  mobile,
}: {
  threads: Thread[];
  currentId: string | null;
  onNew: () => void;
  onPick: (id: string) => void;
  onCollapse: () => void;
  mobile?: boolean;
}) {
  return (
    <>
      <div className="side-top">
        <button className="btn btn-ghost" type="button" onClick={onNew}>
          <Plus size={15} />
          New chat
        </button>
        <button className="icon-btn" type="button" aria-label={mobile ? "Close" : "Collapse"} onClick={onCollapse}>
          {mobile ? <X size={16} /> : <PanelLeft size={16} />}
        </button>
      </div>
      <p className="section-kicker">Recent</p>
      <div className="thread-list">
        {threads.length === 0 ? <p className="fine">No transmissions yet.</p> : null}
        {threads.map((thread) => (
          <button
            key={thread.id}
            type="button"
            className={thread.id === currentId ? "thread on" : "thread"}
            onClick={() => onPick(thread.id)}
          >
            {thread.title}
          </button>
        ))}
      </div>
    </>
  );
}

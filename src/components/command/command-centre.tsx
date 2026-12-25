import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { askOrbit } from "@/lib/orbit/ai";
import {
  SAMPLE_NOTE,
  channelMix,
  columns,
  feed,
  kpis,
  reachSeries,
  seedRivals,
  seedTickets,
  seedWeek,
  type Rival,
  type Ticket,
} from "@/lib/orbit/sample";
import { Logo } from "@/components/orbit/logo";
import { present } from "@/lib/orbit/format";

type Tab = "field" | "plan" | "board" | "rivals" | "strategy";

const tabs: { id: Tab; label: string }[] = [
  { id: "field", label: "Field" },
  { id: "plan", label: "Plan" },
  { id: "board", label: "Projects" },
  { id: "rivals", label: "Rivals" },
  { id: "strategy", label: "Strategy" },
];

const tipStyle = {
  background: "var(--color-void-2)",
  border: "1px solid var(--color-line)",
  borderRadius: 12,
  color: "var(--color-platinum)",
  fontSize: 12,
};

export function CommandCentre() {
  const [tab, setTab] = useState<Tab>("field");
  const [week, setWeek] = useState(seedWeek);
  const [tickets, setTickets] = useState<Ticket[]>(seedTickets);
  const [rivals, setRivals] = useState<Rival[]>(seedRivals);
  const [ready, setReady] = useState(false);
  const [strategy, setStrategy] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setWeek(read("black-orbit.week.v1", seedWeek));
    setTickets(read("black-orbit.board.v1", seedTickets));
    setRivals(read("black-orbit.rivals.v1", seedRivals));
    const saved = localStorage.getItem("black-orbit.strategy.v1");
    if (saved) setStrategy(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("black-orbit.week.v1", JSON.stringify(week));
    localStorage.setItem("black-orbit.board.v1", JSON.stringify(tickets));
    localStorage.setItem("black-orbit.rivals.v1", JSON.stringify(rivals));
  }, [week, tickets, rivals, ready]);

  function move(id: string, direction: -1 | 1) {
    setTickets((current) =>
      current.map((ticket) => {
        if (ticket.id !== id) return ticket;
        const index = columns.findIndex((column) => column.id === ticket.column);
        const next = columns[index + direction];
        return next ? { ...ticket, column: next.id } : ticket;
      }),
    );
  }

  async function composeStrategy() {
    if (pending) return;
    setPending(true);
    setError("");
    const brief = `Using only this simulated field for the demonstration client Northline Atelier, write a one-page marketing strategy. State once that the figures are simulated. KPIs: ${kpis
      .map((item) => `${item.label} ${item.value}`)
      .join(", ")}. Recent activity: ${feed.map((item) => item.text).join(" ")} Rival notes: ${rivals
      .map((rival) => `${rival.name}: ${rival.claim} Gap: ${rival.gap} Operator note: ${rival.note || "none"}`)
      .join(" | ")}. Recommend what to do next month and what to stop.`;
    try {
      const result = await askOrbit({ data: { messages: [{ role: "user", content: brief }] } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setStrategy(result.text);
      localStorage.setItem("black-orbit.strategy.v1", result.text);
    } catch {
      setError("The strategy did not return.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="cmd-shell">
      <header className="cmd-bar">
        <div>
          <Logo />
          <p>Command · marketing facility</p>
        </div>
        <Link to="/studio" search={{ q: "" }} className="btn btn-ghost">
          Studio
        </Link>
      </header>
      <div className="tabs" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "on" : ""}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "field" ? (
        <div className="cmd-layout">
          <section className="panel">
            <span className="stamp">Sample · simulated field</span>
            <h3>Attention over twelve weeks</h3>
            <p className="section-intro">{SAMPLE_NOTE}</p>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reachSeries}>
                  <CartesianGrid stroke="rgba(197,204,214,0.08)" vertical={false} />
                  <XAxis dataKey="week" stroke="var(--color-mist)" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis hide />
                  <Tooltip contentStyle={tipStyle} />
                  <Line type="monotone" dataKey="reach" name="Reach index" stroke="var(--color-platinum)" strokeWidth={1.6} dot={false} />
                  <Line type="monotone" dataKey="qualified" name="Qualified" stroke="var(--color-signal)" strokeWidth={1.6} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="panel">
            <span className="stamp">Sample · simulated field</span>
            <h3>Where the signal sat</h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelMix}>
                  <XAxis dataKey="channel" stroke="var(--color-mist)" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis hide />
                  <Tooltip contentStyle={tipStyle} />
                  <Bar dataKey="share" name="Share" fill="var(--color-metal)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="panel">
            <span className="stamp">Sample · simulated field</span>
            <div className="kpis">
              {kpis.map((item) => (
                <article key={item.label} className="kpi">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </article>
              ))}
            </div>
          </section>
          <section className="panel">
            <span className="stamp">Sample · activity</span>
            <h3>Field log</h3>
            <div className="feed">
              {feed.map((item) => (
                <article key={item.time}>
                  <time>{item.time}</time>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {tab === "plan" ? (
        <section className="panel">
          <span className="stamp">Workspace · this device</span>
          <h3>Content plan</h3>
          <p className="section-intro">Seeded from the Northline simulation. Edits stay in this browser.</p>
          <div className="week">
            {week.map((item, index) => (
              <div className="day" key={item.day}>
                <label htmlFor={`day-${item.day}`}>{item.day}</label>
                <input
                  id={`day-${item.day}`}
                  value={item.piece}
                  onChange={(event) =>
                    setWeek((current) =>
                      current.map((day, dayIndex) => (dayIndex === index ? { ...day, piece: event.target.value } : day)),
                    )
                  }
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "board" ? (
        <section className="panel">
          <span className="stamp">Workspace · this device</span>
          <h3>Projects</h3>
          <p className="section-intro">A local board. Nothing here is a live production tracker.</p>
          <div className="columns">
            {columns.map((column) => (
              <div key={column.id} className="column">
                <h4>{column.label}</h4>
                {tickets
                  .filter((ticket) => ticket.column === column.id)
                  .map((ticket) => (
                    <article key={ticket.id} className="ticket">
                      <p>{ticket.title}</p>
                      <div className="ticket-actions">
                        <button type="button" onClick={() => move(ticket.id, -1)}>
                          Return
                        </button>
                        <button type="button" onClick={() => move(ticket.id, 1)}>
                          Advance
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "rivals" ? (
        <section className="panel">
          <span className="stamp">Sample dossiers · your notes are local</span>
          <h3>Competitor research</h3>
          <p className="section-intro">Public-style claims invented for the demonstration. Add what you actually observe.</p>
          {rivals.map((rival) => (
            <article key={rival.id} className="rival">
              <h4>{rival.name}</h4>
              <p className="meta">{rival.claim}</p>
              <p className="meta">Gap · {rival.gap}</p>
              <label className="section-kicker" htmlFor={`note-${rival.id}`}>
                Operator note
              </label>
              <textarea
                id={`note-${rival.id}`}
                className="note"
                value={rival.note}
                placeholder="What did you notice that the sample does not say?"
                onChange={(event) =>
                  setRivals((current) =>
                    current.map((item) => (item.id === rival.id ? { ...item, note: event.target.value } : item)),
                  )
                }
              />
            </article>
          ))}
        </section>
      ) : null}

      {tab === "strategy" ? (
        <section className="panel">
          <span className={strategy ? "stamp live" : "stamp"}>
            {strategy ? "Live generation · read against simulated figures" : "Awaiting a live reading"}
          </span>
          <h3>Strategy room</h3>
          <p className="section-intro">
            Ask the intelligence to read the simulated Northline field and write next month. The charts stay sample. The
            prose, once requested, is generated.
          </p>
          <button className="btn btn-solid" type="button" disabled={pending} onClick={() => void composeStrategy()} style={{ marginTop: "1rem" }}>
            {pending ? "Reading the field…" : "Compose a strategy"}
          </button>
          {error ? <p className="error-line">{error}</p> : null}
          {pending ? (
            <div className="think" aria-label="Composing" style={{ marginTop: "1rem" }}>
              <i />
              <i />
              <i />
            </div>
          ) : null}
          {strategy ? <p className="strategy">{present(strategy)}</p> : null}
        </section>
      ) : null}
    </div>
  );
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

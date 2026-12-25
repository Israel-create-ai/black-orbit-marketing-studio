import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { method, principles, services, type Service } from "@/lib/orbit/content";
import { Logo } from "@/components/orbit/logo";
import { Magnetic } from "@/components/orbit/cursor";
import { OrbFallback } from "@/components/orbit/orb-scene";

export function HomePage() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<Service | null>(null);
  const [spy, setSpy] = useState("");
  const path = useRouterState({ select: (state) => state.location.pathname });
  const scope = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [Orb, setOrb] = useState<typeof import("@/components/orbit/orb-scene").OrbScene | null>(null);

  useEffect(() => {
    let live = true;
    import("@/components/orbit/orb-scene")
      .then((mod) => {
        if (live) setOrb(() => mod.OrbScene);
      })
      .catch(() => {
        if (live) setOrb(null);
      });
    return () => {
      live = false;
    };
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero]",
        { y: 26, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.05, stagger: 0.08, ease: "power3.out", delay: 0.08 },
      );
    }, scope);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = height > 0 ? window.scrollY / height : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const ids = ["signal", "universe", "method", "origin"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setSpy(entry.target.id);
          if (entry.isIntersecting) entry.target.classList.add("in");
        });
      },
      { rootMargin: "-20% 0px -20% 0px", threshold: 0.2 },
    );
    const riseObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("in");
        });
      },
      { threshold: 0.18 },
    );
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    document.querySelectorAll(".rise").forEach((node) => riseObserver.observe(node));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      riseObserver.disconnect();
    };
  }, []);

  const links = [
    { hash: "signal", label: "Signal" },
    { hash: "universe", label: "Universe" },
    { hash: "origin", label: "Origin" },
  ] as const;

  return (
    <>
      <div className="scroll-progress" ref={bar} />
      <header className="nav">
        <Logo />
        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.hash} href={`/#${link.hash}`} className={spy === link.hash && path === "/" ? "on" : ""}>
              {link.label}
            </a>
          ))}
          <Link to="/command" className={path === "/command" ? "on" : ""}>
            Command
          </Link>
        </nav>
        <Magnetic className="nav-cta">
          <Link to="/studio" search={{ q: "" }} className="btn btn-solid">
            Enter the studio
          </Link>
        </Magnetic>
        <button className="menu-btn" type="button" aria-label="Open menu" onClick={() => setMenu(true)}>
          <span />
          <span />
        </button>
      </header>
      {menu ? (
        <div className="mobile-panel">
          <header>
            <Logo />
            <button className="icon-btn" type="button" aria-label="Close menu" onClick={() => setMenu(false)}>
              <X size={18} />
            </button>
          </header>
          {links.map((link) => (
            <a key={link.hash} href={`/#${link.hash}`} onClick={() => setMenu(false)}>
              {link.label}
            </a>
          ))}
          <Link to="/command" onClick={() => setMenu(false)}>
            Command
          </Link>
          <Link to="/studio" search={{ q: "" }} onClick={() => setMenu(false)}>
            Studio
          </Link>
        </div>
      ) : null}

      <main id="content">
        <section className="hero" ref={scope}>
          <div className="hero-orb">{Orb ? <Orb /> : <OrbFallback />}</div>
          <div className="hero-copy">
            <p className="eyebrow will-reveal" data-hero>
              <i />
              Creative intelligence
            </p>
            <h1 className="will-reveal" data-hero>
              Beyond the ordinary.
            </h1>
            <p className="lede will-reveal" data-hero>
              Intelligence, creativity and technology orbiting around your next breakthrough.
            </p>
            <div className="cta-row will-reveal" data-hero>
              <Magnetic>
                <Link to="/studio" search={{ q: "" }} className="btn btn-solid">
                  Enter the studio
                </Link>
              </Magnetic>
              <Magnetic>
                <a href="#universe" className="btn btn-ghost">
                  Explore our universe
                </a>
              </Magnetic>
            </div>
          </div>
        </section>

        <section className="section" id="signal">
          <p className="section-kicker rise">01 — The signal</p>
          <h2 className="rise">A facility for brands that refuse the average frequency.</h2>
          <div className="principles">
            {principles.map((item) => (
              <article key={item.index} className="principle rise">
                <span>{item.index}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="universe">
          <p className="section-kicker rise">02 — The universe</p>
          <h2 className="rise">Nine instruments. One orbit.</h2>
          <p className="section-intro rise">
            Capabilities are not a menu of tasks. They are chambers. Enter one, and the studio can continue the thought.
          </p>
          <div className="cap-grid">
            {services.map((service) => (
              <MetalCard key={service.id} service={service} onOpen={() => { setActive(service); setOpen(true); }} />
            ))}
          </div>
        </section>

        <section className="section" id="method">
          <div className="method">
            <div className="method-copy">
              <p className="section-kicker">03 — Passage</p>
              <h2>How a brief becomes a signal.</h2>
            </div>
            <div>
              {method.map((step) => (
                <article key={step.index} className="method-step rise">
                  <strong>{step.index}</strong>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section origin" id="origin">
          <p className="section-kicker rise">04 — Origin</p>
          <h2 className="origin-quote rise">We don't follow the signal. We create it.</h2>
          <p className="rise">
            BLACK ØRBIT is an independent creative intelligence and marketing technology brand. We help businesses
            think differently, communicate with precision, and grow without borrowing someone else's voice. The work
            sits between strategy, making, and machine intelligence — a studio that treats technology as an instrument,
            not a costume.
          </p>
          <p className="rise">
            We are not a volume agency, a dashboard with a logo, or a theatre of disruption. The orbit is the practice:
            listen, compose, transmit, and remain long enough for the work to matter.
          </p>
        </section>

        <section className="section">
          <p className="section-kicker rise">05 — Enter</p>
          <div className="portals">
            <Link to="/studio" search={{ q: "" }} className="portal rise">
              <span>Intelligence</span>
              <div>
                <h3>Studio</h3>
                <p>A private room for strategy, language, and the next decision. Speak, and the orbit answers.</p>
              </div>
            </Link>
            <Link to="/command" className="portal rise">
              <span>Facility</span>
              <div>
                <h3>Command</h3>
                <p>The marketing room. A simulated field for Northline Atelier, and a live strategy when you ask for one.</p>
              </div>
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <strong>BLACK ØRBIT</strong>
        <span>Independent creative intelligence. The signal travels further than the building.</span>
        <Link to="/studio" search={{ q: "I would like to brief BLACK ØRBIT on a new brand." }}>
          Begin a transmission
        </Link>
      </footer>

      {open && active ? (
        <div className="chamber" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="chamber-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chamber-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <p className="section-kicker">{active.index}</p>
                <h3 id="chamber-title">{active.title}</h3>
              </div>
              <button className="icon-btn" type="button" aria-label="Close" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </header>
            <p>{active.detail}</p>
            <div className="chamber-actions">
              <Link to="/studio" search={{ q: active.prompt }} className="btn btn-solid" onClick={() => setOpen(false)}>
                Explore in the studio
                <ArrowUpRight size={16} />
              </Link>
              <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>
                Return
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function MetalCard({ service, onOpen }: { service: Service; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <article
      ref={ref}
      className="metal-card rise"
      data-hot
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 8;
        const ry = (px - 0.5) * 10;
        ref.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        ref.current.style.setProperty("--mx", `${px * 100}%`);
        ref.current.style.setProperty("--my", `${py * 100}%`);
      }}
      onPointerLeave={() => {
        if (!ref.current) return;
        ref.current.style.transform = "";
      }}
    >
      <header>
        <h3>{service.title}</h3>
        <span className="idx">{service.index}</span>
      </header>
      <p>{service.summary}</p>
      <button className="card-action" type="button" onClick={onOpen}>
        Explore
        <ArrowUpRight size={14} />
      </button>
    </article>
  );
}

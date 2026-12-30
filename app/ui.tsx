"use client";
import { legalName, legalShortDescription, legalServiceId } from "../lib/legal";
import { servicePhotoAlt } from "../lib/photo-alt";
import { useEffect, useState, useRef, ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
export { default as Sculpture } from "./scene";
import { usePathname } from "next/navigation";
import { core, groups, num, problems, services, stages } from "../lib/data";
export function Logo({ large = false }: { large?: boolean }) {
  return (
    <span className="logo">
      <img
        alt="VALTHOR"
        loading={large ? "lazy" : "eager"}
        src={large ? "/logo.png" : "/wordmark.webp"}
      />
    </span>
  );
}
export function Arrow({ down = false }) {
  return (
    <svg
      aria-hidden
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d={down ? "M12 3v18m-8-8 8 8 8-8" : "M4 20 20 4M5 4h15v15"} />
    </svg>
  );
}
export function CTA({
  href,
  children,
  plain = false,
}: {
  href: string;
  children: ReactNode;
  plain?: boolean;
}) {
  return (
    <Link
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          return;
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        el.style.translate =
          (e.clientX - r.left - r.width / 2) * 0.045 +
          "px " +
          (e.clientY - r.top - r.height / 2) * 0.11 +
          "px";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.translate = "")}
      className={plain ? "plain" : "cta"}
      href={href}
    >
      {children}
      <Arrow down={href.startsWith("#")} />
    </Link>
  );
}
export function Header() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [hovered, hover] = useState("");
  const active = hovered || path.split("/")[1] || "home";
  const indicator = (k: string) =>
    active === k && (
      <motion.i
        className="nav-marker"
        layoutId="nav-marker"
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 450, damping: 34 }
        }
      />
    );
  const track = (k: string) => ({
    onPointerEnter: () => hover(k),
    onFocus: () => hover(k),
    onBlur: () => hover(""),
  });
  const [open, set] = useState(""),
    [preview, show] = useState(0);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") set("");
    };
    window.addEventListener("keydown", close);
    const header = document.querySelector("header");
    let last = window.scrollY;
    const onScroll = () => {
      const current = window.scrollY;
      if (Math.abs(current - last) < 6) return;
      header?.classList.toggle("away", current > 100 && current > last);
      last = current;
    };
    header?.classList.remove("away");
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", close);
    };
  }, [path]);
  const nav = Object.entries(core).slice(0, 12);
  nav.splice(5, 0, ["partners", "Partnerships"]);
  const groupLinks = (ids: number[]) =>
    ids.map((i) => (
      <Link
        key={i}
        href={services[i].url}
        onFocus={() => show(i)}
        onMouseEnter={() => show(i)}
      >
        {services[i].name}
        <small>
          {services[i].name === legalName
            ? legalShortDescription
            : services[i].intro}
        </small>
      </Link>
    ));
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set("");
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) set("");
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="bar">
        <Link href="/">
          <Logo />
        </Link>
        <nav onPointerLeave={() => hover("")}>
          <Link
            href="/"
            {...track("home")}
            aria-current={path === "/" ? "page" : undefined}
          >
            Home
            {indicator("home")}
          </Link>
          {nav.slice(0, 6).map(([k, v]) =>
            k === "services" ? (
              <button
                key={k}
                {...track(k)}
                aria-expanded={open === "services"}
                onClick={() => set(open === "services" ? "" : "services")}
              >
                Services <span>⌄</span>
                {indicator(k)}
              </button>
            ) : (
              <Link
                key={k}
                {...track(k)}
                href={"/" + k}
                aria-current={path === "/" + k ? "page" : undefined}
              >
                {v}
                {indicator(k)}
              </Link>
            ),
          )}
        </nav>
        <div className="actions">
          <CTA href="/start-a-project">Start a project</CTA>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            className={"burger " + (open ? "cross" : "")}
            aria-expanded={!!open}
            onClick={() => set(open ? "" : "more")}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
          >
            <button
              className="shade"
              aria-label="Dismiss"
              onClick={() => set("")}
            />
            <motion.div
              key={open}
              className="panel"
              data-lenis-prevent
              initial={
                reduced ? false : { y: -12, clipPath: "inset(0 0 85% 0)" }
              }
              animate={{ y: 0, clipPath: "inset(0 0 0% 0)" }}
              transition={{ duration: 0.38, ease: [0.2, 0.8, 0.25, 1] }}
            >
              {open === "services" ? (
                <div className="mega">
                  {Object.entries(groups).map(([k, ids]) => (
                    <div key={k}>
                      <b>{k}</b>
                      {groupLinks(ids)}
                    </div>
                  ))}
                  <div>
                    <img
                      loading="lazy"
                      alt={servicePhotoAlt[preview]}
                      src={"/visuals/" + preview + ".webp"}
                    />
                    <Link href="/services">All services ↗</Link>
                  </div>
                </div>
              ) : (
                <div className="more">
                  <Link
                    href="/"
                    aria-current={path === "/" ? "page" : undefined}
                  >
                    Home
                  </Link>
                  <Link className="cta project-mobile" href="/start-a-project">
                    Start a project
                    <Arrow />
                  </Link>
                  {nav.map(([k, v]) => (
                    <div key={k}>
                      <Link href={"/" + k}>{v}</Link>
                      {k === "services" &&
                        Object.entries(groups).map(([g, a]) => (
                          <details key={g}>
                            <summary>{g}</summary>
                            {groupLinks(a)}
                          </details>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="progress" />
    </header>
  );
}
export function Discovery() {
  const reduced = useReducedMotion();
  const [n, set] = useState(0),
    [title, cause, impact, key] = problems[n],
    s = services[+key];
  return (
    <div className="split">
      <div>
        <label className="tag" htmlFor="challenge">
          Select a challenge
        </label>
        <select id="challenge" value={n} onChange={(e) => set(+e.target.value)}>
          {problems.map(([p], i) => (
            <option key={i} value={i}>
              {p}
            </option>
          ))}
        </select>
        <div className="challenge-nav">
          <button
            aria-label="Previous challenge"
            onClick={() => set((n + problems.length - 1) % problems.length)}
          >
            ←
          </button>
          <span>
            {num(n)} <i>/ {num(problems.length - 1)}</i>
          </span>
          <div className="progress-track" aria-hidden>
            <div
              style={{ transform: "scaleX(" + (n + 1) / problems.length + ")" }}
            />
          </div>
          <button
            aria-label="Next challenge"
            onClick={() => set((n + 1) % problems.length)}
          >
            →
          </button>
        </div>
      </div>
      <motion.div
        key={n}
        aria-live="polite"
        className="reveal"
        style={{
          backgroundImage:
            "linear-gradient(100deg,#070708fa 5%,#080809b8 56%,#08080930), linear-gradient(transparent 30%,#090909aa),url(/visuals/" +
            key +
            ".webp)",
        }}
        initial={reduced ? false : { opacity: 0.25, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <h3>{title}</h3>
        <p>
          {cause}.{" "}
          {s.name === legalName
            ? impact
            : impact.toLowerCase().replace(/^./, (x) => x.toUpperCase())}
          .
        </p>
        <b>{s.name === legalName ? legalName.toUpperCase() : s.title}</b>
        <p>
          {s.url.endsWith("/" + legalServiceId)
            ? "Organise business documentation, assign responsibilities and establish a centralised compliance calendar."
            : s.plan}
        </p>
        <CTA href={s.url}>Find my solution</CTA>
      </motion.div>
    </div>
  );
}
export function Expertise() {
  const reduced = useReducedMotion();
  const [i, set] = useState(0);
  return (
    <div className="expert">
      <div>
        {services.map((s) => (
          <div key={s.i} onMouseEnter={() => set(s.i)} onFocus={() => set(s.i)}>
            <Link className="row desktop" href={s.url}>
              <b>{num(s.i)}</b>
              {s.name}
              <Arrow />
            </Link>
            <details className="mobile">
              <summary>
                {num(s.i)}　{s.name}
              </summary>
              <img
                loading="lazy"
                alt={servicePhotoAlt[s.i]}
                src={"/visuals/" + s.i + ".webp"}
              />
              <p>{s.intro}</p>
              <CTA href={s.url}>View service</CTA>
            </details>
          </div>
        ))}
      </div>
      <aside>
        <motion.img
          initial={reduced ? false : { opacity: 0.25, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.34, ease: "easeOut" }}
          loading="lazy"
          className="reveal"
          key={i}
          src={"/visuals/" + i + ".webp"}
          alt={servicePhotoAlt[i]}
        />
        <p>{services[i].intro}</p>
      </aside>
    </div>
  );
}
export function Method() {
  const stack = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const art = stack.current!,
      cards = Array.from(art.parentElement!.querySelectorAll("article"));
    let frame = 0;
    function update() {
      frame = 0;
      const box = art.getBoundingClientRect();
      const bounds = art.parentElement!.getBoundingClientRect();
      const progress =
        (box.top - bounds.top) / Math.max(1, bounds.height - box.height);
      const line = box.bottom + Math.max(0, innerHeight - box.bottom) * 0.42;
      let current = 0;
      if (innerWidth >= 1200) {
        current = Math.round(progress * (cards.length - 1));
      } else {
        cards.forEach((card, i) => {
          if (card.getBoundingClientRect().top <= line) current = i;
        });
      }
      setActive(Math.max(0, Math.min(cards.length - 1, current)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new IntersectionObserver(([e]) => {
      art.classList.toggle("in-view", e.isIntersecting);
      if (e.isIntersecting) {
        schedule();
        window.addEventListener("scroll", schedule);
      } else window.removeEventListener("scroll", schedule);
    });
    observer.observe(art);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <div className="split method">
      <aside ref={stack} aria-hidden>
        <svg viewBox="0 0 480 440" width="100%" height="100%">
          <defs>
            <linearGradient id="glass" x2="1" y2=".7">
              {["#18191d", "#505158", "#141519", "#09090a", "#343437"].map(
                (c, i) => (
                  <stop key={i} offset={i / 4} stopColor={c} />
                ),
              )}
            </linearGradient>
            <linearGradient id="rim">
              {[
                "#dadada",
                "#333",
                "#999",
                "#222",
                "#fff",
                "#444",
                "#171717",
                "#888",
                "#eee",
              ].map((c, i) => (
                <stop key={i} offset={i / 8} stopColor={c} />
              ))}
            </linearGradient>
            <pattern
              id="mesh"
              width="22"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0L22 12M0 12L22 0"
                stroke="#fff"
                opacity=".13"
                strokeWidth=".6"
              />
            </pattern>
            <path
              id="plate"
              d="M-177 -5L-12 -85Q0 -91 12 -85L177 -5Q187 0 177 5L12 85Q0 91 -12 85L-177 5Q-187 0 -177 -5Z"
            />
          </defs>
          <g transform="translate(240 128)">
            {stages.map((_, j) => {
              const i = 5 - j;
              return (
                <g
                  key={i}
                  style={{
                    transform:
                      "translateY(" +
                      (i * 36 + (i > active ? 12 : i < active ? -12 : 0)) +
                      "px)",
                  }}
                  className="plate"
                  data-lit={active === i}
                >
                  <g className="drift">
                    <use
                      href="#plate"
                      y="13"
                      fill="#080809"
                      stroke="url(#rim)"
                    />
                    <use
                      href="#plate"
                      y="9"
                      className="edge"
                      strokeWidth="4"
                      fill="#101011"
                    />
                    <use
                      href="#plate"
                      y="5"
                      fill="#161616"
                      stroke="url(#rim)"
                      strokeWidth="5"
                    />
                    <use
                      href="#plate"
                      fill="url(#glass)"
                      stroke="url(#rim)"
                      strokeWidth="1.4"
                    />
                    <use href="#plate" fill="url(#mesh)" />
                    <use
                      href="#plate"
                      className="glint"
                      fill="none"
                      stroke="white"
                      strokeDasharray="49 750"
                    />
                    {i === 0 && (
                      <svg
                        x="-102"
                        y="-27"
                        width="204"
                        height="54"
                        viewBox="139 375 459 204"
                        preserveAspectRatio="none"
                        style={{ mixBlendMode: "screen" }}
                      >
                        <image
                          href="/wordmark.webp"
                          width="1670"
                          height="942"
                        />
                      </svg>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
        <span>{num(active)} &nbsp; / &nbsp; 06</span>
        <strong>{stages[active][0]}</strong>
      </aside>
      <div>
        {stages.map(([t, p, d], i) => (
          <article key={t} data-current={active === i} id={"m" + i}>
            <b>{num(i)}</b>
            <h3>{t}</h3>
            <p>
              {p} {d}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

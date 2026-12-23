import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import { DrawnLine, Parallax, ScrollWords, StepDot, useWideMotion } from "./scroll";
import { COPY, TREATMENT_VALUES, initialLang, saveLang, type Copy, type Lang } from "./i18n";

// Single source of config: public/js/config.js (window.LUMIERE_CONFIG)
// and kept current by `actualizar-landing`. Without it (vite dev) the form only simulates.
type LumiereConfig = { WEBHOOK_URL?: string; PHONE_E164?: string; PHONE_DISPLAY?: string; CONSENT_CANAL?: string; REQUEST_TIMEOUT_MS?: number };
const CONFIG: LumiereConfig = (window as unknown as { LUMIERE_CONFIG?: LumiereConfig }).LUMIERE_CONFIG ?? {};
const WEBHOOK_URL = CONFIG.WEBHOOK_URL || "PENDING";
const PHONE_DISPLAY = CONFIG.PHONE_DISPLAY || "(480) 555-0142";
const WHATSAPP_URL = "https://wa.me/" + (CONFIG.PHONE_E164 || "+14805550142").replace(/\D/g, "");

const EASE = [0.22, 1, 0.36, 1] as const;

function WaIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`${className} shrink-0 fill-current`}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.8-.4-1.6-.8-2.4-1.9-.3-.5-.7-1-1-1.6-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Nav({ c, onSwitch, dark }: { c: Copy; onSwitch: () => void; dark?: boolean }) {
  const [solid, setSolid] = useState(false);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    // Over the dark hero the nav is clear (plum glass once you scroll); once the page turns light it gets a light bar.
    const on = () => {
      setSolid(!dark && window.scrollY > (document.querySelector("main")?.offsetTop ?? window.innerHeight) - 70);
      setMoved(window.scrollY > 16);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [dark]);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid ? "border-b border-line bg-mist/92 text-plum backdrop-blur-md" : moved ? "bg-plum/90 text-bone backdrop-blur-md" : "text-bone"}`}>
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-5 py-3.5 md:px-12">
        <a href="#top" className="display text-[1.55rem] leading-none sm:text-[1.8rem]">Lumière</a>
        <div className="hidden items-center gap-9 text-[15px] lg:flex">
          <a href="#treatments" className="underline-offset-[6px] hover:underline">{c.nav.treatments}</a>
          <a href="#visit" className="underline-offset-[6px] hover:underline">{c.nav.visit}</a>
          <a href="#questions" className="underline-offset-[6px] hover:underline">{c.nav.questions}</a>
        </div>
        <div className="flex items-center gap-2 sm:gap-5">
          <button type="button" onClick={onSwitch} aria-label={c.nav.switchLabel} className="min-h-11 px-2 text-[14px] underline decoration-1 underline-offset-4 hover:decoration-2 sm:text-[15px]">
            <span className="sm:hidden">{c.nav.switchTo.slice(0, 2).toUpperCase()}</span>
            <span className="hidden sm:inline">{c.nav.switchTo}</span>
          </button>
          <a href="#book" className="hidden min-h-11 items-center whitespace-nowrap bg-pear px-5 text-[15px] text-bone transition-colors hover:bg-pear-dark sm:inline-flex">
            {c.nav.book}
          </a>
        </div>
      </nav>
    </header>
  );
}

type Item = (typeof TREATMENT_VALUES)[number] & Copy["treatments"]["items"][number];

/* "La carta": an editorial menu. Every fact is on the page (no hover needed);
   on wide screens a framed photo beside the list follows the row you point at. */
function Carta({ c, items, onAsk }: { c: Copy; items: Item[]; onAsk: (value: string) => void }) {
  const [active, setActive] = useState(0);
  const current = items[active];
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const rows = list.current ? [...list.current.children] : [];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(rows.indexOf(e.target))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [items]);
  return (
    <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
      <ol ref={list} className="border-t border-line">
        {items.map((t, i) => (
          <motion.li
            key={t.value}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 0.6, delay: (i % 4) * 0.05, ease: EASE }}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className={`group relative grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-b border-line py-7 transition-colors sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-6 lg:py-8 ${active === i ? "lg:bg-bone/60" : ""}`}
          >
            <img src={t.src} alt="" loading="lazy" className="row-span-2 h-20 w-16 rounded-t-full object-cover sm:hidden" />
            <span className="display hidden pt-1 text-[1.6rem] text-pear sm:block">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="display text-[clamp(1.75rem,3vw,2.6rem)]">{t.title}</h3>
                <span className="eyebrow text-agave">{t.meta}</span>
              </div>
              <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-plum/75">{t.body}</p>
            </div>
            <a
              href="#book"
              onClick={() => onAsk(t.value)}
              className="col-span-2 inline-flex min-h-11 items-center gap-2 self-center justify-self-start border border-plum/25 px-4 text-[14.5px] transition-colors hover:border-pear hover:bg-pear hover:text-bone sm:col-span-1 sm:justify-self-end"
            >
              {c.treatments.ask(t.title)} <span aria-hidden>→</span>
            </a>
          </motion.li>
        ))}
      </ol>

      <div className="hidden lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-plum">
            <AnimatePresence initial={false}>
              <motion.img
                key={current.src}
                src={current.src}
                alt=""
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          </div>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
            <span className="display text-[1.5rem]">{current.title}</span>
            <span className="eyebrow text-agave">{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingForm({ c, lang, preset, onDone }: { c: Copy; lang: Lang; preset: string; onDone: (firstName: string) => void }) {
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [service, setService] = useState(preset);
  useEffect(() => setService(preset), [preset]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const str = (k: string) => String(f.get(k) ?? "").trim();
    const consent = f.get("consent") === "on";
    // Payload read by the Lead Capture workflow in n8n.
    const body = {
      nombre: str("nombre"),
      telefono: str("telefono"),
      email: str("email").toLowerCase(),
      servicio: str("servicio"),
      primera_vez: str("primera_vez"),
      comentario: str("comentario"),
      idioma: lang,
      consent,
      consent_canal: CONFIG.CONSENT_CANAL || "whatsapp",
      consent_text: consent ? c.form.consent : "",
    };
    // Honeypot filled = bot: pretend it worked, send nothing.
    const firstName = body.nombre.split(/\s+/)[0] ?? "";
    if (str("website")) {
      onDone(firstName);
      return;
    }
    setState("sending");
    try {
      if (WEBHOOK_URL === "PENDING") {
        await new Promise((r) => setTimeout(r, 900));
      } else {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), CONFIG.REQUEST_TIMEOUT_MS || 12000);
        try {
          const res = await fetch(WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: ctrl.signal,
          });
          if (!res.ok) throw new Error(String(res.status));
        } finally {
          clearTimeout(timer);
        }
      }
      setState("idle");
      onDone(firstName);
    } catch {
      setState("error");
    }
  }

  const field =
    "w-full border-0 border-b border-sand/50 bg-transparent px-0 py-3 text-bone placeholder:text-bone/40 focus:border-bone focus:outline-none focus:ring-0";
  const label = "block text-[14px] text-bone/70";

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="md:col-span-2">
        <span className={label}>{c.form.name}</span>
        <input name="nombre" required autoComplete="name" className={field} />
      </label>
      <label>
        <span className={label}>{c.form.phone}</span>
        <input name="telefono" type="tel" required autoComplete="tel" placeholder={PHONE_DISPLAY} className={field} />
      </label>
      <label>
        <span className={label}>{c.form.email}</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="md:col-span-2">
        <span className={label}>{c.form.service}</span>
        <select
          name="servicio"
          required
          value={service}
          onChange={(e) => setService(e.target.value)}
          className={`${field} [&>option]:text-plum`}
        >
          <option value="" disabled>
            {c.form.choose}
          </option>
          {TREATMENT_VALUES.map((t, i) => (
            <option key={t.value} value={t.value}>
              {c.treatments.items[i].title}
            </option>
          ))}
          <option value="No estoy segura">{c.form.unsure}</option>
        </select>
      </label>
      <fieldset className="md:col-span-2">
        <legend className={label}>{c.form.first}</legend>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3">
          {[
            ["si", c.form.firstYes],
            ["no", c.form.firstNo],
          ].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 text-bone">
              <input type="radio" name="primera_vez" value={v} required className="accent-pear" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="md:col-span-2">
        <span className={label}>{c.form.comment}</span>
        <textarea name="comentario" rows={2} className={`${field} resize-none`} />
      </label>
      <label className="flex gap-3 text-[13px] leading-relaxed text-bone/65 md:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 accent-pear" />
        <span>
          {c.form.consent}{" "}
          <a href="/privacy.html" className="underline underline-offset-2">{c.form.privacy}</a>
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-6 md:col-span-2">
        <button
          type="submit"
          disabled={state === "sending"}
          className="bg-pear px-8 py-4 text-bone transition-colors hover:bg-pear-dark disabled:opacity-60"
        >
          {state === "sending" ? c.form.sending : c.form.submit}
        </button>
        {state === "error" && (
          <p className="text-[15px] text-bone" role="alert">
            {c.form.error} <a href={WHATSAPP_URL} className="underline">WhatsApp</a>.
          </p>
        )}
      </div>
    </form>
  );
}

function ThankYou({ c, name, onBack }: { c: Copy; name: string; onBack: () => void }) {
  // First name comes from the form: keep it short and plain-cased for the headline.
  const pretty = name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : "";
  return (
    <main className="min-h-svh bg-plum text-bone">
      <div className="mx-auto grid min-h-svh max-w-[1400px] items-center gap-14 px-6 pb-16 pt-28 md:grid-cols-[1.1fr_0.9fr] md:px-14">
        <div role="status">
          <h1 className="display text-[clamp(3.2rem,8vw,7.5rem)]">{c.thanks.title(pretty)}</h1>
          <p className="mt-8 max-w-[44ch] text-[18px] leading-relaxed text-bone/85">{c.thanks.lead}</p>
          <h2 className="mt-14 text-[15px] text-sand">{c.thanks.nextTitle}</h2>
          <ol className="mt-4 max-w-[52ch]">
            {c.thanks.next.map((n, i) => (
              <li key={n} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-sand/25 py-4 last:border-b">
                <span className="display text-2xl text-sand">{i + 1}</span>
                <span className="text-bone/85">{n}</span>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a href={WHATSAPP_URL} className="bg-pear px-7 py-4 text-bone transition-colors hover:bg-pear-dark">
              {c.thanks.wa}
            </a>
            <button type="button" onClick={onBack} className="underline decoration-1 underline-offset-4 hover:decoration-2">
              {c.thanks.back}
            </button>
          </div>
        </div>
        <div className="hidden justify-center md:flex">
          <img
            src="/media/detalle-1200.webp"
            alt={c.thanks.imgAlt}
            className="aspect-[3/4] w-full max-w-[460px] rounded-t-[999px] object-cover"
          />
        </div>
      </div>
    </main>
  );
}


/* HERO. Phones and reduced motion: a static dusk room with the offer, proof and both CTAs.
   Wide screens: the same first screen, pinned; scrolling opens the arch to a full-bleed film
   while the headline parts to the sides (skill recipes: sticky stage + clip-path expansion). */
function Hero({ c }: { c: Copy }) {
  const pin = useWideMotion();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const rect = useRef({ t: 0, r: 0, b: 0, l: 0, rad: 0, x: 0, y: 0, scale: 1 });
  const version = useMotionValue(0);
  const [measured, setMeasured] = useState(false);

  useEffect(() => {
    if (!pin) return;
    const measure = () => {
      const s = slot.current?.getBoundingClientRect();
      const st = stage.current?.getBoundingClientRect();
      if (!s || !st || !s.width) return;
      // While the arch is closed the film shrinks to fit it, with the face (43% across the 16:9 film) centred.
      const l = s.left - st.left, t = s.top - st.top;
      const scale = Math.max(s.height / st.height, s.width / st.width);
      const face = 0.5 - 0.07 * Math.max(1, (st.height * 16) / 9 / st.width);
      const x = Math.min(l, Math.max(l + s.width - st.width * scale, l + s.width / 2 - face * st.width * scale));
      rect.current = { t, l, r: st.right - s.right, b: st.bottom - s.bottom, rad: s.width / 2, x, y: t + s.height - st.height * scale, scale };
      version.set(version.get() + 1);
      setMeasured(true);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pin, version, c]);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useTransform(scrollYProgress, [0.03, 0.7], [0, 1], { clamp: true });
  const clipPath = useTransform([p, version] as MotionValue<number>[], ([v]: number[]) => {
    const k = 1 - v, R = rect.current;
    return `inset(${R.t * k}px ${R.r * k}px ${R.b * k}px ${R.l * k}px round ${R.rad * k}px ${R.rad * k}px ${12 * k}px ${12 * k}px)`;
  });
  // Same linear path as the clip, so the film always covers the opening
  const film = useTransform([p, version] as MotionValue<number>[], ([v]: number[]) => {
    const k = 1 - v, R = rect.current;
    return `translate(${R.x * k}px, ${R.y * k}px) scale(${1 + (R.scale - 1) * k})`;
  });
  const line1X = useTransform(p, [0, 1], ["0vw", "-42vw"]);
  const line2X = useTransform(p, [0, 1], ["0vw", "48vw"]);
  const titleOpacity = useTransform(p, [0.3, 0.75], [1, 0]);
  const restOpacity = useTransform(p, [0, 0.28], [1, 0]);
  const restY = useTransform(p, [0, 0.28], [0, -36]);
  const frameOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const veil = useTransform(p, [0.45, 1], [0, 0.5]);
  const endOpacity = useTransform(scrollYProgress, [0.74, 0.92], [0, 1]);
  const endY = useTransform(scrollYProgress, [0.74, 0.92], [30, 0]);
  const endEvents = useTransform(scrollYProgress, (v) => (v > 0.8 ? "auto" : "none"));

  const cta = "inline-flex min-h-[52px] items-center justify-center gap-2.5 px-7 text-[16px] transition-colors";
  const rise = (d: number) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: EASE } });
  const video = (
    <video className="breathe h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" poster="/media/film-poster-1280.webp" aria-label={c.hero.videoLabel}>
      <source src="/media/film.mp4" type="video/mp4" />
    </video>
  );

  const grid = (
    <div className={`mx-auto grid max-w-[1400px] items-center gap-12 px-5 md:px-12 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14 ${pin ? "relative z-20 h-full pt-20" : "min-h-svh pb-14 pt-28"}`}>
      <div className="relative">
        <motion.p style={pin ? { opacity: restOpacity, y: restY } : undefined}>
          <motion.span {...rise(0)} className="eyebrow block text-sand">{c.hero.eyebrow}</motion.span>
        </motion.p>
        <motion.h1 {...rise(0.08)} className="display mt-5 text-[clamp(3rem,6.3vw,6.4rem)] lg:whitespace-nowrap">
          <motion.span className="block" style={pin ? { x: line1X, opacity: titleOpacity } : undefined}>{c.hero.left}</motion.span>
          <motion.em className="block text-sand" style={pin ? { x: line2X, opacity: titleOpacity } : undefined}>{c.hero.right}</motion.em>
        </motion.h1>
        <motion.div style={pin ? { opacity: restOpacity, y: restY } : undefined}>
          <motion.p {...rise(0.2)} className="mt-7 max-w-[46ch] text-[18px] leading-relaxed text-bone/80">{c.hero.lead}</motion.p>
          <motion.div {...rise(0.3)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#book" className={`${cta} bg-pear text-bone hover:bg-pear-dark`}>{c.hero.cta}</a>
            <a href={WHATSAPP_URL} className={`${cta} border border-bone/30 hover:border-bone hover:bg-bone/5`}>
              <WaIcon /> {c.hero.wa}
            </a>
          </motion.div>
          <motion.dl {...rise(0.42)} className="mt-10 grid max-w-[640px] grid-cols-3 border-t border-sand/30">
            {c.hero.trust.map((t, i) => (
              <div key={t.k} className={`pt-5 ${i ? "border-l border-sand/30 pl-4 sm:pl-6" : "pr-4"}`}>
                <dt className="display text-[clamp(1.3rem,2.6vw,2.2rem)] leading-none">
                  {t.k.replace(/\+$/, "")}
                  {t.k.endsWith("+") && <span className="ml-0.5 font-sans font-light text-sand">+</span>}
                </dt>
                <dd className="mt-1.5 text-[13.5px] leading-snug text-bone/65">{t.v}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>
      </div>

      <motion.figure
        initial={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
        animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
        transition={{ duration: 1.4, delay: 0.15, ease: EASE }}
        className="relative mx-auto w-full max-w-[380px] lg:max-w-[440px]"
      >
        <motion.div style={pin ? { opacity: frameOpacity } : undefined}>
          <div ref={slot} className="aspect-[3/4] overflow-hidden rounded-t-full ring-1 ring-sand/30 ring-offset-[10px] ring-offset-plum">
            {!pin && video}
          </div>
          <figcaption className="mt-6 flex items-center justify-center gap-3 text-center text-[14px] text-bone/75">
            <span aria-hidden className="hidden h-px w-8 shrink-0 bg-sand/60 xl:block" />
            {c.hero.badge}
            <span aria-hidden className="hidden h-px w-8 shrink-0 bg-sand/60 xl:block" />
          </figcaption>
        </motion.div>
      </motion.figure>
    </div>
  );

  if (!pin) return <section className="grain overflow-hidden bg-plum text-bone">{grid}</section>;

  return (
    <section ref={track} className="relative h-[250svh] bg-plum text-bone">
      <div ref={stage} className="grain sticky top-0 h-svh overflow-hidden">
        {/* The film layer: clipped to the arch, then opened to the full screen */}
        <motion.div aria-hidden={false} style={{ clipPath, opacity: measured ? 1 : 0 }} className="absolute inset-0 z-10">
          <motion.div style={{ transform: film }} className="h-full w-full origin-top-left">{video}</motion.div>
          <motion.div style={{ opacity: veil }} className="absolute inset-0 bg-gradient-to-t from-plum via-plum/40 to-plum/10" />
        </motion.div>
        {grid}
        {/* What sits on the open film */}
        <motion.div style={{ opacity: endOpacity, y: endY, pointerEvents: endEvents }} className="absolute inset-x-0 bottom-0 z-30">
          <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-10 px-12 pb-16">
            <div>
              <p className="eyebrow text-sand">{c.hero.eyebrow}</p>
              <p className="display mt-4 text-[clamp(3rem,6vw,6rem)]">Lumière Aesthetics</p>
              <p className="mt-4 max-w-[44ch] text-[18px] text-bone/85">{c.hero.badge}</p>
            </div>
            <div className="flex shrink-0 gap-3">
              <a href="#book" className={`${cta} bg-pear text-bone hover:bg-pear-dark`}>{c.hero.cta}</a>
              <a href={WHATSAPP_URL} className={`${cta} border border-bone/40 hover:bg-bone/10`}><WaIcon /> WhatsApp</a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [preset, setPreset] = useState("");
  const [thanks, setThanks] = useState<string | null>(null);
  const [bookInView, setBookInView] = useState(false);
  const c = COPY[lang];

  // The thank-you view gets its own history entry, so the phone's back button returns to the page.
  useEffect(() => {
    const onPop = () => setThanks(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const showThanks = (name: string) => {
    history.pushState({ thanks: true }, "", "#gracias");
    setThanks(name);
    window.scrollTo(0, 0);
  };
  const leaveThanks = () => {
    if (history.state?.thanks) history.back();
    else setThanks(null);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = c.metaTitle;
    saveLang(lang);
  }, [lang, c]);

  // The phone action bar steps aside while the form itself is on screen.
  useEffect(() => {
    const el = document.getElementById("book");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBookInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [thanks]);

  const items = useMemo(
    () => TREATMENT_VALUES.map((t, i) => ({ ...t, ...c.treatments.items[i] })),
    [c],
  );
  const switchLang = () => setLang(lang === "en" ? "es" : "en");
  const steps = useRef<HTMLOListElement>(null);

  if (thanks !== null) {
    return (
      <MotionConfig reducedMotion="user">
        <div id="top">
          <Nav c={c} onSwitch={switchLang} dark />
          <ThankYou c={c} name={thanks} onBack={leaveThanks} />
        </div>
      </MotionConfig>
    );
  }

  const cta = "inline-flex min-h-[52px] items-center justify-center gap-2.5 px-7 text-[16px] transition-colors";

  return (
    <MotionConfig reducedMotion="user">
      <div id="top">
        <Nav c={c} onSwitch={switchLang} />

        <Hero c={c} />

        <main>
          {/* PROMISE */}
          <section className="mx-auto max-w-[1400px] px-5 py-24 md:px-12 md:py-36">
            <ScrollWords text={c.intro.quote} className="display max-w-[21ch] text-[clamp(2.2rem,4.8vw,4.6rem)] leading-[1.04]" />
            <div className="mt-14 grid items-end gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-20">
              <Parallax src="/media/interior-1600.webp" alt={c.intro.imgAlt} className="aspect-[4/3] w-full" amount={9} />
              <Reveal delay={0.1} className="border-l-2 border-pear pl-6 text-[18px] leading-relaxed text-plum/80">
                <p>{c.intro.p1}</p>
                <p className="mt-5">{c.intro.p2}</p>
              </Reveal>
            </div>
          </section>

          {/* LA CARTA */}
          <section id="treatments" className="mx-auto max-w-[1400px] px-5 pb-24 md:px-12 md:pb-36">
            <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="eyebrow text-pear">{c.treatments.eyebrow}</p>
                <h2 className="display mt-4 max-w-[15ch] text-[clamp(2.4rem,5.2vw,4.8rem)]">{c.treatments.title}</h2>
              </div>
              <p className="max-w-[34ch] text-plum/70">{c.treatments.hint}</p>
            </div>
            <Carta c={c} items={items} onAsk={setPreset} />
          </section>

          {/* FIRST VISIT */}
          <section id="visit" className="bg-bone">
            <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-12 md:py-32">
              <p className="eyebrow text-pear">{c.visit.eyebrow}</p>
              <h2 className="display mt-4 max-w-[18ch] text-[clamp(2.4rem,5.2vw,4.8rem)]">{c.visit.title}</h2>
              <ol ref={steps} className="relative mt-16 grid gap-y-12 pl-8 md:grid-cols-4 md:gap-x-8 md:pl-0">
                <DrawnLine target={steps} />
                {c.visit.steps.map((s, i) => (
                  <motion.li
                    key={s.t}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-8% 0px" }}
                    transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                    className="relative md:pt-8"
                  >
                    <StepDot target={steps} at={i / c.visit.steps.length} />
                    <span className="display text-[3.4rem] text-pear">{i + 1}</span>
                    <h3 className="mt-4 text-[19px] font-semibold">{s.t}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-plum/75">{s.d}</p>
                  </motion.li>
                ))}
              </ol>
            </div>
          </section>

          {/* REVIEWS */}
          <section className="grain bg-plum text-bone">
            <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-12 md:py-36">
              <p className="eyebrow text-sand">{c.reviews.title}</p>
              <div className="mt-12 grid gap-14 md:grid-cols-3 md:gap-10">
                {c.reviews.items.map((r, i) => (
                  <Reveal key={r.n} delay={i * 0.1}>
                    <figure className="border-t border-sand/30 pt-8">
                      <span aria-hidden className="display block h-10 text-[4.5rem] leading-none text-pear">“</span>
                      <blockquote className="display text-[clamp(1.75rem,2.5vw,2.4rem)] leading-[1.12]">{r.q}</blockquote>
                      <figcaption className="mt-6 text-[15px] text-bone/65">
                        <span className="text-bone">{r.n}</span> · {r.m}
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* BOOKING */}
          <section id="book" className="grain bg-plum-2 text-bone">
            <div className="mx-auto grid max-w-[1400px] gap-14 px-5 py-24 md:grid-cols-[0.8fr_1.2fr] md:px-12 md:py-32">
              <div className="md:sticky md:top-28 md:self-start">
                <h2 className="display text-[clamp(2.6rem,5.4vw,5rem)]">{c.book.title}</h2>
                <p className="mt-6 max-w-[38ch] text-bone/80">{c.book.lead}</p>
                <a href={WHATSAPP_URL} className={`${cta} mt-9 border border-bone/30 hover:border-bone hover:bg-bone/5`}>
                  <WaIcon /> {c.hero.wa}
                </a>
                <p className="mt-6 text-[15px] text-bone/65">
                  {c.book.call} <a href={`tel:${(CONFIG.PHONE_E164 || "+14805550142").replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">{PHONE_DISPLAY}</a>
                </p>
              </div>
              <BookingForm c={c} lang={lang} preset={preset} onDone={showThanks} />
            </div>
          </section>

          {/* FAQ */}
          <section id="questions" className="mx-auto max-w-[1000px] px-5 py-24 md:py-32">
            <h2 className="display text-[clamp(2.4rem,5vw,4.6rem)]">{c.faq.title}</h2>
            <div className="mt-12">
              {c.faq.items.map((f) => (
                <details key={f.q} className="group border-t border-line py-6 last:border-b">
                  <summary className="flex min-h-11 items-center justify-between gap-6 text-[20px]">
                    {f.q}
                    <span aria-hidden className="display text-3xl text-pear transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 max-w-[64ch] text-plum/75">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className="relative text-bone">
          <Parallax src="/media/scottsdale-2400.webp" alt={c.footer.imgAlt} className="absolute inset-0" amount={14} />
          <div className="absolute inset-0 bg-plum/75" />
          <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-24 md:grid-cols-3 md:px-12">
            <div>
              <p className="display text-5xl">Lumière</p>
              <p className="mt-4 text-bone/75">{c.footer.tag}</p>
            </div>
            <address className="not-italic text-bone/85">
              7150 E Via Soleri Dr, Suite 204
              <br />
              Scottsdale, AZ 85251
              <br />
              <a href={WHATSAPP_URL} className="mt-3 inline-block underline underline-offset-4">{PHONE_DISPLAY}</a>
            </address>
            <div className="text-bone/85">
              {c.footer.week}
              <br />
              {c.footer.sat}
              <br />
              <span className="text-bone/60">{c.footer.always}</span>
            </div>
          </div>
          <p className="relative px-5 pb-28 text-center text-[13px] text-bone/50 md:pb-8">{c.footer.fiction}</p>
        </footer>

        {/* Phone: WhatsApp and booking always one thumb away (hidden while the form is on screen). */}
        <div
          className={`fixed inset-x-0 bottom-0 z-40 flex gap-2 bg-plum/95 p-3 text-bone backdrop-blur-md transition-transform duration-300 md:hidden ${bookInView ? "translate-y-full" : "translate-y-0"}`}
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <a href={WHATSAPP_URL} aria-label={c.hero.wa} className="inline-flex min-h-12 w-14 items-center justify-center border border-bone/30">
            <WaIcon />
          </a>
          <a href="#book" className="inline-flex min-h-12 flex-1 items-center justify-center bg-pear text-[16px]">{c.nav.book}</a>
        </div>
      </div>
    </MotionConfig>
  );
}

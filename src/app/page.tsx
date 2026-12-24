"use client";

import { useEffect, useState } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { EASE_EXPO } from "@/components/motion";
import { Scene3D } from "@/components/Scene3D";

const EMAIL = "sayid2kx@gmail.com";
const MAPS_URL = "https://share.google/M3bdx9U0iHBYfvYTG";

const MARQUEE_ITEMS = [
  "Industrial Machinery",
  "Cycle Parts & Accessories",
  "General Hardware",
  "Web Development",
  "Shahin Machinery",
  "Mymensingh",
];

const journeyChapters = [
  {
    num: "01",
    title: "CS Student",
    desc: "Computer Science at Netrokona University, where the foundation was laid.",
    current: false,
  },
  {
    num: "02",
    title: "Web Development",
    desc: "Hand-built interfaces in vanilla HTML, CSS and JavaScript. No frameworks, no build step.",
    current: false,
  },
  {
    num: "03",
    title: "Hardware Business Owner",
    desc: "Running Shahin Machinery and Hardware Store in Mymensingh.",
    current: true,
  },
];

const storeRows = [
  "Industrial Machinery",
  "Cycle Parts & Accessories",
  "General Hardware",
];

const socials = [
  { label: "GitHub", href: "https://github.com/sayid2kx" },
  { label: "X", href: "https://x.com/sayid2kx" },
  { label: "Facebook", href: "https://facebook.com/sayid2kx" },
];

function fadeUp(delay = 0) {
  return {
    initial: { opacity: 0, y: 24, rotateX: 7 },
    whileInView: { opacity: 1, y: 0, rotateX: 0 },
    viewport: { once: true, margin: "-60px 0px" },
    style: { transformPerspective: 900 },
    transition: { duration: 0.85, ease: EASE_EXPO, delay },
  };
}

export default function Home() {
  const [year, setYear] = useState(2026);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Pointer tilt for the hero terminal card (fine pointers only in practice;
  // touch pointers simply never move it, and it springs back to rest).
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const cardRotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [8, -8]), {
    stiffness: 180,
    damping: 20,
  });
  const cardRotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 180,
    damping: 20,
  });

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const onCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onCardLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* No solid bg here: the fixed WebGL canvas sits at -z-10 above the body's bg-background */}
      <div id="top" className="relative min-h-screen text-foreground">
        {/* Skip to main content for keyboard users */}
        <a
          href="#main-content"
          className="visually-hidden fixed left-3 top-3 z-[100] rounded-full bg-lime px-4 py-2 text-xs font-semibold text-black shadow-lg"
        >
          Skip to main content
        </a>

        {/* Fixed 3D world behind the page (scroll-flight, lime-on-black metals) */}
        <Scene3D />

        {/* HEADER */}
        <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-6 py-4 md:px-10">
            <a
              href="#top"
              aria-label="Sarowar Jahan Sayid — Back to top"
              className="block h-9 w-9 overflow-hidden rounded-[10px] ring-2 ring-lime/70 transition-transform hover:-translate-y-px"
            >
              <Image
                src="/assets/sayid-new.webp"
                alt=""
                width={36}
                height={36}
                priority
                className="h-full w-full object-cover"
              />
            </a>
            <nav aria-label="Primary" className="flex items-center gap-6 sm:gap-8">
              {[
                { href: "#journey", label: "Journey" },
                { href: "#store", label: "Store" },
                { href: "#contact", label: "Contact" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {/* HERO */}
          <section data-chapter="0" className="mx-auto w-full max-w-[1180px] px-6 pt-36 pb-20 md:px-10 md:pt-44 md:pb-24">
            <div className="grid items-center gap-14 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE_EXPO, delay: 0 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 px-3.5 py-1.5"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
                  <span className="font-mono text-[10px] whitespace-nowrap tracking-wide text-muted-foreground sm:text-[11px]">
                    CS graduate&nbsp;&nbsp;·&nbsp;&nbsp;Business owner&nbsp;&nbsp;·&nbsp;&nbsp;Mymensingh, BD
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_EXPO, delay: 0.1 }}
                  className="mt-7 text-[clamp(2.9rem,6.5vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.035em] text-balance"
                >
                  From compile
                  <br />
                  to{" "}
                  <span className="text-lime underline decoration-lime decoration-[3px] underline-offset-[10px]">
                    counter.
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_EXPO, delay: 0.2 }}
                  className="mt-7 max-w-[46ch] text-[15px] leading-7 text-muted-foreground md:text-base"
                >
                  Sarowar Jahan Sayid is a computer science graduate turned
                  entrepreneur, running Shahin Machinery and Hardware Store
                  with a developer&rsquo;s habits: study, build, serve.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_EXPO, delay: 0.3 }}
                  className="mt-9 flex flex-wrap items-center gap-3"
                >
                  <a
                    href="#journey"
                    className="touch-target inline-flex min-h-11 items-center rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                  >
                    See the journey
                  </a>
                  <a
                    href="#store"
                    className="touch-target inline-flex min-h-11 items-center rounded-full border border-white/20 px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-white/40 hover:bg-white/5"
                  >
                    Visit the store
                  </a>
                </motion.div>
              </div>

              {/* Terminal card + rotating badge */}
              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, ease: EASE_EXPO, delay: 0.25 }}
                style={{ rotateX: cardRotateX, rotateY: cardRotateY, transformPerspective: 900 }}
                onPointerMove={onCardMove}
                onPointerLeave={onCardLeave}
                className="relative mx-auto w-full max-w-[440px] md:justify-self-end"
              >
                <div
                  aria-hidden="true"
                  className="animate-spin-slow absolute -top-10 -right-3 z-10 grid h-24 w-24 place-items-center rounded-full bg-lime text-black shadow-lg sm:-right-6 sm:h-28 sm:w-28"
                >
                  <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Learn, build, serve, repeat">
                    <defs>
                      <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                    </defs>
                    <text className="fill-black font-mono text-[9px] font-bold tracking-[0.14em]">
                      <textPath href="#badge-circle">LEARN · BUILD · SERVE · REPEAT ·</textPath>
                    </text>
                  </svg>
                </div>

                <div
                  role="img"
                  aria-label="Terminal: learn daily, build for customers, Shahin Machinery"
                  className="rounded-2xl border border-white/10 bg-[#141414] p-5 pt-6 shadow-2xl sm:p-6 sm:pt-7"
                >
                  <div className="flex items-center gap-2" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                    <span className="ml-2 font-mono text-[11px] text-muted-foreground">sayid.sh</span>
                  </div>
                  <div className="mt-5 space-y-2.5 font-mono text-[13px] leading-relaxed sm:text-sm" aria-hidden="true">
                    <p>
                      <span className="text-lime">$</span>{" "}
                      <span className="text-foreground/90">learn --daily</span>
                    </p>
                    <p>
                      <span className="text-lime">$</span>{" "}
                      <span className="text-foreground/90">build --for-customers</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="text-lime">&rarr;</span>
                      <span className="text-foreground/90">Shahin Machinery</span>
                      <span className="animate-blink inline-block h-[14px] w-[7px] bg-lime" />
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* LIME MARQUEE BAND */}
          <div aria-hidden="true" className="relative overflow-hidden py-6">
            <div className="-ml-[2%] w-[104%] -rotate-[1.2deg] bg-lime py-3 text-black shadow-xl">
              <div className="animate-marquee-lime flex w-max">
                {[0, 1].map((group) => (
                  <div key={group} className="flex shrink-0 items-center">
                    {MARQUEE_ITEMS.map((item) => (
                      <span key={item} className="flex items-center whitespace-nowrap">
                        <span className="text-lg font-semibold tracking-tight md:text-xl">{item}</span>
                        <span className="mx-6 text-lg font-bold md:mx-8 md:text-xl">/</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* JOURNEY */}
          <section
            id="journey"
            data-chapter="3"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-6 py-20 focus:outline-none md:px-10 md:py-28"
          >
            <motion.p {...fadeUp(0)} className="font-mono text-[11px] font-semibold tracking-[0.22em] text-lime uppercase">
              Career Journey
            </motion.p>
            <motion.h2
              {...fadeUp(0.08)}
              className="mt-3 text-4xl font-bold tracking-[-0.03em] md:text-5xl"
            >
              Three chapters, one loop.
            </motion.h2>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {journeyChapters.map((ch, i) => (
                <motion.article
                  key={ch.num}
                  {...fadeUp(i * 0.1)}
                  className={`flex min-h-[200px] flex-col rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 ${
                    ch.current
                      ? "border-lime/80"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">{ch.num}</span>
                    {ch.current && (
                      <span className="rounded-full bg-lime px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                        Current chapter
                      </span>
                    )}
                  </div>
                  <h3 className="mt-auto pt-10 text-xl leading-snug font-semibold tracking-tight">
                    {ch.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{ch.desc}</p>
                </motion.article>
              ))}
            </div>

            <motion.p
              {...fadeUp(0.15)}
              className="mt-6 font-mono text-[11px] leading-relaxed text-muted-foreground"
            >
              Netrokona University&nbsp;&nbsp;·&nbsp;&nbsp;Advanced Residential Model College&nbsp;&nbsp;·&nbsp;&nbsp;Atharabari M.C High School
            </motion.p>
          </section>

          {/* STORE */}
          <section
            id="store"
            data-chapter="6"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-6 py-20 focus:outline-none md:px-10 md:py-28"
          >
            <div className="grid gap-12 md:grid-cols-2 md:gap-16">
              <div>
                <motion.p {...fadeUp(0)} className="font-mono text-[11px] font-semibold tracking-[0.22em] text-lime uppercase">
                  The Store
                </motion.p>
                <motion.h2
                  {...fadeUp(0.08)}
                  className="mt-3 text-[2.6rem] leading-[1.04] font-bold tracking-[-0.03em] md:text-6xl"
                >
                  Shahin Machinery &amp; Hardware
                </motion.h2>
                <motion.p {...fadeUp(0.16)} className="mt-6 max-w-[42ch] text-sm leading-6 text-muted-foreground">
                  Mymensingh, Bangladesh. Store hours 9:30 AM – 11:30 PM, Asia/Dhaka.
                </motion.p>
                <motion.a
                  {...fadeUp(0.22)}
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-lime hover:underline"
                >
                  B.O.C More, Ray Bazar, Atharabari
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </motion.a>
              </div>

              <motion.ul {...fadeUp(0.1)} className="self-start">
                {storeRows.map((row) => (
                  <li key={row} className="border-t border-white/10 last:border-b">
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${row} — open the store on Google Maps`}
                      className="group flex items-center justify-between gap-4 py-6 md:py-7"
                    >
                      <span className="text-xl font-medium tracking-tight transition-colors group-hover:text-lime md:text-2xl">
                        {row}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-lime md:h-6 md:w-6"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </motion.ul>
            </div>
          </section>

          {/* CONTACT */}
          <section
            id="contact"
            data-chapter="7"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-6 pb-24 focus:outline-none md:px-10"
          >
            <motion.div
              {...fadeUp(0)}
              className="rounded-[28px] bg-lime p-8 text-black sm:p-12"
            >
              <p className="font-mono text-[11px] font-bold tracking-[0.22em] uppercase">
                Contact
              </p>
              <h2 className="mt-3 text-5xl font-bold tracking-[-0.03em] md:text-6xl">
                Let&rsquo;s talk.
              </h2>
              <a
                href={`mailto:${EMAIL}`}
                className="mt-7 block text-[clamp(1.35rem,4.5vw,2.5rem)] leading-tight font-semibold tracking-tight underline-offset-8 hover:underline"
              >
                {EMAIL}
              </a>

              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="touch-target inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-black/70 px-4 py-1.5 font-mono text-xs font-bold transition-colors hover:bg-black hover:text-lime"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy email
                    </>
                  )}
                </button>
                <p className="visually-hidden" role="status" aria-live="polite">
                  {copiedEmail ? `${EMAIL} copied to clipboard.` : ""}
                </p>

                <nav aria-label="Social links" className="flex items-center gap-6 font-mono text-[13px] font-medium">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-4 transition-colors hover:underline"
                    >
                      {s.label}
                    </a>
                  ))}
                </nav>
              </div>
            </motion.div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="mx-auto flex w-full max-w-[1180px] flex-col items-center justify-between gap-2 px-6 py-8 font-mono text-[11px] text-muted-foreground sm:flex-row md:px-10">
          <span>© {year} Sarowar Jahan Sayid</span>
          <span>Mymensingh, Bangladesh</span>
        </footer>
      </div>
    </MotionConfig>
  );
}

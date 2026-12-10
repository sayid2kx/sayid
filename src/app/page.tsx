"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useSpring,
  useScroll,
} from "framer-motion";
import {
  MapPin,
  Mail,
  Clock,
  GraduationCap,
  Store,
  Wrench,
  Bike,
  Hammer,
  Lightbulb,
  FileText,
  ArrowUp,
  ArrowUpRight,
  Menu,
  Copy,
  Check,
  ExternalLink,
  Navigation,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { LearningSimulation } from "@/components/LearningSimulation";
import { GitHubProfile } from "@/components/GitHubProfile";
import { GalleryRing } from "@/components/GalleryRing";
import { ThemeSwitcher, themes } from "@/components/ThemeSwitcher";
import { StoreStatus } from "@/components/StoreStatus";

const EMAIL = "sayid2kx@gmail.com";
const STORE_ADDRESS =
  "Shahin Machinery and Hardware Store, B.O.C More, Ray Bazar, Atharabari, Ishwargonj, Mymensingh";
const MAPS_URL = "https://share.google/M3bdx9U0iHBYfvYTG";

const navLinks = [
  { href: "#about", id: "about", label: "About" },
  { href: "#gallery", id: "gallery", label: "Gallery" },
  { href: "#journey", id: "journey", label: "Journey" },
  { href: "#github", id: "github", label: "GitHub" },
  { href: "#education", id: "education", label: "Education" },
  { href: "#store", id: "store", label: "Store" },
  { href: "#contact", id: "contact", label: "Contact" },
];

const journeySteps = [
  {
    year: "2020 — 2025",
    title: "Computer Science Student",
    desc: "Pursued B.Sc in Computer Science at Netrokona University, building a strong foundation in programming, algorithms, and structured problem-solving.",
    icon: GraduationCap,
    tags: ["Programming", "Algorithms", "Web Dev"],
    featuredTag: null as string | null,
    current: false,
  },
  {
    year: "2025",
    title: "Learning Web Development",
    desc: "Self-studied modern web development with React, Node.js, Next.js, and MongoDB — building full-stack projects before transitioning into business operations.",
    icon: FileText,
    tags: ["React", "Node.js", "Next.js", "MongoDB"],
    featuredTag: null as string | null,
    current: false,
  },
  {
    year: "Jan 2026 — Present",
    title: "Hardware Business Owner",
    desc: "Stepped in to lead my father's business, Shahin Machinery and Hardware Store. Managing operations, inventory, and customer relations while applying an engineering mindset to grow the store.",
    icon: Store,
    tags: ["Business Management", "Inventory", "Customer Relations"],
    featuredTag: "Business Management",
    current: true,
  },
];

const educationItems = [
  {
    school: "Netrokona University",
    degree: "Bachelor of Science in Computer Science",
    years: "Jan 2020 — Sep 2025",
    level: "B.Sc",
    grade: null as string | null,
  },
  {
    school: "Advanced Residential Model College, Mymensingh",
    degree: "Higher Secondary Certificate · Science",
    years: "2017 — 2019",
    level: "H.S.C",
    grade: "Grade: 4.50",
  },
  {
    school: "Atharabari M.C High School",
    degree: "Secondary School Certificate · Science",
    years: "2012 — 2017",
    level: "S.S.C",
    grade: "Grade: 4.73",
  },
];

const storeCategories = [
  {
    icon: Wrench,
    title: "Industrial Machinery",
    desc: "Heavy-duty machinery for construction, agriculture, and workshops — reliable equipment sourced from trusted brands.",
    tags: [
      "Power Tools",
      "Construction Equipment",
      "Agricultural Machinery",
      "Industrial Parts",
    ],
  },
  {
    icon: Bike,
    title: "Cycle Parts & Accessories",
    desc: "Complete range of bicycle components, spares, and everyday riding accessories for commuter and utility cycles.",
    tags: ["Spare Parts", "Accessories", "Tires & Tubes", "Chains & Gears"],
  },
  {
    icon: Hammer,
    title: "General Hardware",
    desc: "Comprehensive supplies including hand tools, fasteners, plumbing, electrical items, and finishes under one roof.",
    tags: ["Hand Tools", "Fasteners", "Plumbing", "Electrical", "Paints"],
  },
];

function Magnetic({
  children,
  strength = 0.22,
}: {
  children: React.ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx2 = useSpring(mx, { damping: 18, stiffness: 260 });
  const sy2 = useSpring(my, { damping: 18, stiffness: 260 });

  const onMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    mx.set((e.clientX - cx) * strength);
    my.set((e.clientY - cy) * strength);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx2, y: sy2 }}
      className="inline-flex"
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [theme, setTheme] = useState("garden");
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [year, setYear] = useState(2026);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [cursorHover, setCursorHover] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);

  const mX = useMotionValue(0);
  const mY = useMotionValue(0);
  const cX = useSpring(mX, { damping: 26, stiffness: 320 });
  const cY = useSpring(mY, { damping: 26, stiffness: 320 });
  const aX = useSpring(mX, { damping: 40, stiffness: 80 });
  const aY = useSpring(mY, { damping: 40, stiffness: 80 });

  const hRX = useMotionValue(0);
  const hRY = useMotionValue(0);
  const hX = useSpring(hRX, { damping: 14, stiffness: 140 });
  const hY = useSpring(hRY, { damping: 14, stiffness: 140 });

  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 120,
    restDelta: 0.001,
  });

  const isFlux = theme === "flux";

  useEffect(() => {
    setYear(new Date().getFullYear());
    const stored = localStorage.getItem("portfolio-theme");
    if (stored && themes.some((t) => t.id === stored)) setTheme(stored);
    else {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr) setTheme(attr);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      setShowTop(window.scrollY > 400);
      if (window.scrollY < 160) {
        setActiveSection("");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scrollspy active section tracker + aria-current sync
  useEffect(() => {
    const ids = navLinks.map((l) => l.id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 160) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -48% 0px", threshold: 0 }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Flux cursor halo + aurora tracking (desktop fine pointer only)
  useEffect(() => {
    if (!isFlux) {
      setCursorVisible(false);
      return;
    }
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!canHover || reduce) return;

    const onMove = (e: MouseEvent) => {
      mX.set(e.clientX);
      mY.set(e.clientY);
      if (!cursorVisible) setCursorVisible(true);
    };
    const onLeave = () => setCursorVisible(false);
    const onEnter = () => setCursorVisible(true);

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [isFlux, mX, mY, cursorVisible]);

  const onHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFlux) return;
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    hRY.set((e.clientX - cx) * 0.045);
    hRX.set((e.clientY - cy) * -0.045);
  };

  const onHeroLeave = () => {
    hRX.set(0);
    hRY.set(0);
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

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_ADDRESS);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2400);
    } catch {
      window.open(MAPS_URL, "_blank", "noopener,noreferrer");
    }
  };

  const scrollTop = (e: React.MouseEvent) => {
    e.preventDefault();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen bg-background">
        {/* Skip to main content for keyboard users */}
        <a
          href="#main-content"
          className="visually-hidden fixed left-3 top-3 z-[100] rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg"
        >
          Skip to main content
        </a>

        {/* Flux scroll progress */}
        <motion.div className="flux-progress" style={{ scaleX: progressScale }} />

        {/* Flux subtle interactive halo (never hides native cursor) */}
        {isFlux && (
          <motion.div
            aria-hidden="true"
            className={`flux-cursor ${cursorVisible ? "is-visible" : ""} ${
              cursorHover ? "is-hover" : ""
            }`}
            style={{ x: cX, y: cY }}
          />
        )}

        {/* Flux aurora — light mesh with cursor follow */}
        {isFlux && (
          <div className="flux-aurora" aria-hidden="true">
            <div className="flux-aurora__grid" />
            <div className="flux-aurora__glow" />
            <motion.div
              className="flux-aurora__orb"
              style={{
                width: 620,
                height: 620,
                left: -90,
                top: -140,
                background:
                  "radial-gradient(ellipse at center, rgba(124,58,237,0.18), rgba(124,58,237,0) 68%)",
                x: aX,
                y: aY,
              }}
            />
            <div
              className="flux-aurora__orb"
              style={{
                width: 680,
                height: 680,
                right: -110,
                top: 100,
                left: "auto",
                background:
                  "radial-gradient(ellipse at center, rgba(79,70,229,0.14), transparent 66%)",
              }}
            />
            <div
              className="flux-aurora__orb"
              style={{
                width: 540,
                height: 540,
                left: "34%",
                top: "38%",
                background:
                  "radial-gradient(ellipse at center, rgba(6,182,212,0.11), transparent 70%)",
              }}
            />
          </div>
        )}

        {/* Garden ambient blobs */}
        <div
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <div className="ambient-blob absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-[#95d5b2] blur-[70px] opacity-[var(--blob-opacity)] animate-[move_26s_infinite_alternate]" />
          <div className="ambient-blob absolute -bottom-40 -right-32 h-[620px] w-[620px] rounded-full bg-[#52b788] blur-[70px] opacity-[var(--blob-opacity)] animate-[move_32s_infinite_alternate-reverse]" />
          <div className="absolute top-[48%] left-[54%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d8f3dc] blur-[70px] opacity-[var(--blob-opacity)]" />
        </div>

        {/* HEADER / NAVIGATION */}
        <header
          className={`fixed top-0 z-50 w-full transition-all duration-500 ${
            scrolled ? "pt-2.5 md:pt-3" : "pt-0"
          }`}
        >
          <nav
            aria-label="Primary"
            className={`mx-auto flex items-center justify-between gap-2 transition-all duration-500 ${
              scrolled
                ? "mx-3 max-w-[940px] rounded-full border bg-card/88 px-3.5 py-2 shadow-lg backdrop-blur-xl sm:mx-auto sm:px-5"
                : "max-w-[1200px] px-4 py-3 sm:px-6 sm:py-4 md:px-8"
            }`}
          >
            <a
              href="#top"
              onClick={scrollTop}
              onMouseEnter={() => isFlux && setCursorHover(true)}
              onMouseLeave={() => isFlux && setCursorHover(false)}
              className="flex items-center gap-2.5 rounded-full pr-1 shrink-0"
              aria-label="Sarowar Jahan Sayid — Back to top"
            >
              <div className="h-9 w-9 overflow-hidden rounded-full border shadow-sm">
                <img
                  src="/assets/sayid-new.webp"
                  alt="Sayid"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="hidden font-mono text-xs font-semibold tracking-widest uppercase text-foreground/85 lg:inline">
                SAYID
              </span>
            </a>

            {/* Desktop scrollspy links */}
            <ul className="nav-scrollspy hidden items-center gap-0.5 md:flex lg:gap-1">
              {navLinks.map((l) => {
                const isActive = activeSection === l.id;
                return (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      aria-current={isActive ? "location" : undefined}
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      className={`inline-flex items-center rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase transition-colors lg:px-3 ${
                        isActive
                          ? "target-current bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {l.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* Right controls: Theme Switcher (desktop + mobile) & Mobile Menu */}
            <div className="flex items-center gap-2">
              <ThemeSwitcher
                theme={theme}
                onSelect={setTheme}
                onHover={(h) => {
                  if (isFlux) setCursorHover(h);
                }}
              />

              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <button
                      type="button"
                      className="touch-target grid h-9 w-9 place-items-center rounded-full border bg-card/90 text-foreground shadow-sm transition-colors hover:bg-muted md:hidden"
                      aria-label="Open navigation menu"
                    />
                  }
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </SheetTrigger>
                <SheetContent side="right" className="w-[85vw] max-w-[310px] overflow-y-auto overscroll-contain bg-card">
                  <SheetHeader className="pb-2">
                    <SheetTitle className="font-mono text-xs font-semibold tracking-widest uppercase text-muted-foreground">
                      Navigation
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-1 px-2">
                    {navLinks.map((l, idx) => {
                      const isActive = activeSection === l.id;
                      return (
                        <a
                          key={l.href}
                          href={l.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={isActive ? "location" : undefined}
                          className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors min-h-11 ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <span>{l.label}</span>
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                            }`}
                          >
                            0{idx + 1}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </nav>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1200px] px-3 pt-[72px] sm:px-4 sm:pt-[88px] md:px-6 md:pt-[104px] focus:outline-none"
        >
          {/* Outer editorial container with subtle per-theme --main-gradient hairline */}
          <div
            className="relative rounded-[20px] p-[1.5px] shadow-xl sm:rounded-[28px]"
            style={{ background: "var(--main-gradient)" }}
          >
            <div className="rounded-[18px] bg-card/95 backdrop-blur-xl sm:rounded-[26px]">
              {/* HERO */}
              <section className="grid gap-8 px-4 pt-7 pb-8 sm:px-8 sm:pt-10 sm:pb-10 md:grid-cols-[1.08fr_0.92fr] md:gap-10 md:px-12 md:py-12">
                <div className="flex flex-col justify-center">
                  <div className="inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 self-start rounded-2xl border bg-card p-1.5 shadow-sm sm:gap-2 sm:rounded-full sm:flex-nowrap">
                    <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 shrink-0">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-card border text-primary shrink-0">
                        <GraduationCap className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] font-semibold tracking-wide uppercase sm:text-[11px]">
                        CS Graduate
                      </span>
                    </span>
                    <span className="hidden text-muted-foreground text-xs sm:inline" aria-hidden="true">
                      →
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-primary-foreground shrink-0">
                      <Store className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="font-mono text-[10px] font-bold tracking-wide uppercase sm:text-[11px]">
                        Hardware Business Owner
                      </span>
                    </span>
                  </div>

                  <h1 className="mt-6 font-heading text-[clamp(2.35rem,5vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.035em]">
                    Sarowar Jahan{" "}
                    <span className="block sm:inline">
                      <span className="font-heading italic text-primary relative inline-block">
                        Sayid
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 left-0 h-[2px] w-full bg-gradient-to-r from-[var(--accent)] to-transparent opacity-85"
                        />
                      </span>
                    </span>
                  </h1>

                  <p className="mt-5 max-w-[58ch] text-[15px] leading-7 text-muted-foreground md:text-[17px]">
                    Computer Science graduate turned entrepreneur, managing{" "}
                    <strong className="font-semibold text-foreground">
                      Shahin Machinery and Hardware Store
                    </strong>{" "}
                    in Mymensingh — your trusted supplier for machinery, cycle
                    parts, and general hardware.
                  </p>

                  <div className="mt-4 inline-flex w-fit max-w-full flex-col items-start gap-1 self-start rounded-2xl border bg-muted/40 px-3.5 py-2 text-sm shadow-xs sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:py-1.5">
                    <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
                      <MapPin
                        className="h-3.5 w-3.5 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      Bangladesh
                    </span>
                    <span
                      className="hidden h-1 w-1 rounded-full bg-muted-foreground/50 shrink-0 sm:inline-block"
                      aria-hidden="true"
                    />
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 break-words text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-primary hover:underline"
                    >
                      B.O.C More, Ray Bazar, Atharabari
                    </a>
                  </div>

                  {/* Primary actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href="#store"
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      className="touch-target inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md max-sm:w-full"
                    >
                      <Store className="h-4 w-4" aria-hidden="true" />
                      Visit the store
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href="#contact"
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      className="touch-target inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card px-5 py-2 text-sm font-medium text-foreground shadow-xs transition-all hover:-translate-y-0.5 hover:bg-muted hover:shadow-md max-sm:w-full"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Get in touch
                    </a>
                  </div>

                  {/* Social links */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Find me on
                    </span>
                    {[
                      {
                        href: "https://facebook.com/sayid2kx",
                        label: "Facebook",
                        external: true,
                        icon: (
                          <svg
                            width="16"
                            height="16"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                          </svg>
                        ),
                      },
                      {
                        href: "https://x.com/sayid2kx",
                        label: "X (Twitter)",
                        external: true,
                        icon: (
                          <svg
                            width="16"
                            height="16"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.153h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                          </svg>
                        ),
                      },
                      {
                        href: "https://github.com/sayid2kx",
                        label: "GitHub",
                        external: true,
                        icon: (
                          <svg
                            width="16"
                            height="16"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                          </svg>
                        ),
                      },
                      {
                        href: `mailto:${EMAIL}`,
                        label: `Email ${EMAIL}`,
                        external: false,
                        icon: <Mail className="h-4 w-4" aria-hidden="true" />,
                      },
                    ].map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target={s.external ? "_blank" : undefined}
                        rel={s.external ? "noopener noreferrer" : undefined}
                        aria-label={s.label}
                        title={s.label}
                        onMouseEnter={() => isFlux && setCursorHover(true)}
                        onMouseLeave={() => isFlux && setCursorHover(false)}
                        className="touch-target grid h-11 w-11 place-items-center rounded-xl border bg-card text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground hover:border-primary sm:h-10 sm:w-10"
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                </div>

                <div
                  className="flex items-center justify-center px-4 sm:px-0"
                  style={{ perspective: isFlux ? 800 : undefined }}
                >
                  <motion.div
                    className="relative w-full max-w-[230px] sm:max-w-[270px] md:max-w-[330px]"
                    onMouseMove={onHeroMove}
                    onMouseLeave={onHeroLeave}
                    style={
                      isFlux
                        ? {
                            rotateX: hX,
                            rotateY: hY,
                            transformStyle: "preserve-3d",
                          }
                        : undefined
                    }
                    transition={{ type: "spring", stiffness: 220, damping: 18 }}
                  >
                    <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[var(--accent)]/20 via-transparent to-[var(--accent)]/10 blur-2xl" />
                    {isFlux && (
                      <>
                        <motion.div
                          aria-hidden="true"
                          className="absolute -inset-6 rounded-full border border-violet-500/15 hidden md:block"
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 24,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          style={{ borderStyle: "dashed" }}
                        />
                        <div className="absolute -inset-10 bg-gradient-to-br from-violet-600/8 via-transparent to-cyan-500/8 blur-2xl rounded-full pointer-events-none" />
                      </>
                    )}
                    <div className="relative aspect-square w-full overflow-hidden rounded-full border bg-card p-1.5 shadow-2xl">
                      <div className="h-full w-full overflow-hidden rounded-full border-4 border-card">
                        <Image
                          src="/assets/sayid-new.webp"
                          alt="Sarowar Jahan Sayid"
                          width={800}
                          height={800}
                          priority
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      </div>
                    </div>

                    <motion.a
                      href="#store"
                      aria-label="Explore Shahin Machinery Store"
                      title="Shahin Machinery Store"
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      animate={isFlux ? { y: [0, -5, 0] } : undefined}
                      transition={
                        isFlux
                          ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
                          : undefined
                      }
                      className="touch-target absolute -bottom-1 -right-1 grid h-12 w-12 place-items-center rounded-2xl border bg-card text-primary shadow-lg transition-transform hover:scale-105 hover:bg-primary hover:text-primary-foreground sm:h-14 sm:w-14"
                      style={isFlux ? { transform: "translateZ(28px)" } : undefined}
                    >
                      <Store className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    </motion.a>
                  </motion.div>
                </div>
              </section>

              {/* LEARNING SIMULATION */}
              <section
                id="simulation"
                aria-labelledby="simulation-title"
                className="px-4 pb-8 sm:px-8 sm:pb-10 md:px-12"
              >
                <div className="mx-auto w-full max-w-[880px]">
                  <div className="mb-4 text-center">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                      Continuous Learning
                    </span>
                    <h2
                      id="simulation-title"
                      className="mt-1 font-heading text-[clamp(1.35rem,2.5vw,1.8rem)] tracking-tight"
                    >
                      Study, build, serve
                    </h2>
                    <p className="mx-auto mt-2 max-w-[56ch] text-sm leading-6 text-muted-foreground">
                      CS foundations, full-stack code, everyday tools, and business
                      ideas — all feeding the way the store runs today.
                    </p>
                  </div>
                  <LearningSimulation theme={theme} />
                </div>
              </section>

              <Separator />

              {/* ABOUT */}
              <section
                id="about"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                    01 · Background
                  </span>
                  <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                    About
                  </h2>
                </div>

                <div className="mt-6 grid gap-4 sm:gap-6 md:grid-cols-[1.55fr_0.95fr]">
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="rounded-2xl border bg-muted/25 p-5 shadow-sm sm:p-6"
                    onMouseEnter={() => isFlux && setCursorHover(true)}
                    onMouseLeave={() => isFlux && setCursorHover(false)}
                  >
                    <div className="grid h-11 w-11 place-items-center rounded-xl border bg-card text-primary shadow-xs">
                      <Lightbulb className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-heading text-xl">
                      Technology Mindset, Business Focus
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      I studied Computer Science and now apply that structured,
                      problem-solving mindset to Shahin Machinery and Hardware
                      Store. My daily focus is serving local customers with
                      reliable machinery, cycle parts, and general hardware
                      supplies.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge className="rounded-full">Computer Science</Badge>
                      <Badge variant="secondary" className="rounded-full">
                        Entrepreneur
                      </Badge>
                      <Badge variant="outline" className="rounded-full">
                        Mymensingh
                      </Badge>
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <Card className="flex flex-col items-center justify-center rounded-2xl bg-muted/25 p-4 text-center shadow-sm sm:p-5">
                      <div className="tabular-nums text-2xl font-bold tracking-tight text-primary sm:text-4xl">
                        3+
                      </div>
                      <div className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                        Product Areas
                      </div>
                    </Card>

                    <Card className="flex flex-col items-center justify-center rounded-2xl bg-muted/25 p-4 text-center shadow-sm sm:p-5">
                      <div className="tabular-nums text-2xl font-bold tracking-tight sm:text-4xl">
                        2026
                      </div>
                      <div className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                        Business Focus
                      </div>
                    </Card>

                    <Card className="col-span-2 rounded-2xl bg-muted/25 p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">
                          Shahin Machinery
                        </span>
                        <StoreStatus compact />
                      </div>
                      <p className="mt-2 text-sm font-medium text-foreground">
                        Family business · Machinery, Cycle Parts & Hardware
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>Everyday, 9:30 AM – 11:30 PM</span>
                        <a
                          href="#store"
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          View catalog
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </Card>
                  </div>
                </div>
              </section>

              <Separator />

              {/* GALLERY */}
              <section
                id="gallery"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                    02 · Visual Journal
                  </span>
                  <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                    Life In Frames
                  </h2>
                  <p className="mt-2 max-w-[40ch] text-sm leading-6 text-muted-foreground sm:text-base">
                    Seven frames — presence, focus, and life outside work.
                  </p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                  className="mt-6"
                >
                  <GalleryRing
                    theme={theme}
                    onHover={(h) => {
                      if (isFlux) setCursorHover(h);
                    }}
                  />
                </motion.div>
              </section>

              <Separator />

              {/* JOURNEY */}
              <section
                id="journey"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                    03 · Timeline
                  </span>
                  <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                    My Journey
                  </h2>
                  <p className="mt-2 max-w-[52ch] text-sm leading-6 text-muted-foreground sm:text-base">
                    From classrooms to the shop floor — the path from computer
                    science into running the family business.
                  </p>
                </div>

                <div className="mx-auto mt-6 max-w-[820px]">
                  {journeySteps.map((step, idx) => (
                    <div key={step.title} className="flex gap-3 sm:gap-4 md:gap-6">
                      <div className="flex flex-col items-center">
                        <motion.div
                          whileInView={{ scale: [0.94, 1.04, 1] }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.45, delay: idx * 0.06 }}
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border shadow-sm sm:h-12 sm:w-12 ${
                            step.current
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-card text-primary"
                          }`}
                        >
                          <step.icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        </motion.div>
                        {idx !== journeySteps.length - 1 && (
                          <div
                            aria-hidden="true"
                            className="mt-2 min-h-[40px] w-px flex-1 bg-gradient-to-b from-[var(--accent)]/45 to-[var(--accent)]/12"
                          />
                        )}
                      </div>

                      <motion.div
                        initial={{ y: 10 }}
                        whileInView={{ y: 0 }}
                        viewport={{ once: true, margin: "-30px" }}
                        transition={{ duration: 0.45, delay: idx * 0.06 }}
                        className="mb-4 flex-1 sm:mb-6"
                      >
                        <Card
                          onMouseEnter={() => isFlux && setCursorHover(true)}
                          onMouseLeave={() => isFlux && setCursorHover(false)}
                          className={`rounded-2xl bg-muted/25 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                            step.current
                              ? "border-[var(--accent)]/35 ring-1 ring-[var(--accent)]/15"
                              : ""
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge
                              variant={step.current ? "default" : "secondary"}
                              className="rounded-full font-mono text-[11px]"
                            >
                              {step.year}
                            </Badge>
                            {step.current && (
                              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider uppercase text-primary">
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                                  aria-hidden="true"
                                />
                                Current Chapter
                              </span>
                            )}
                          </div>
                          <h3 className="mt-3 font-heading text-lg leading-tight">
                            {step.title}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {step.desc}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {step.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant={
                                  step.featuredTag === tag
                                    ? "default"
                                    : "secondary"
                                }
                                className="rounded-full font-mono text-[11px]"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </Card>
                      </motion.div>
                    </div>
                  ))}
                </div>
              </section>

              <Separator />

              {/* GITHUB */}
              <section
                id="github"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <GitHubProfile
                  theme={theme}
                  onHover={(h) => {
                    if (isFlux) setCursorHover(h);
                  }}
                />
              </section>

              <Separator />

              {/* EDUCATION */}
              <section
                id="education"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                    05 · Academic
                  </span>
                  <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                    Education
                  </h2>
                  <p className="mt-2 max-w-[52ch] text-sm leading-6 text-muted-foreground sm:text-base">
                    Formal training in science and computer science, from school
                    in Atharabari to university in Netrokona.
                  </p>
                </div>

                <div className="mx-auto mt-6 grid max-w-[900px] gap-4">
                  {educationItems.map((e, idx) => (
                    <motion.div
                      key={e.school}
                      initial={{ y: 8 }}
                      whileInView={{ y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                    >
                      <Card
                        onMouseEnter={() => isFlux && setCursorHover(true)}
                        onMouseLeave={() => isFlux && setCursorHover(false)}
                        className="rounded-2xl bg-muted/25 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-6"
                      >
                        <div className="flex gap-3 sm:gap-4">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border bg-card text-primary sm:h-12 sm:w-12">
                            <GraduationCap
                              className="h-5 w-5 sm:h-6 sm:w-6"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                              <h3 className="font-heading text-base leading-tight sm:text-lg">
                                {e.school}
                              </h3>
                              <span className="tabular-nums shrink-0 font-mono text-xs font-medium text-muted-foreground">
                                {e.years}
                              </span>
                            </div>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              {e.degree}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Badge className="rounded-full font-mono text-[11px]">
                                {e.level}
                              </Badge>
                              {e.grade && (
                                <Badge
                                  variant="secondary"
                                  className="tabular-nums rounded-full font-mono text-[11px]"
                                >
                                  {e.grade}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </section>

              <Separator />

              {/* STORE */}
              <section
                id="store"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                      06 · Business
                    </span>
                    <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                      Our Store
                    </h2>
                    <p className="mt-2 max-w-[52ch] text-sm leading-6 text-muted-foreground sm:text-base">
                      Machinery, cycle parts, and general hardware under one roof
                      in Ishwargonj, Mymensingh.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="rounded-full gap-1.5">
                      <Store className="h-3 w-3" aria-hidden="true" /> Shahin Machinery
                    </Badge>
                    <StoreStatus />
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      className="touch-target inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      Get directions
                    </a>
                  </div>
                </div>

                {/* 3-column bento on desktop */}
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {storeCategories.map((cat, idx) => (
                    <motion.div
                      key={cat.title}
                      initial={{ y: 8 }}
                      whileInView={{ y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: idx * 0.06 }}
                      className="flex"
                    >
                      <Card
                        onMouseEnter={() => isFlux && setCursorHover(true)}
                        onMouseLeave={() => isFlux && setCursorHover(false)}
                        className="flex flex-1 flex-col justify-between rounded-2xl bg-muted/25 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="grid h-11 w-11 place-items-center rounded-xl border bg-card text-primary shadow-xs">
                              <cat.icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <span className="tabular-nums font-mono text-[11px] font-semibold text-muted-foreground">
                              0{idx + 1}
                            </span>
                          </div>
                          <h3 className="mt-4 font-heading text-lg leading-tight">
                            {cat.title}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {cat.desc}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                          {cat.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="rounded-full font-mono text-[11px]"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Google Maps Listing & Directions Banner */}
                <Card
                  onMouseEnter={() => isFlux && setCursorHover(true)}
                  onMouseLeave={() => isFlux && setCursorHover(false)}
                  className="mt-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border bg-muted/50 text-primary">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-primary">
                            Google Maps Listing
                          </span>
                          <span className="hidden h-1 w-1 rounded-full bg-border sm:inline-block" aria-hidden="true" />
                          <span className="font-mono text-[11px] text-muted-foreground">
                            Everyday, 9:30 AM – 11:30 PM
                          </span>
                        </div>
                        <h3 className="mt-1 font-heading text-lg leading-tight">
                          Visit Shahin Machinery & Hardware Store
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          B.O.C More, Ray Bazar, Atharabari, Ishwargonj, Mymensingh
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {isFlux ? (
                        <Magnetic>
                          <a
                            href={MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onMouseEnter={() => setCursorHover(true)}
                            onMouseLeave={() => setCursorHover(false)}
                            className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-lg shadow-violet-600/15 transition-colors hover:bg-primary/90 max-sm:w-full"
                          >
                            <Navigation className="h-4 w-4" aria-hidden="true" />
                            View on Google Maps
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </Magnetic>
                      ) : (
                        <a
                          href={MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 max-sm:w-full"
                        >
                          <Navigation className="h-4 w-4" aria-hidden="true" />
                          View on Google Maps
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        onMouseEnter={() => isFlux && setCursorHover(true)}
                        onMouseLeave={() => isFlux && setCursorHover(false)}
                        className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full border bg-muted/40 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted max-sm:w-full"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            Address Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Copy Address
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="visually-hidden" role="status" aria-live="polite">
                    {copiedAddress ? "Store address copied to clipboard." : ""}
                  </p>
                </Card>
              </section>

              <Separator />

              {/* CONTACT */}
              <section
                id="contact"
                tabIndex={-1}
                className="scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 focus:outline-none"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                    07 · Connect
                  </span>
                  <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
                    Get In Touch
                  </h2>
                  <p className="mt-2 max-w-[52ch] text-sm leading-6 text-muted-foreground sm:text-base">
                    Store address, hours, and email — everything you need to
                    visit or write.
                  </p>
                </div>

                <Card className="mt-6 rounded-2xl border bg-muted/20 p-5 shadow-sm sm:p-6 md:p-8">
                  <div className="text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border bg-card text-primary shadow-xs">
                      <Store className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 font-heading text-xl">
                      Shahin Machinery & Hardware Store
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Visit the store or reach out directly — open everyday
                    </p>
                  </div>

                  <div className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-3">
                    <div className="flex gap-3 rounded-2xl border bg-card p-4 min-w-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border bg-muted/40">
                        <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] font-bold tracking-widest uppercase text-primary">
                          Address
                        </div>
                        <div className="mt-1 text-sm font-medium leading-6">
                          B.O.C More, Ray Bazar
                          <br />
                          Atharabari, Ishwargonj, Mymensingh
                        </div>
                        <a
                          href={MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          Open in Maps
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <div className="flex gap-3 rounded-2xl border bg-card p-4 min-w-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border bg-muted/40">
                        <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] font-bold tracking-widest uppercase text-primary">
                          Email
                        </div>
                        <a
                          href={`mailto:${EMAIL}`}
                          onMouseEnter={() => isFlux && setCursorHover(true)}
                          onMouseLeave={() => isFlux && setCursorHover(false)}
                          className="mt-1 block break-all text-sm font-semibold hover:text-primary transition-colors"
                        >
                          {EMAIL}
                        </a>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Use the button below to copy it.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 rounded-2xl border bg-card p-4 min-w-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border bg-muted/40">
                        <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] font-bold tracking-widest uppercase text-primary">
                          Business Hours
                        </div>
                        <div className="mt-1 text-sm font-medium">
                          Everyday, 9:30 AM – 11:30 PM
                        </div>
                        <div className="mt-2">
                          <StoreStatus />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Polite screen-reader confirmation for clipboard copy */}
                  <p className="visually-hidden" role="status" aria-live="polite">
                    {copiedEmail ? `${EMAIL} copied to clipboard.` : ""}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {isFlux ? (
                      <Magnetic>
                        <a
                          href={`mailto:${EMAIL}`}
                          onMouseEnter={() => setCursorHover(true)}
                          onMouseLeave={() => setCursorHover(false)}
                          className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-lg shadow-violet-600/15 transition-colors hover:bg-primary/90 max-sm:w-full"
                        >
                          <Mail className="h-4 w-4" aria-hidden="true" /> Email Sayid
                        </a>
                      </Magnetic>
                    ) : (
                      <a
                        href={`mailto:${EMAIL}`}
                        className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 max-sm:w-full"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" /> Email Sayid
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      onMouseEnter={() => isFlux && setCursorHover(true)}
                      onMouseLeave={() => isFlux && setCursorHover(false)}
                      className="touch-target inline-flex min-h-10 items-center justify-center gap-2 rounded-full border bg-card px-5 py-2 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-muted max-sm:w-full"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copy Email
                        </>
                      )}
                    </button>
                  </div>
                </Card>
              </section>
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <footer
          className="mt-10 border-t text-white"
          style={{ background: "var(--footer-bg)" }}
        >
          <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12 md:py-16">
            <div className="grid gap-10 md:grid-cols-[1.5fr_0.75fr_1fr]">
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-white/20">
                    <img
                      src="/assets/sayid-new.webp"
                      alt="Sarowar Jahan Sayid"
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="font-heading text-lg tracking-tight">
                    Sarowar Jahan Sayid
                  </span>
                </div>
                <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">
                  Computer Science graduate turned entrepreneur, managing Shahin
                  Machinery and Hardware Store in Mymensingh — trusted supplier
                  for machinery, cycle parts and general hardware.
                </p>
                <div className="mt-6 flex gap-3">
                  <a
                    href="https://facebook.com/sayid2kx"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    onMouseEnter={() => isFlux && setCursorHover(true)}
                    onMouseLeave={() => isFlux && setCursorHover(false)}
                    className="touch-target grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
                  >
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>
                  <a
                    href="https://x.com/sayid2kx"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X (Twitter)"
                    onMouseEnter={() => isFlux && setCursorHover(true)}
                    onMouseLeave={() => isFlux && setCursorHover(false)}
                    className="touch-target grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
                  >
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.153h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                    </svg>
                  </a>
                  <a
                    href="https://github.com/sayid2kx"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    onMouseEnter={() => isFlux && setCursorHover(true)}
                    onMouseLeave={() => isFlux && setCursorHover(false)}
                    className="touch-target grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
                  >
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                  </a>
                  <a
                    href={`mailto:${EMAIL}`}
                    aria-label="Email"
                    onMouseEnter={() => isFlux && setCursorHover(true)}
                    onMouseLeave={() => isFlux && setCursorHover(false)}
                    className="touch-target grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold tracking-widest uppercase text-white/75">
                  Sections
                </h3>
                <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/80 md:grid-cols-1">
                  {navLinks.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        className="inline-block py-1.5 transition-colors hover:text-white"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold tracking-widest uppercase text-white/75">
                  Visit
                </h3>
                <div className="mt-4 space-y-3 text-sm leading-6 text-white/80">
                  <p>
                    B.O.C More, Ray Bazar
                    <br />
                    Atharabari, Ishwargonj
                    <br />
                    Mymensingh, Bangladesh
                  </p>
                  <div className="flex flex-col items-start gap-2">
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-medium text-white hover:text-white/85 transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> View on Google Maps
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <a
                      href={`mailto:${EMAIL}`}
                      className="inline-flex items-center gap-2 font-medium text-white hover:text-white/85 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {EMAIL}
                    </a>
                  </div>
                  <p className="font-mono text-xs tracking-wide text-white/75">
                    Everyday, 9:30 AM – 11:30 PM
                  </p>
                </div>
              </div>
            </div>

            <Separator className="my-10 bg-white/15" />

            <div className="flex flex-col items-center justify-between gap-3 text-center md:flex-row">
              <span className="font-mono text-xs tracking-wide text-white/75">
                © {year} Sarowar Jahan Sayid · Mymensingh, Bangladesh
              </span>
              <a
                href="#top"
                onClick={scrollTop}
                className="touch-target inline-flex min-h-10 items-center gap-1.5 font-mono text-xs tracking-wide text-white/80 transition-colors hover:text-white"
              >
                Back to top
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="font-mono text-xs tracking-wide text-white/70">
                Shahin Machinery & Hardware Store
              </span>
            </div>
          </div>
        </footer>

        {/* Scroll to top */}
        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={scrollTop}
              onMouseEnter={() => isFlux && setCursorHover(true)}
              onMouseLeave={() => isFlux && setCursorHover(false)}
              className="touch-target fixed z-40 grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
              style={{
                bottom: "max(1.25rem, env(safe-area-inset-bottom))",
                right: "max(1.25rem, env(safe-area-inset-right))",
              }}
              aria-label="Back to top"
            >
              <ArrowUp className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

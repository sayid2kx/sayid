"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export type GalleryItem = {
  src: string;
  label: string;
  objectPosition?: string;
};

export const galleryItems: GalleryItem[] = [
  { src: "/assets/sayid1.jpg", label: "Everyday Presence", objectPosition: "50% 22%" },
  { src: "/assets/sayid2.jpg", label: "Focused And Grounded", objectPosition: "50% 18%" },
  { src: "/assets/sayid3.jpg", label: "Simple Moments", objectPosition: "50% 20%" },
  { src: "/assets/sayid4.jpg", label: "Personal Style", objectPosition: "50% 22%" },
  { src: "/assets/sayid5.jpg", label: "Life Outside Work", objectPosition: "50% 22%" },
  { src: "/assets/sayid6.jpg", label: "Local Roots", objectPosition: "50% 50%" },
  { src: "/assets/sayid7.jpg", label: "Work-Life Balance", objectPosition: "50% 50%" },
];

export const galleryCaptions: Record<string, string[]> = {
  garden: [
    "Everyday Presence",
    "Focused And Grounded",
    "Simple Moments",
    "Personal Style",
    "Life Outside Work",
    "Local Roots",
    "Work-Life Balance",
  ],
  flux: [
    "Presence — 01",
    "Focus — 02",
    "Light — 03",
    "Detail — 04",
    "Off Hours — 05",
    "Rooted — 06",
    "Equilibrium — 07",
  ],
  cupertino: [
    "Candid Frame",
    "Studio Focus",
    "Natural Light",
    "Minimal Edit",
    "Off Duty",
    "Field View",
    "Even Balance",
  ],
  paper: [
    "Morning Light",
    "Quiet Hours",
    "Soft Day",
    "Woven Threads",
    "Unhurried Life",
    "Village Hearth",
    "Gentle Equilibrium",
  ],
  studio: [
    "01 — PRESENCE",
    "02 — FOCUS",
    "03 — STILL",
    "04 — FORM",
    "05 — LIFE",
    "06 — TERRAIN",
    "07 — EQUILIBRIUM",
  ],
};

function shortestDeltaAngle(currentAngle: number, targetAngle: number) {
  let diff = ((targetAngle - currentAngle) % 360 + 540) % 360 - 180;
  if (diff < -180) diff += 360;
  return diff;
}

export function GalleryRing({
  theme,
  onHover,
}: {
  theme: string;
  onHover?: (hovering: boolean) => void;
}) {
  const [activeFrame, setActiveFrame] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const autoPausedRef = useRef(false);
  const lightboxSwipeX = useRef<number | null>(null);

  const captions = galleryCaptions[theme] ?? galleryCaptions.garden;
  const total = galleryItems.length;
  const stepDeg = 360 / total;
  const RING_SPEED = 9.5; // degrees/sec

  const ring = useRef({
    angle: 0,
    radius: 220,
    dragging: false,
    captured: false,
    hovering: false,
    moved: false,
    lastX: 0,
    downX: 0,
    resumeAt: 0,
    anim: null as null | { from: number; to: number; start: number },
    raf: 0,
    last: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setAutoPaused(true);
      autoPausedRef.current = true;
    }
    const onChange = (e: MediaQueryListEvent) => {
      setAutoPaused(e.matches);
      autoPausedRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    autoPausedRef.current = autoPaused;
  }, [autoPaused]);

  const layoutRing = useCallback(() => {
    const cell = cellRefs.current[0];
    if (!cell) return;
    const factor = window.innerWidth >= 640 ? 1.32 : 1.18;
    const R = Math.max(145, cell.offsetWidth * factor);
    ring.current.radius = R;
    cellRefs.current.forEach((c, idx) => {
      if (!c) return;
      c.style.transform = `rotateY(${idx * stepDeg}deg) translateZ(${R}px)`;
    });
  }, [stepDeg]);

  const paintRing = useCallback(
    (angle: number) => {
      const ringEl = ringRef.current;
      if (!ringEl) return;
      ringEl.style.transform = `rotateY(${angle}deg)`;
      let front = 0;
      let best = Infinity;
      cellRefs.current.forEach((c, idx) => {
        const rel = (((idx * stepDeg + angle) % 360) + 360) % 360;
        const depth = (Math.cos((rel * Math.PI) / 180) + 1) / 2;
        const d = Math.min(rel, 360 - rel);
        if (d < best) {
          best = d;
          front = idx;
        }
        if (!c) return;
        c.style.opacity = String((0.14 + 0.86 * Math.pow(depth, 1.75)).toFixed(3));
        c.style.filter = `brightness(${(0.56 + 0.44 * depth).toFixed(3)})`;
        c.style.pointerEvents = depth > 0.3 ? "auto" : "none";
      });
      setActiveFrame((prev) => (prev === front ? prev : front));
    },
    [stepDeg]
  );

  useEffect(() => {
    layoutRing();
    paintRing(ring.current.angle);

    let stageVisible = true;
    const st = ring.current;

    const frame = (t: number) => {
      const dt = Math.min((t - st.last) / 1000, 0.1);
      st.last = t;
      if (st.anim) {
        const k = Math.min((t - st.anim.start) / 480, 1);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        st.angle = st.anim.from + (st.anim.to - st.anim.from) * e;
        if (k >= 1) {
          st.anim = null;
          st.resumeAt = t + 2400;
        }
      } else {
        const paused =
          autoPausedRef.current ||
          st.dragging ||
          st.hovering ||
          lightboxIndex !== null ||
          !stageVisible ||
          document.hidden ||
          t < st.resumeAt;
        if (!paused && dt > 0) {
          st.angle = (st.angle - RING_SPEED * dt) % 360;
        }
      }
      paintRing(st.angle);
      st.raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => layoutRing());
    if (stageRef.current) ro.observe(stageRef.current);

    const io = new IntersectionObserver(
      (entries) => {
        stageVisible = entries[0]?.isIntersecting ?? true;
        if (stageVisible) st.last = performance.now();
      },
      { threshold: 0.05 }
    );
    if (stageRef.current) io.observe(stageRef.current);

    const onResize = () => layoutRing();
    window.addEventListener("resize", onResize);

    st.last = performance.now();
    st.raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(st.raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [theme, lightboxIndex, layoutRing, paintRing]);

  const goToFrame = useCallback(
    (idx: number, announce = true) => {
      const normalized = ((idx % total) + total) % total;
      const st = ring.current;
      const targetAngle = -normalized * stepDeg;
      const delta = shortestDeltaAngle(st.angle, targetAngle);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        st.anim = null;
        st.angle = st.angle + delta;
        paintRing(st.angle);
      } else {
        st.anim = {
          from: st.angle,
          to: st.angle + delta,
          start: performance.now(),
        };
      }
      if (announce) {
        const label = captions[normalized] ?? galleryItems[normalized]?.label;
        setAnnouncement(`Frame ${normalized + 1} of ${total}: ${label}`);
      }
    },
    [captions, paintRing, stepDeg, total]
  );

  const stepRing = useCallback(
    (deltaFrames: number) => {
      const nextIdx = (activeFrame + deltaFrames + total) % total;
      goToFrame(nextIdx, true);
    },
    [activeFrame, goToFrame, total]
  );

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightboxIndex((i) => (i === null ? 0 : (i - 1 + total) % total));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightboxIndex((i) => (i === null ? 0 : (i + 1) % total));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, total]);

  const onRingDown = (e: React.PointerEvent) => {
    const st = ring.current;
    st.anim = null;
    st.dragging = true;
    st.captured = false;
    st.moved = false;
    st.lastX = e.clientX;
    st.downX = e.clientX;
    st.resumeAt = Infinity;
  };

  const onRingMove = (e: React.PointerEvent) => {
    const st = ring.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX;
    st.angle = (st.angle + dx * 0.25) % 360;
    if (Math.abs(e.clientX - st.downX) > 8) {
      st.moved = true;
      if (!st.captured) {
        st.captured = true;
        try {
          stageRef.current?.setPointerCapture?.(e.pointerId);
        } catch {}
      }
    }
    paintRing(st.angle);
  };

  const onRingEnd = () => {
    const st = ring.current;
    if (!st.dragging) return;
    st.dragging = false;
    st.captured = false;
    st.resumeAt = performance.now() + 2500;
  };

  const onRingCardClick = (index: number) => (e: React.MouseEvent) => {
    if (ring.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      ring.current.moved = false;
      return;
    }
    setLightboxIndex(index);
  };

  const activeCaption = captions[activeFrame] ?? galleryItems[activeFrame]?.label;
  const lightboxItem =
    lightboxIndex !== null ? galleryItems[lightboxIndex] : null;
  const lightboxCaption =
    lightboxIndex !== null
      ? captions[lightboxIndex] ?? lightboxItem?.label
      : "";

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepRing(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepRing(1);
        }
      }}
    >
      {/* Polite screen reader status only on explicit interaction */}
      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* 3D ring stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Life in frames photo gallery"
        onPointerDown={onRingDown}
        onPointerMove={onRingMove}
        onPointerUp={onRingEnd}
        onPointerCancel={onRingEnd}
        onMouseEnter={() => {
          ring.current.hovering = true;
        }}
        onMouseLeave={() => {
          ring.current.hovering = false;
          ring.current.resumeAt = performance.now() + 1200;
        }}
        className="ring-stage flex h-[320px] cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing sm:h-[420px]"
        style={{ touchAction: "pan-y" }}
      >
        <div ref={ringRef} className="ring relative h-0 w-0">
          {galleryItems.map((item, i) => {
            const caption = captions[i] ?? item.label;
            return (
              <div
                key={item.src}
                ref={(el) => {
                  cellRefs.current[i] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}: ${caption}`}
                className="ring-cell absolute top-0 left-0 aspect-[3/3.8] w-36 select-none [translate:-50%_-50%] sm:w-56"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -5 }}
                  onFocus={() => goToFrame(i, false)}
                  onHoverStart={() => onHover?.(true)}
                  onHoverEnd={() => onHover?.(false)}
                  onClick={onRingCardClick(i)}
                  aria-label={`Open full preview of frame ${i + 1}: ${caption}`}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-xl"
                >
                  <img
                    src={item.src}
                    alt={caption}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    style={{ objectPosition: item.objectPosition ?? "50% 50%" }}
                  />
                  {/* frame number */}
                  <span className="tabular-nums absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-foreground text-background font-mono text-[10px] font-bold shadow-md">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {/* subtle expand indicator */}
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                  {/* caption bar */}
                  <span
                    className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2.5 backdrop-blur-md"
                    style={{
                      background: "var(--gallery-caption-bg)",
                      color: "var(--gallery-caption-fg)",
                      borderTop: "1px solid var(--gallery-caption-border)",
                    }}
                  >
                    <span className="font-mono text-[11px] font-semibold tracking-wider uppercase truncate">
                      {caption}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/95 text-black text-[11px] font-bold opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                    >
                      ↗
                    </span>
                  </span>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unified accessible control bar (mobile + desktop) */}
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border bg-card/90 px-2.5 py-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => stepRing(-1)}
            onMouseEnter={() => onHover?.(true)}
            onMouseLeave={() => onHover?.(false)}
            aria-label="Previous frame"
            className="touch-target grid h-8 w-8 place-items-center rounded-full border bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setAutoPaused((p) => !p)}
            onMouseEnter={() => onHover?.(true)}
            onMouseLeave={() => onHover?.(false)}
            aria-label={
              autoPaused ? "Resume automatic gallery spin" : "Pause automatic gallery spin"
            }
            className="touch-target grid h-8 w-8 place-items-center rounded-full border bg-background text-foreground transition-colors hover:bg-muted"
          >
            {autoPaused ? (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-2.5 px-2 font-mono text-xs">
            <span className="tabular-nums font-semibold text-foreground">
              {String(activeFrame + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <span className="max-w-[20ch] truncate uppercase tracking-wider text-muted-foreground sm:max-w-[30ch]">
              {activeCaption}
            </span>
          </div>

          <button
            type="button"
            onClick={() => stepRing(1)}
            onMouseEnter={() => onHover?.(true)}
            onMouseLeave={() => onHover?.(false)}
            aria-label="Next frame"
            className="touch-target grid h-8 w-8 place-items-center rounded-full border bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Direct slide markers — non-overlapping accessible targets, width + color indicate active */}
        <nav aria-label="Choose gallery frame" className="flex items-center gap-0.5">
          {galleryItems.map((item, i) => {
            const isActive = activeFrame === i;
            const caption = captions[i] ?? item.label;
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => goToFrame(i, true)}
                aria-label={`Frame ${i + 1}: ${caption}`}
                aria-current={isActive ? "true" : undefined}
                className={`group grid min-h-8 place-items-center rounded-full px-1 transition-all duration-300 ${
                  isActive ? "min-w-10" : "min-w-7"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-7 bg-primary"
                      : "w-2.5 bg-foreground/25 group-hover:bg-foreground/50"
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Rich Lightbox Modal with Prev/Next, Keyboard, Swipe & Caption */}
      <Dialog
        open={lightboxIndex !== null}
        onOpenChange={(open) => {
          if (!open) setLightboxIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-none w-auto bg-transparent border-0 shadow-none p-0 flex flex-col items-center justify-center overflow-visible [&>button]:hidden"
        >
          <DialogTitle className="sr-only">
            {lightboxCaption
              ? `Photo preview: ${lightboxCaption}`
              : "Gallery preview"}
          </DialogTitle>

          {lightboxItem && lightboxIndex !== null && (
            <div
              className="relative flex max-h-[92vh] max-w-[94vw] flex-col items-center gap-3 p-2 sm:p-4"
              onPointerDown={(e) => {
                lightboxSwipeX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (lightboxSwipeX.current === null) return;
                const dx = e.clientX - lightboxSwipeX.current;
                lightboxSwipeX.current = null;
                if (Math.abs(dx) > 48) {
                  setLightboxIndex((idx) =>
                    idx === null
                      ? 0
                      : (idx + (dx < 0 ? 1 : -1) + total) % total
                  );
                }
              }}
            >
              {/* Top control strip inside safe bounds */}
              <div className="flex w-full items-center justify-between gap-4 rounded-full border border-white/15 bg-black/75 px-4 py-2 text-white shadow-xl backdrop-blur-md">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="tabular-nums font-mono text-xs font-semibold text-white/80">
                    {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                  <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                  <span className="truncate text-sm font-medium">
                    {lightboxCaption}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="touch-target grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-black"
                  aria-label="Close photo preview"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Image stage with prev/next buttons */}
              <div className="relative flex items-center justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) =>
                      i === null ? 0 : (i - 1 + total) % total
                    )
                  }
                  aria-label="Previous photo"
                  className="touch-target absolute left-2 top-1/2 z-10 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/65 text-white shadow-lg backdrop-blur transition-all hover:bg-white hover:text-black sm:-left-14"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <img
                  src={lightboxItem.src}
                  alt={lightboxCaption}
                  className="h-auto w-auto max-h-[75vh] max-w-[90vw] sm:max-w-[80vw] object-contain rounded-2xl border border-white/15 bg-black/40 shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) => (i === null ? 0 : (i + 1) % total))
                  }
                  aria-label="Next photo"
                  className="touch-target absolute right-2 top-1/2 z-10 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/65 text-white shadow-lg backdrop-blur transition-all hover:bg-white hover:text-black sm:-right-14"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

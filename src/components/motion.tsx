"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

/** Expo-out entrance easing used across the site (mirrors the static port). */
export const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const VIEWPORT = { once: true, margin: "0px 0px -60px 0px" } as const;

/**
 * Scroll-triggered entrance: blur + rise + settle.
 * `backwards`-style (no persistent fill) so hover transforms keep working
 * after the entrance finishes. Blur repaint is disabled on small screens
 * via the [data-motion-blur] override in globals.css.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      data-motion-blur=""
      className={className}
      initial={{ opacity: 0, y, scale: 0.985, filter: "blur(7px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE_EXPO, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Section eyebrow label with a soft slide-in. */
export function Eyebrow({
  children,
  className = "font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.7, ease: EASE_EXPO }}
    >
      {children}
    </motion.span>
  );
}

/** Section subcopy paragraph, delayed behind the heading. */
export function Subcopy({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.p
      data-motion-blur=""
      className={className}
      initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={VIEWPORT}
      transition={{ duration: 0.85, ease: EASE_EXPO, delay: 0.15 }}
    >
      {children}
    </motion.p>
  );
}

/**
 * Word-masked split heading: each word rises from behind an overflow mask
 * with a slight rotate, staggered. Screen readers get the full aria-label.
 */
export function SplitWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");
  // Single trigger on the whole heading (per-word whileInView can miss the
  // first word during fast/programmatic scrolls); words stagger via variants.
  return (
    <motion.span
      aria-label={text}
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.065 } } }}
    >
      {words.map((word, i) => (
        <span key={i}>
          {i > 0 ? " " : ""}
          <span className="split-w" aria-hidden="true">
            <motion.span
              className="split-wi"
              variants={{
                hidden: { y: "115%", rotate: 2.5 },
                show: {
                  y: "0%",
                  rotate: 0,
                  transition: { duration: 0.9, ease: EASE_EXPO },
                },
              }}
            >
              {word}
            </motion.span>
          </span>
        </span>
      ))}
    </motion.span>
  );
}

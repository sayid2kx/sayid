"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";

type ThemeId = "garden" | "cupertino" | "paper" | "studio" | "flux";

const palette: Record<
  ThemeId,
  {
    accent: string;
    steel: string;
    grid: string;
    headStroke: string;
    shoulder: string;
  }
> = {
  garden: {
    accent: "#2d6a4f",
    steel: "#40916c",
    grid: "rgba(45,106,79,0.10)",
    headStroke: "#2d6a4f",
    shoulder: "rgba(31,59,47,0.52)",
  },
  cupertino: {
    accent: "#0066cc",
    steel: "#424245",
    grid: "rgba(0,102,204,0.08)",
    headStroke: "#0066cc",
    shoulder: "rgba(29,29,31,0.44)",
  },
  paper: {
    accent: "#b2492a",
    steel: "#595146",
    grid: "rgba(178,73,42,0.08)",
    headStroke: "#b2492a",
    shoulder: "rgba(26,26,26,0.46)",
  },
  studio: {
    accent: "#000000",
    steel: "#52525b",
    grid: "rgba(0,0,0,0.07)",
    headStroke: "#000000",
    shoulder: "rgba(0,0,0,0.42)",
  },
  flux: {
    accent: "#6d28d9",
    steel: "#0e7490",
    grid: "rgba(109,40,217,0.09)",
    headStroke: "#6d28d9",
    shoulder: "rgba(91,33,182,0.42)",
  },
};

type SourceKind = "book" | "code" | "tools" | "idea";

const SOURCE_DETAILS: Record<SourceKind, { title: string; subtitle: string }> = {
  book: { title: "Study", subtitle: "CS Foundations" },
  code: { title: "Code", subtitle: "Full-Stack Web" },
  tools: { title: "Tools", subtitle: "Machinery & Hardware" },
  idea: { title: "Ideas", subtitle: "Business Operations" },
};

export function LearningSimulation({ theme }: { theme: string }) {
  const t = (
    ["garden", "flux", "cupertino", "paper", "studio"].includes(theme)
      ? theme
      : "garden"
  ) as ThemeId;
  const cfg = palette[t];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cfgRef = useRef(cfg);

  const [paused, setPaused] = useState(false);
  // Preview = transient hover/focus; pinned = toggled by click/tap and persists.
  // The canvas highlights (preview ?? pinned) so touch/keyboard users keep feedback.
  const [previewKind, setPreviewKind] = useState<SourceKind | null>(null);
  const [pinnedKind, setPinnedKind] = useState<SourceKind | null>(null);
  const pausedRef = useRef(false);
  const previewRef = useRef<SourceKind | null>(null);
  const pinnedRef = useRef<SourceKind | null>(null);
  const activeRef = useRef<SourceKind | null>(null);
  const triggerPulseRef = useRef<((kind?: SourceKind) => void) | null>(null);
  const repaintRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    cfgRef.current = cfg;
  }, [cfg]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setPaused(true);
      pausedRef.current = true;
    }
    const onChange = (e: MediaQueryListEvent) => {
      setPaused(e.matches);
      pausedRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Keep canvas refs in sync when focus comes from the legend chips
  useEffect(() => {
    previewRef.current = previewKind;
    pinnedRef.current = pinnedKind;
    activeRef.current = previewKind ?? pinnedKind;
  }, [previewKind, pinnedKind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let running = false;
    let clock = 0;
    let last = performance.now();
    let visible = true;
    let contentSkipped = false;

    type Source = {
      x: number;
      y: number;
      kind: SourceKind;
      color: string;
      target: { x: number; y: number };
      mid: { x: number; y: number };
      rot: number;
      plateR: number;
      particles: { t: number; speed: number; offset: number }[];
      label: string;
    };

    let head: { cx: number; cy: number; r: number } | null = null;
    let sources: Source[] = [];
    let impacts: { x: number; y: number; age: number; life: number; color: string }[] = [];
    let trails: { x: number; y: number; a: number }[] = [];

    function buildLayout() {
      if (!wrap || !canvas || !ctx) return;
      const rect = wrap.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      if (W < 10 || H < 10) return;

      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isNarrow = W < 420;
      const isTiny = W < 360;
      const cx = W * 0.5;
      const cy = isNarrow ? H * 0.48 : H * 0.46;
      const r = Math.min(W, H) * (isTiny ? 0.11 : isNarrow ? 0.12 : 0.125);
      if (r < 16) return;
      head = { cx, cy, r };

      const insetX = isTiny ? 0.2 : isNarrow ? 0.18 : 0.16;
      const insetTop = isNarrow ? 0.24 : 0.22;
      const insetBottom = isNarrow ? 0.76 : 0.74;
      const plateR = Math.min(W, H) * (isNarrow ? 0.058 : 0.052);

      const raw: {
        x: number;
        y: number;
        kind: Source["kind"];
        label: string;
        color: string;
      }[] = [
        { x: insetX, y: insetTop, kind: "book", label: "Study", color: cfgRef.current.accent },
        { x: 1 - insetX, y: insetTop - 0.02, kind: "code", label: "Code", color: cfgRef.current.steel },
        { x: insetX, y: insetBottom, kind: "tools", label: "Tools", color: cfgRef.current.steel },
        { x: 1 - insetX, y: insetBottom, kind: "idea", label: "Ideas", color: cfgRef.current.accent },
      ];

      sources = raw.map((s, i) => {
        const sx = s.x * W;
        const sy = s.y * H;
        const dx = cx - sx;
        const dy = cy - sy;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const target = { x: cx - ux * r * 0.98, y: cy - uy * r * 0.98 };
        const perp = { x: -uy, y: ux };
        const bow = (i % 2 === 0 ? 1 : -1) * dist * 0.22;
        const mid = {
          x: (sx + target.x) / 2 + perp.x * bow,
          y: (sy + target.y) / 2 + perp.y * bow,
        };
        const count = i % 2 === 0 ? 3 : 2;
        const baseSpeed = 0.18 + i * 0.02;
        return {
          x: sx,
          y: sy,
          kind: s.kind,
          color: s.color,
          target,
          mid,
          rot: 0,
          plateR,
          label: s.label,
          particles: Array.from({ length: count }, (_, k) => ({
            t: (k / count + i * 0.17) % 1,
            speed: baseSpeed + k * 0.02,
            offset: k * 0.33,
          })),
        };
      });
    }

    function quadPoint(
      p0: { x: number; y: number },
      c: { x: number; y: number },
      p1: { x: number; y: number },
      tVal: number
    ) {
      const it = 1 - tVal;
      return {
        x: it * it * p0.x + 2 * it * tVal * c.x + tVal * tVal * p1.x,
        y: it * it * p0.y + 2 * it * tVal * c.y + tVal * tVal * p1.y,
      };
    }

    function quadTangent(
      p0: { x: number; y: number },
      c: { x: number; y: number },
      p1: { x: number; y: number },
      tVal: number
    ) {
      return {
        x: 2 * (1 - tVal) * (c.x - p0.x) + 2 * tVal * (p1.x - c.x),
        y: 2 * (1 - tVal) * (c.y - p0.y) + 2 * tVal * (p1.y - c.y),
      };
    }

    function drawGrid() {
      if (!ctx) return;
      const step = 22;
      ctx.save();
      ctx.fillStyle = cfgRef.current.grid;
      for (let y = 14; y < H; y += step) {
        for (let x = 14; x < W; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawShoulders() {
      if (!head || !ctx) return;
      const { cx, cy, r } = head;
      const shTop = cy + r * 0.72;
      const shL = cx - r * 1.42;
      const shR = cx + r * 1.42;
      const bottom = H * 0.99;

      ctx.save();
      ctx.strokeStyle = cfgRef.current.shoulder;
      ctx.lineWidth = 1.45;
      ctx.globalAlpha = 0.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(12, bottom);
      ctx.quadraticCurveTo(18, shTop + 8, shL, shTop);
      ctx.quadraticCurveTo(cx - r * 0.3, shTop - 2, cx - r * 0.92, cy + r * 0.55);
      ctx.moveTo(W - 12, bottom);
      ctx.quadraticCurveTo(W - 18, shTop + 8, shR, shTop);
      ctx.quadraticCurveTo(cx + r * 0.3, shTop - 2, cx + r * 0.92, cy + r * 0.55);
      ctx.stroke();

      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.42, cy + r * 0.58);
      ctx.quadraticCurveTo(cx, cy + r * 0.78, cx + r * 0.42, cy + r * 0.58);
      ctx.stroke();
      ctx.restore();
    }

    function drawHead(time: number) {
      if (!head || !ctx) return;
      const { cx, cy, r } = head;
      const p = cfgRef.current;

      const pulse = 0.45 + 0.18 * Math.sin(time * 1.1);
      const glow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 2.1);
      glow.addColorStop(0, p.accent + "26");
      glow.addColorStop(1, "transparent");
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const fill = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.35, r * 0.2, cx, cy, r);
      fill.addColorStop(0, "rgba(255,255,255,0.68)");
      fill.addColorStop(0.55, "rgba(255,255,255,0.08)");
      fill.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save();
      ctx.globalAlpha = t === "flux" || t === "garden" ? 0.42 : 0.26;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = p.headStroke;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.94;
      const breath = pausedRef.current ? 1 : 1 + 0.012 * Math.sin(time * 1.4);
      ctx.beginPath();
      ctx.arc(cx, cy, r * breath, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.6 + 0.25 * Math.sin(time * 2.2);
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.72, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Label the hub so the diagram reads without the surrounding copy
      const labelSize = Math.max(9, Math.min(11, Math.round(Math.min(W, H) * 0.026)));
      ctx.save();
      ctx.font = `600 ${labelSize}px var(--font-jetbrains), monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = p.headStroke;
      ctx.globalAlpha = pausedRef.current ? 0.6 : 0.75;
      ctx.fillText("DAILY PRACTICE", cx, cy + r + 10);
      ctx.restore();
    }

    function drawSourceIcon(s: Source, isFocused: boolean, isDimmed: boolean) {
      if (!ctx) return;
      const { x, y, kind, color, plateR } = s;
      const isNarrow = W < 420;
      const sz = Math.min(W, H) * (isNarrow ? 0.038 : 0.033);
      const scale = isFocused ? 1.12 : 1;
      const alpha = isDimmed ? 0.5 : 1;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.translate(-x, -y);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = t === "studio" ? "#ffffff" : "rgba(255,255,255,0.94)";
      ctx.strokeStyle = isFocused ? color + "AA" : color + "55";
      ctx.lineWidth = isFocused ? 1.8 : 1.2;
      ctx.shadowColor = isFocused ? color + "28" : "rgba(0,0,0,0.08)";
      ctx.shadowBlur = isFocused ? 14 : 8;
      ctx.shadowOffsetY = 2;

      ctx.beginPath();
      const pr = 11;
      const left = x - plateR;
      const top = y - plateR;
      const w = plateR * 2;
      const h = plateR * 2;
      const ctxAny = ctx as unknown as {
        roundRect?: (x: number, y: number, w: number, h: number, r: number) => void;
      };
      if (ctxAny.roundRect) {
        ctxAny.roundRect(left, top, w, h, pr);
      } else {
        ctx.moveTo(left + pr, top);
        ctx.arcTo(left + w, top, left + w, top + h, pr);
        ctx.arcTo(left + w, top + h, left, top + h, pr);
        ctx.arcTo(left, top + h, left, top, pr);
        ctx.arcTo(left, top, left + w, top, pr);
      }
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = alpha * 0.96;

      if (kind === "book") {
        ctx.beginPath();
        ctx.moveTo(x, y - sz * 0.6);
        ctx.bezierCurveTo(
          x - sz * 1.45,
          y - sz * 0.95,
          x - sz * 1.45,
          y + sz * 0.65,
          x - sz * 0.05,
          y + sz * 0.45
        );
        ctx.moveTo(x, y - sz * 0.6);
        ctx.bezierCurveTo(
          x + sz * 1.45,
          y - sz * 0.95,
          x + sz * 1.45,
          y + sz * 0.65,
          x + sz * 0.05,
          y + sz * 0.45
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - sz * 0.6);
        ctx.lineTo(x, y + sz * 0.58);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.55;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(x - sz * 0.95, y - sz * 0.15);
        ctx.lineTo(x - sz * 0.22, y - sz * 0.05);
        ctx.moveTo(x + sz * 0.22, y - sz * 0.05);
        ctx.lineTo(x + sz * 0.95, y - sz * 0.15);
        ctx.stroke();
      } else if (kind === "code") {
        ctx.font = `600 ${Math.round(sz * 1.45)}px var(--font-jetbrains), monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("</>", x, y + 1);
      } else if (kind === "tools") {
        if (!pausedRef.current) s.rot += 0.007;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(s.rot * 0.6);
        ctx.beginPath();
        ctx.arc(0, -sz * 0.35, sz * 0.32, -0.9, Math.PI * 2 - 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sz * 0.08, -sz * 0.05);
        ctx.lineTo(sz * 0.06, sz * 0.78);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-sz * 0.12, -sz * 0.58);
        ctx.lineTo(sz * 0.12, -sz * 0.58);
        ctx.stroke();
        ctx.restore();
      } else if (kind === "idea") {
        ctx.beginPath();
        ctx.arc(x, y - sz * 0.18, sz * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - sz * 0.34, y + sz * 0.55);
        ctx.lineTo(x + sz * 0.34, y + sz * 0.55);
        ctx.moveTo(x - sz * 0.26, y + sz * 0.74);
        ctx.lineTo(x + sz * 0.26, y + sz * 0.74);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.75;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(x - sz * 0.18, y - sz * 0.42);
        ctx.lineTo(x - sz * 0.18, y + sz * 0.06);
        ctx.moveTo(x + sz * 0.18, y - sz * 0.42);
        ctx.lineTo(x + sz * 0.18, y + sz * 0.06);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.45;
        ctx.beginPath();
        ctx.moveTo(x, y - sz * 1.05);
        ctx.lineTo(x, y - sz * 0.88);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }

    // Always-visible node label next to its plate (outward on wide layouts, below on narrow)
    function drawSourceLabel(s: Source, isFocused: boolean, isDimmed: boolean) {
      if (!ctx || !head) return;
      const { x, y, plateR } = s;
      const isNarrow = W < 420;
      const size = Math.max(10, Math.min(13, Math.round(Math.min(W, H) * 0.032)));
      ctx.save();
      ctx.font = `${isFocused ? 700 : 600} ${size}px var(--font-inter), system-ui, sans-serif`;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = isFocused ? 1 : isDimmed ? 0.45 : 0.82;
      ctx.textBaseline = "middle";
      const label = SOURCE_DETAILS[s.kind].title;
      if (isNarrow) {
        ctx.textAlign = "center";
        ctx.fillText(label, x, y + plateR + size * 0.9);
      } else if (x < head.cx) {
        ctx.textAlign = "right";
        ctx.fillText(label, x - plateR - 10, y);
      } else {
        ctx.textAlign = "left";
        ctx.fillText(label, x + plateR + 10, y);
      }
      ctx.restore();
    }

    function drawParticle(
      pos: { x: number; y: number },
      dir: { x: number; y: number },
      color: string,
      alpha: number
    ) {
      if (!ctx) return;
      const len = Math.hypot(dir.x, dir.y) || 1;
      const nx = dir.x / len;
      const ny = dir.y / len;

      ctx.save();
      ctx.globalAlpha = alpha * 0.26;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pos.x - nx * 9, pos.y - ny * 9);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.restore();

      const grad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 7);
      grad.addColorStop(0, color);
      grad.addColorStop(0.5, color + "AA");
      grad.addColorStop(1, "transparent");
      ctx.save();
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawImpacts(dt: number) {
      if (!ctx) return;
      impacts = impacts.filter((im) => im.age < im.life);
      for (const im of impacts) {
        im.age += dt;
        const p = im.age / im.life;
        const ease = 1 - Math.pow(1 - p, 2);
        ctx.save();
        ctx.strokeStyle = im.color;
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.lineWidth = 1.3 + (1 - p) * 0.6;
        ctx.beginPath();
        ctx.arc(im.x, im.y, 2 + ease * 14, 0, Math.PI * 2);
        ctx.stroke();
        if (p < 0.45) {
          ctx.globalAlpha = (1 - p / 0.45) * 0.55;
          ctx.fillStyle = im.color;
          ctx.beginPath();
          ctx.arc(im.x, im.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function renderScene(dt: number) {
      if (!ctx || !head) return;

      ctx.clearRect(0, 0, W, H);
      drawGrid();

      const activeKind = activeRef.current;
      for (const s of sources) {
        const isFocused = activeKind === s.kind;
        const isDimmed = activeKind !== null && !isFocused;
        const wob = Math.sin(clock * 0.9 + s.x * 0.01) * 3;
        const mx = s.mid.x + wob;
        const my = s.mid.y - wob * 0.5;

        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = isFocused
          ? 0.5
          : isDimmed
            ? 0.07
            : t === "flux"
              ? 0.26
              : 0.22;
        ctx.lineWidth = isFocused ? 1.6 : 1;
        ctx.setLineDash([3, 5]);
        ctx.lineDashOffset = -clock * 22;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo(mx, my, s.target.x, s.target.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = isFocused ? 0.2 : isDimmed ? 0.04 : 0.1;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo(mx, my, s.target.x, s.target.y);
        ctx.stroke();
        ctx.restore();

        for (const p of s.particles) {
          if (!pausedRef.current && dt > 0) {
            const boost = isFocused ? 1.35 : 1;
            p.t += p.speed * dt * 0.42 * boost;
            if (p.t >= 1) {
              p.t -= 1;
              impacts.push({ x: s.target.x, y: s.target.y, age: 0, life: 0.52, color: s.color });
              trails.push({ x: s.target.x, y: s.target.y, a: 1 });
            }
          }
          const pm = { x: mx, y: my };
          const pos = quadPoint({ x: s.x, y: s.y }, pm, s.target, p.t);
          const tan = quadTangent({ x: s.x, y: s.y }, pm, s.target, p.t);
          const a = p.t < 0.08 ? p.t / 0.08 : p.t > 0.88 ? (1 - p.t) / 0.12 : 1;
          drawParticle(
            pos,
            tan,
            s.color,
            Math.max(0, Math.min(1, a)) * (isDimmed ? 0.35 : 1)
          );
        }
      }

      drawShoulders();
      drawHead(clock);

      for (const s of sources) {
        const isFocused = activeKind === s.kind;
        const isDimmed = activeKind !== null && !isFocused;
        drawSourceIcon(s, isFocused, isDimmed);
        drawSourceLabel(s, isFocused, isDimmed);
      }

      if (!pausedRef.current) {
        drawImpacts(dt);
      }

      if (trails.length && !pausedRef.current) {
        trails = trails.filter((tr) => tr.a > 0.02);
        for (const tr of trails) {
          tr.a *= 0.92;
          ctx.save();
          ctx.globalAlpha = tr.a * 0.35;
          ctx.fillStyle = cfgRef.current.accent;
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function frame(now: number) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!pausedRef.current) {
        clock += dt;
      }
      renderScene(dt);
      if (shouldAnimate()) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function shouldAnimate() {
      return visible && !contentSkipped && !document.hidden && !pausedRef.current;
    }

    function syncLoop() {
      if (shouldAnimate()) {
        if (!running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      } else {
        running = false;
        cancelAnimationFrame(raf);
        renderScene(0);
      }
    }

    repaintRef.current = () => renderScene(0);

    triggerPulseRef.current = (kind) => {
      const targetSource = kind ? sources.find((s) => s.kind === kind) : undefined;
      if (targetSource) {
        impacts.push({
          x: targetSource.target.x,
          y: targetSource.target.y,
          age: 0,
          life: 0.6,
          color: targetSource.color,
        });
      } else if (head) {
        impacts.push({
          x: head.cx,
          y: head.cy,
          age: 0,
          life: 0.65,
          color: cfgRef.current.accent,
        });
      }
      renderScene(0);
    };

    const pickKind = (clientX: number, clientY: number): SourceKind | null => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      for (const s of sources) {
        const hitR = Math.max(s.plateR * 1.6, 30);
        if (Math.hypot(px - s.x, py - s.y) <= hitR) return s.kind;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const match = pickKind(e.clientX, e.clientY);
      if (previewRef.current !== match) {
        previewRef.current = match;
        activeRef.current = match ?? pinnedRef.current;
        setPreviewKind(match);
        if (!shouldAnimate()) renderScene(0);
      }
    };

    const onPointerLeave = () => {
      if (previewRef.current !== null) {
        previewRef.current = null;
        activeRef.current = pinnedRef.current;
        setPreviewKind(null);
        if (!shouldAnimate()) renderScene(0);
      }
    };

    // Tap/click pins (or unpins) the node so the highlight persists after the pointer leaves
    const onPointerDown = (e: PointerEvent) => {
      const match = pickKind(e.clientX, e.clientY);
      if (!match) return;
      const next = pinnedRef.current === match ? null : match;
      pinnedRef.current = next;
      activeRef.current = previewRef.current ?? next;
      setPinnedKind(next);
      if (next) triggerPulseRef.current?.(next);
      else renderScene(0);
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);

    const ro = new ResizeObserver(() => {
      buildLayout();
      renderScene(0);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const onContentVis = (e: Event) => {
      const ev = e as Event & { skipped?: boolean };
      contentSkipped = Boolean(ev.skipped);
      syncLoop();
    };
    wrap.addEventListener("contentvisibilityautostatechange", onContentVis);

    const onVisibilityChange = () => syncLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onResize = () => {
      buildLayout();
      renderScene(0);
    };
    window.addEventListener("resize", onResize);

    buildLayout();
    renderScene(0);
    syncLoop();

    return () => {
      running = false;
      repaintRef.current = null;
      triggerPulseRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("contentvisibilityautostatechange", onContentVis);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, [t, paused]);

  const activeKind = previewKind ?? pinnedKind;

  return (
    <div className="mx-auto w-full">
      <div
        ref={wrapRef}
        className="relative mx-auto w-full overflow-hidden rounded-[18px] border bg-card shadow-sm sm:rounded-[22px] aspect-[0.95/1] sm:aspect-[1.52/1]"
        style={{
          minHeight: 220,
          maxHeight: 420,
          boxShadow: "var(--shadow-soft)",
          borderColor: "var(--border)",
        }}
      >
        <p className="visually-hidden">
          Interactive diagram illustrating continuous learning from Study, Code, Tools, and Ideas into daily practice.
        </p>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full [touch-action:pan-y] ${activeKind ? "cursor-pointer" : "cursor-default"}`}
          style={{ display: "block" }}
        />

        {/* Stop/Play toggle for the continuous animation (inside the box, top-right) */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play simulation animation" : "Stop simulation animation"}
          className="touch-target absolute top-3 right-3 z-10 inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted"
        >
          {paused ? (
            <>
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
              Play
            </>
          ) : (
            <>
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              Stop
            </>
          )}
        </button>
      </div>
    </div>
  );
}

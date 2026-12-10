"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";

export const themes = [
  {
    id: "garden",
    label: "Garden",
    tagline: "Botanical serif",
    dot: "bg-[#2d6a4f]",
    hex: "2d6a4f",
  },
  {
    id: "flux",
    label: "Flux",
    tagline: "Interactive violet",
    dot: "bg-[#6d28d9]",
    hex: "7c3aed",
  },
  {
    id: "cupertino",
    label: "Apple",
    tagline: "Crisp neutral",
    dot: "bg-[#0066cc]",
    hex: "0071e3",
  },
  {
    id: "paper",
    label: "Paper",
    tagline: "Warm editorial",
    dot: "bg-[#b2492a]",
    hex: "b2492a",
  },
  {
    id: "studio",
    label: "Studio",
    tagline: "Swiss minimal",
    dot: "bg-[#111113]",
    hex: "1d1d1f",
  },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

export function ThemeSwitcher({
  theme,
  onSelect,
  onHover,
}: {
  theme: string;
  onSelect: (id: ThemeId) => void;
  onHover?: (hovering: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const active = themes.find((t) => t.id === theme) ?? themes[0];

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleMenuKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[(idx + 1) % themes.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      itemRefs.current[(idx - 1 + themes.length) % themes.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      itemRefs.current[themes.length - 1]?.focus();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => onHover?.(true)}
        onMouseLeave={() => onHover?.(false)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Change theme (current: ${active.label})`}
        className="touch-target inline-flex min-h-10 items-center gap-2 rounded-full border bg-card/90 px-3.5 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted"
      >
        <Palette className="h-3.5 w-3.5 text-muted-foreground sm:hidden" aria-hidden="true" />
        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${active.dot}`} aria-hidden="true" />
        <span className="hidden sm:inline">{active.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Theme selection"
          className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-xl ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95 duration-150 z-50"
        >
          <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
            Theme
          </div>
          <div className="flex flex-col gap-0.5">
            {themes.map((t, idx) => {
              const selected = theme === t.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelect(t.id);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                  onMouseEnter={() => onHover?.(true)}
                  onMouseLeave={() => onHover?.(false)}
                  className={`flex w-full min-h-11 items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-3 w-3 rounded-full shrink-0 ring-1 ${
                        selected ? "ring-white/60" : "ring-black/10"
                      } ${t.dot}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold leading-tight">
                        {t.label}
                      </span>
                      <span
                        className={`block text-[11px] leading-tight ${
                          selected
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {t.tagline}
                      </span>
                    </span>
                  </span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

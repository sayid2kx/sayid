"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Link2,
  Building2,
  Users,
  UserPlus,
  BookMarked,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  Activity,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const USERNAME = "sayid2kx";
const API_URL = `https://api.github.com/users/${USERNAME}`;
const PROFILE_URL = `https://github.com/${USERNAME}`;
const CACHE_KEY = "github-profile-cache-v1";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const THEME_CHART_HEX: Record<string, string> = {
  garden: "2d6a4f",
  flux: "7c3aed",
  cupertino: "0066cc",
  paper: "b2492a",
  studio: "1d1d1f",
};

type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
};

// Snapshot fallback so the section remains informative if offline or rate-limited.
const FALLBACK_USER: GitHubUser = {
  login: "sayid2kx",
  name: "Sarowar Jahan Sayid",
  avatar_url: "https://avatars.githubusercontent.com/u/95705800?v=4",
  bio: "CS Graduate → Hardware Business Owner",
  location: "Bangladesh",
  company: "Self Employed",
  blog: "https://sayid2kx.github.io/",
  html_url: PROFILE_URL,
  public_repos: 9,
  followers: 13,
  following: 72,
  created_at: "2021-12-07T16:28:17Z",
  updated_at: "2026-08-28T03:04:07Z",
};

function GitHubMark({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function GitHubProfile({
  theme = "garden",
  onHover,
}: {
  theme?: string;
  onHover?: (hovering: boolean) => void;
}) {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [chartError, setChartError] = useState(false);

  const chartHex = THEME_CHART_HEX[theme] ?? THEME_CHART_HEX.garden;

  useEffect(() => {
    setChartError(false);
  }, [chartHex]);

  useEffect(() => {
    const ctrl = new AbortController();
    const forceRefresh = retryKey > 0;

    if (!forceRefresh) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { ts: number; data: GitHubUser };
          if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data?.login) {
            setUser(parsed.data);
            setLive(true);
            setError(false);
            setLoading(false);
            return () => ctrl.abort();
          }
        }
      } catch {}
    }

    setLoading(true);
    setError(false);

    fetch(API_URL, {
      signal: ctrl.signal,
      cache: forceRefresh ? "no-store" : "default",
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API: ${res.status}`);
        return res.json();
      })
      .then((data: GitHubUser) => {
        setUser(data);
        setLive(true);
        setLoading(false);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), data })
          );
        } catch {}
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setUser(FALLBACK_USER);
        setLive(false);
        setError(true);
        setLoading(false);
      });

    return () => ctrl.abort();
  }, [retryKey]);

  const display = user ?? FALLBACK_USER;
  const memberSince = formatDate(display.created_at);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
            04 · Open Source
          </span>
          <h2 className="mt-1 font-heading text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight">
            On GitHub
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full gap-1.5">
            <GitHubMark className="h-3 w-3" /> @{USERNAME}
          </Badge>
          <Badge
            variant={live && !loading ? "secondary" : "outline"}
            className="rounded-full gap-1.5 font-mono text-[11px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                loading
                  ? "animate-pulse bg-muted-foreground"
                  : live
                    ? "bg-emerald-600"
                    : "bg-amber-600"
              }`}
              aria-hidden="true"
            />
            {loading ? "Syncing…" : live ? "Live" : "Snapshot"}
          </Badge>
        </div>
      </div>

      <div className="mt-6">
        {loading && !user ? (
          <div
            aria-label="Loading GitHub profile"
            aria-busy="true"
            className="space-y-4"
          >
            <div className="grid gap-4 lg:grid-cols-[1.05fr_1.45fr]">
              <div className="flex items-center gap-4 rounded-2xl border bg-muted/25 p-5">
                <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-muted sm:h-20 sm:w-20" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-full animate-pulse rounded bg-muted" />
                  <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="grid min-h-[116px] animate-pulse place-items-center rounded-2xl border bg-muted/25 p-5"
                  >
                    <div className="h-6 w-10 rounded bg-muted" />
                    <div className="mt-2 h-3 w-14 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
            <div className="h-[190px] animate-pulse rounded-2xl border bg-muted/25 p-5" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[1.05fr_1.45fr]">
              {/* Profile card */}
              <div
                onMouseEnter={() => onHover?.(true)}
                onMouseLeave={() => onHover?.(false)}
                className="flex flex-col items-start gap-4 rounded-2xl border bg-muted/25 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center"
              >
                <img
                  src={display.avatar_url}
                  alt={`${display.name ?? display.login} GitHub avatar`}
                  width={80}
                  height={80}
                  decoding="async"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith("/assets/sayid-new.webp")) {
                      img.src = "/assets/sayid-new.webp";
                    }
                  }}
                  className="h-16 w-16 shrink-0 rounded-full border bg-card object-cover shadow-sm sm:h-20 sm:w-20"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-lg leading-tight text-foreground">
                    {display.name ?? display.login}
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    @{display.login}
                  </p>
                  {display.bio && (
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {display.bio}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {display.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {display.location}
                      </span>
                    )}
                    {display.company && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {display.company}
                      </span>
                    )}
                  </div>
                  <a
                    href={display.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => onHover?.(true)}
                    onMouseLeave={() => onHover?.(false)}
                    className="touch-target mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <GitHubMark className="h-3.5 w-3.5" /> View Profile
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Stats + Meta */}
              <div className="flex flex-col justify-between gap-3">
                <div className="grid grid-cols-3 gap-3 flex-1">
                  <div className="flex flex-col items-center justify-center rounded-2xl border bg-muted/25 p-4 text-center shadow-sm sm:p-5">
                    <BookMarked className="h-4 w-4 text-primary" aria-hidden="true" />
                    <div className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                      {display.public_repos}
                    </div>
                    <div className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Repos
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-2xl border bg-muted/25 p-4 text-center shadow-sm sm:p-5">
                    <Users className="h-4 w-4 text-primary" aria-hidden="true" />
                    <div className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                      {display.followers}
                    </div>
                    <div className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Followers
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-2xl border bg-muted/25 p-4 text-center shadow-sm sm:p-5">
                    <UserPlus className="h-4 w-4 text-primary" aria-hidden="true" />
                    <div className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                      {display.following}
                    </div>
                    <div className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Following
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Since {memberSince}
                    </span>
                    {display.blog && (
                      <a
                        href={
                          display.blog.startsWith("http")
                            ? display.blog
                            : `https://${display.blog}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-foreground/85 hover:text-primary transition-colors"
                      >
                        <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="max-w-[200px] truncate">
                          {display.blog.replace(/^https?:\/\//, "")}
                        </span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {error ? (
                      <button
                        type="button"
                        onClick={() => setRetryKey((k) => k + 1)}
                        className="touch-target inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 font-medium text-primary hover:bg-muted transition-colors"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                          aria-hidden="true"
                        />
                        Retry live
                      </button>
                    ) : (
                      <span>Updated {formatDate(display.updated_at)}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Theme-matched contribution graph */}
            <div
              onMouseEnter={() => onHover?.(true)}
              onMouseLeave={() => onHover?.(false)}
              className="rounded-2xl border bg-muted/25 p-4 shadow-sm transition-all hover:shadow-md sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="grid h-8 w-8 place-items-center rounded-lg border bg-card text-primary">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-base">Contributions</h3>
                  <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                    last 12 months
                  </Badge>
                </div>
                <a
                  href={PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  @{USERNAME} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              {!chartError ? (
                <div className="relative mt-3">
                  <div
                    role="region"
                    tabIndex={0}
                    aria-label="GitHub daily contribution activity chart — scroll horizontally on small screens"
                    className="overflow-x-auto rounded-xl border bg-card p-3"
                  >
                    <img
                      src={`https://ghchart.rshah.org/${chartHex}/${USERNAME}`}
                      alt={`GitHub contribution graph for ${USERNAME} over the last 12 months`}
                      width={663}
                      height={104}
                      decoding="async"
                      onError={() => setChartError(true)}
                      className="h-auto w-full min-w-[640px] object-contain"
                    />
                  </div>
                  {/* Scroll affordance: fade at the right edge on small screens only */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-xl bg-gradient-to-l from-card to-transparent sm:hidden"
                  />
                </div>
              ) : (
                <div className="mt-3 flex flex-col items-center justify-between gap-3 rounded-xl border bg-card p-4 text-center sm:flex-row sm:text-left">
                  <p className="text-xs text-muted-foreground">
                    Live contribution chart is temporarily unavailable offline or behind strict network filters.
                  </p>
                  <a
                    href={PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    Open GitHub Profile
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              )}

              <p className="mt-2.5 text-xs text-muted-foreground">
                Daily public contributions. View repositories and full commit history on GitHub.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

type StoreOpenState = {
  isOpen: boolean;
  label: string;
  detail: string;
};

function computeStoreStatus(): StoreOpenState {
  // Store hours: Everyday, 9:30 AM - 11:30 PM (Asia/Dhaka, UTC+6)
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      hour12: false,
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(new Date());

    const hourPart = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const minPart = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    const totalMinutes = (hourPart === 24 ? 0 : hourPart) * 60 + minPart;

    const openMinutes = 9 * 60 + 30; // 9:30 AM
    const closeMinutes = 23 * 60 + 30; // 11:30 PM

    if (totalMinutes >= openMinutes && totalMinutes < closeMinutes) {
      return {
        isOpen: true,
        label: "Open now",
        detail: "Closes 11:30 PM BST",
      };
    }
    return {
      isOpen: false,
      label: "Closed now",
      detail: "Opens 9:30 AM BST",
    };
  } catch {
    return {
      isOpen: true,
      label: "Daily",
      detail: "9:30 AM – 11:30 PM",
    };
  }
}

export function StoreStatus({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<StoreOpenState | null>(null);

  useEffect(() => {
    setStatus(computeStoreStatus());
    const id = setInterval(() => setStatus(computeStoreStatus()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
        9:30 AM – 11:30 PM
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        status.isOpen
          ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-900"
          : "border-amber-700/25 bg-amber-600/10 text-amber-950"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
          status.isOpen ? "bg-emerald-600" : "bg-amber-600"
        }`}
        aria-hidden="true"
      />
      <span>{status.label}</span>
      {!compact && (
        <span className="opacity-75">· {status.detail}</span>
      )}
    </span>
  );
}

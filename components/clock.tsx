"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export default function Clock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = formatter.formatToParts(now);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "";
  const period = parts.find((p) => p.type === "dayPeriod")?.value ?? "";

  return (
    <div
      aria-live="off"
      className="flex items-baseline rounded-full border border-white/10 bg-white/5 px-4 py-2 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl"
    >
      <span className="text-sm font-medium tabular-nums text-white">{hour}</span>
      <span className="animate-blink text-sm text-white/80">:</span>
      <span className="text-sm font-medium tabular-nums text-white">
        {minute}
      </span>
      <span className="ml-1.5 text-[10px] uppercase tracking-widest text-white/60">
        {period}
      </span>
    </div>
  );
}

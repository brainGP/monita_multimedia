"use client";
import { useEffect, useState } from "react";
import { EVENT } from "@/config/event";
export function CountdownTimer() {
  const [d, setD] = useState<number | null>(null);
  useEffect(() => { const t = () => setD(Math.max(0, new Date(EVENT.startISO).getTime() - Date.now()) / 1000); t(); const i = setInterval(t, 1000); return () => clearInterval(i); }, []);
  const v = d === null ? ["--", "--", "--", "--"] : [d / 86400, (d % 86400) / 3600, (d % 3600) / 60, d % 60].map((x) => String(Math.floor(x)).padStart(2, "0"));
  return (
    <div className="mt-5 flex justify-center gap-2.5">
      {["Өдөр", "Цаг", "Минут", "Секунд"].map((l, i) => (
        <div key={l} className="min-w-[68px] rounded-xl border border-gold/25 bg-ivory/[.06] px-1.5 py-3 text-center backdrop-blur">
          <b className="block font-serif text-4xl text-gold tabular-nums">{v[i]}</b><span className="text-xs">{l}</span>
        </div>))}
    </div>
  );
}

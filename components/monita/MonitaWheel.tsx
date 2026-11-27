"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Heart, RotateCw, Sparkles, X } from "lucide-react";
import { MonitaAssignmentReveal } from "@/components/monita/MonitaAssignmentReveal";
import { api } from "@/lib/client";

type WheelOption = { name: string; liked: boolean; disliked: boolean; selectable: boolean; weight: number };
type WheelState = { enabled: boolean; receiver: string | null; options: WheelOption[] };

const center = 300;
const radius = 286;
const wheelColors = ["#6fcdbd", "#74b9df", "#a68bd7", "#d88cbb", "#ef9b82", "#f0c66c", "#a8cf82", "#64c5cb"];

function point(angle: number, distance: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: center + Math.cos(radians) * distance, y: center + Math.sin(radians) * distance };
}

function sectorPath(start: number, end: number) {
  if (end - start >= 359.99) {
    return `M ${center} ${center - radius} A ${radius} ${radius} 0 0 1 ${center} ${center + radius} A ${radius} ${radius} 0 0 1 ${center} ${center - radius} Z`;
  }
  const from = point(start, radius);
  const to = point(end, radius);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${center} ${center} L ${from.x} ${from.y} A ${radius} ${radius} 0 ${largeArc} 1 ${to.x} ${to.y} Z`;
}

function readableRotation(angle: number) {
  const normalized = ((angle % 360) + 360) % 360;
  return normalized > 90 && normalized < 270 ? (normalized + 180) % 360 : normalized;
}

export function MonitaWheel({ enabled, onAssigned }: { enabled: boolean; onAssigned?: (receiver: string) => void }) {
  const [state, setState] = useState<WheelState | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      setState(await api<WheelState>("/api/monita/wheel"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Хүрд ачаалж чадсангүй.");
    }
  }, []);

  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled || spinning || selected || state?.receiver) return;
    const interval = window.setInterval(() => { void refresh(); }, 15000);
    return () => window.clearInterval(interval);
  }, [enabled, refresh, selected, spinning, state?.receiver]);

  const options = state?.options ?? [];
  const selectableOptions = useMemo(
    () => options.filter((option) => option.selectable && option.weight > 0),
    [options],
  );
  const excludedOptions = options.filter((option) => !option.selectable);
  const dislikedOptions = excludedOptions.filter((option) => option.disliked);
  const unavailableOptions = excludedOptions.filter((option) => !option.disliked);

  const segments = useMemo(() => {
    const total = selectableOptions.reduce((sum, option) => sum + option.weight, 0);
    let angle = -90;
    return selectableOptions.map((option, index) => {
      const start = angle;
      angle += total ? (option.weight / total) * 360 : 0;
      const mid = (start + angle) / 2;
      const labelPosition = point(mid, radius * 0.68);
      const fontSize = Math.max(18, Math.min(26, 240 / Array.from(option.name).length));
      return {
        ...option,
        start,
        end: angle,
        mid,
        labelX: labelPosition.x,
        labelY: labelPosition.y,
        labelRotation: readableRotation(mid),
        fontSize,
        color: option.liked ? "#f2c65d" : wheelColors[index % wheelColors.length],
        textColor: option.liked ? "#39270a" : "#172032",
      };
    });
  }, [selectableOptions]);

  const spin = async () => {
    if (spinning || !segments.length) return;
    setSpinning(true);
    setSelected("");
    setMessage("");
    try {
      const result = await api<{ receiver: string; alreadySpun: boolean }>("/api/monita/wheel", {
        method: "POST",
        body: {},
      });
      if (result.alreadySpun) {
        setSelected(result.receiver);
        onAssigned?.(result.receiver);
        await refresh();
        return;
      }

      const segment = segments.find((item) => item.name === result.receiver);
      if (!segment) {
        setSelected(result.receiver);
        onAssigned?.(result.receiver);
        await refresh();
        return;
      }
      const target = ((-90 - segment.mid) % 360 + 360) % 360;
      const current = ((rotation % 360) + 360) % 360;
      const delta = (target - current + 360) % 360;
      setRotation(rotation + 5 * 360 + delta);
      await new Promise((resolve) => window.setTimeout(resolve, 4800));
      setSelected(result.receiver);
      onAssigned?.(result.receiver);
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Сугалаа амжилтгүй боллоо.");
      await refresh();
    } finally {
      setSpinning(false);
    }
  };

  if (!enabled) return null;
  const receiver = selected || state?.receiver;

  return (
    <div className="space-y-5">
      {receiver ? (
        <MonitaAssignmentReveal receiver={receiver} />
      ) : state && segments.length > 0 ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,.75fr)]">
          <div className="space-y-3">
            <div className="relative mx-auto w-full max-w-[35rem]">
              <span className="absolute left-1/2 top-[-7px] z-20 -translate-x-1/2 text-4xl leading-none text-[#fff3cb] drop-shadow-[0_3px_8px_rgba(0,0,0,.7)]" aria-hidden="true">▼</span>
              <motion.svg
                viewBox="0 0 600 600"
                className="block w-full drop-shadow-[0_20px_40px_rgba(0,0,0,.48)]"
                animate={{ rotate: rotation }}
                transition={spinning && rotation !== 0 ? { duration: 4.8, ease: [0.12, 0.8, 0.2, 1] } : { duration: 0 }}
                style={{ transformOrigin: "50% 50%" }}
                role="img"
                aria-label="Боломжтой Монита хүмүүсийн өнгөлөг хүрд"
              >
                <defs>
                  <linearGradient id="monita-wheel-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff4c9" />
                    <stop offset="48%" stopColor="#d99a37" />
                    <stop offset="100%" stopColor="#fff0b0" />
                  </linearGradient>
                  {segments.map((segment, index) => (
                    <linearGradient key={segment.name} id={`monita-wheel-segment-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={segment.liked ? "#ffe99c" : segment.color} />
                      <stop offset="100%" stopColor={segment.liked ? "#e9b33f" : segment.color} />
                    </linearGradient>
                  ))}
                </defs>
                <circle cx={center} cy={center} r={radius + 10} fill="url(#monita-wheel-rim)" />
                <circle cx={center} cy={center} r={radius + 3} fill="#f5f0df" />
                {segments.map((segment, index) => (
                  <g key={segment.name}>
                    <path
                      d={sectorPath(segment.start, segment.end)}
                      fill={`url(#monita-wheel-segment-${index})`}
                      stroke="#fffaf0"
                      strokeOpacity=".94"
                      strokeWidth="2"
                    />
                    <text
                      x={segment.labelX}
                      y={segment.labelY}
                      transform={`rotate(${segment.labelRotation} ${segment.labelX} ${segment.labelY})`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={segment.textColor}
                      fontFamily="system-ui, sans-serif"
                      fontSize={segment.fontSize}
                      fontWeight={segment.liked ? "750" : "650"}
                      letterSpacing="-.35"
                    >
                      {segment.name}
                    </text>
                  </g>
                ))}
                <circle cx={center} cy={center} r="51" fill="url(#monita-wheel-rim)" />
                <circle cx={center} cy={center} r="44" fill="#fffaf0" />
              </motion.svg>
              <button
                type="button"
                onClick={() => void spin()}
                disabled={spinning || !segments.length}
                aria-label={spinning ? "Хүрд эргэж байна" : "Хүрдээ эргүүлэх"}
                className="absolute left-1/2 top-1/2 z-30 flex h-[82px] w-[82px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-[3px] border-[#c68a2b] bg-[#fffaf0] text-[#584018] shadow-[0_5px_18px_rgba(0,0,0,.3)] transition hover:scale-105 hover:bg-white active:scale-95 disabled:cursor-wait disabled:opacity-80"
              >
                <RotateCw className={`h-6 w-6 ${spinning ? "animate-spin" : ""}`} />
                <span className="mt-0.5 text-[9px] font-extrabold tracking-[.08em]">{spinning ? "ЭРГЭЖ БАЙНА" : "ЭРГҮҮЛЭХ"}</span>
              </button>
            </div>
            <p className="text-center text-xs text-ivory/50">Хүрдний голд товшиж эргүүлээрэй</p>
          </div>

          <aside className="space-y-3">
            <section className="rounded-2xl border border-white/10 bg-[#080f20]/65 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl text-ivory">Сугалаанд орох хүмүүс</h3>
                  <p className="mt-1 text-xs text-ivory/50">{segments.length} боломжит нэр · магадлалаар хэмжээ өөр</p>
                </div>
                <Sparkles className="h-5 w-5 shrink-0 text-gold" />
              </div>
              <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {segments.map((option) => (
                  <div
                    key={option.name}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm ${
                      option.liked ? "border-gold/35 bg-gold/[.08] text-gold" : "border-white/[.07] bg-white/[.025] text-ivory"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: option.color }} />
                      <span className="truncate">{option.name}</span>
                      {option.liked && <Heart className="h-3.5 w-3.5 shrink-0 fill-gold text-gold" aria-label="Таалагдсан хүн" />}
                    </span>
                    <span className="shrink-0 rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-semibold">{option.weight}×</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-white/[.035] p-3 text-[11px] leading-relaxed text-ivory/55">
                Таалагдсан хүн 3×, эсрэг хүйс 1.5× боломжтой. Хоёулаа таарвал 4.5×.
              </p>
            </section>

            {(dislikedOptions.length > 0 || unavailableOptions.length > 0) && (
              <section className="rounded-2xl border border-rose-200/15 bg-rose-950/20 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                  <X className="h-4 w-4" />Сугалаанд орохгүй ({excludedOptions.length})
                </h3>
                <div className="mt-3 flex max-h-36 flex-wrap content-start gap-1.5 overflow-y-auto">
                  {dislikedOptions.map((option) => (
                    <span key={option.name} className="rounded-full border border-rose-200/20 bg-rose-300/[.08] px-2.5 py-1 text-xs text-rose-100">{option.name} · 0%</span>
                  ))}
                  {unavailableOptions.map((option) => (
                    <span key={option.name} className="rounded-full border border-white/10 bg-white/[.035] px-2.5 py-1 text-xs text-ivory/45">{option.name} · боломжгүй</span>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      ) : state && options.length > 0 ? (
        <div className="rounded-2xl border border-rose-200/15 bg-rose-950/20 p-5 text-center">
          <X className="mx-auto h-6 w-6 text-rose-200" />
          <p className="mt-2 font-semibold text-ivory">Сугалаанд орох боломжтой хүн алга.</p>
          <p className="mt-1 text-sm text-ivory/60">Зохион байгуулагчтай холбогдоно уу.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {options.map((option) => (
              <span key={option.name} className={`rounded-full border px-3 py-1.5 text-xs ${option.disliked ? "border-rose-200/20 bg-rose-300/[.08] text-rose-100" : "border-white/10 bg-white/[.035] text-ivory/45"}`}>
                {option.name}{option.disliked ? " · 0%" : " · боломжгүй"}
              </span>
            ))}
          </div>
        </div>
      ) : state ? (
        state.enabled ? (
          <p className="rounded-2xl border border-white/10 bg-white/[.035] p-5 text-center text-sm text-ivory/70">Одоогоор сугалаанд орох боломжтой хүн алга.</p>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/[.035] p-5 text-center text-sm text-ivory/70">Сонголт хадгалагдлаа. Зохион байгуулагч хүрд нээхийг хүлээнэ үү.</p>
        )
      ) : (
        <p className="py-8 text-center text-sm text-ivory/60">Хүрд ачаалж байна...</p>
      )}
      {message && <p className="rounded-xl border border-rose-200/15 bg-rose-950/20 p-3 text-center text-sm text-rose-200" role="alert">{message}</p>}
    </div>
  );
}

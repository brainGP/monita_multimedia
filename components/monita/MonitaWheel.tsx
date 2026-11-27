"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Heart, RotateCw, Sparkles, X } from "lucide-react";
import { goldConfetti } from "@/components/animations/confetti";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";

type WheelOption = { name: string; liked: boolean; disliked: boolean; selectable: boolean; weight: number };
type WheelState = { enabled: boolean; receiver: string | null; options: WheelOption[] };

const center = 150;
const radius = 145;

function point(angle: number, distance: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: center + Math.cos(radians) * distance, y: center + Math.sin(radians) * distance };
}

function sectorPath(start: number, end: number) {
  const from = point(start, radius);
  const to = point(end, radius);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${center} ${center} L ${from.x} ${from.y} A ${radius} ${radius} 0 ${largeArc} 1 ${to.x} ${to.y} Z`;
}

export function MonitaWheel({ enabled, onAssigned }: { enabled: boolean; onAssigned?: () => void }) {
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

  const segments = useMemo(() => {
    const options = state?.options ?? [];
    const layoutWeights = options.map((option) => option.selectable ? option.weight : 0.35);
    const total = layoutWeights.reduce((sum, weight) => sum + weight, 0);
    let angle = -90;
    return options.map((option, index) => {
      const start = angle;
      angle += total ? (layoutWeights[index] / total) * 360 : 0;
      const mid = (start + angle) / 2;
      let labelRotation = mid + 90;
      if (labelRotation > 90 && labelRotation < 270) labelRotation += 180;
      return {
        ...option,
        start,
        end: angle,
        mid,
        labelRotation,
        color: option.liked ? "#e8c477" : option.disliked ? "#8c2f3b" : index % 2 === 0 ? "#33415c" : "#6e2943",
      };
    });
  }, [state?.options]);

  const spin = async () => {
    if (spinning || !state?.options.length) return;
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
        onAssigned?.();
        await refresh();
        return;
      }

      const segment = segments.find((item) => item.name === result.receiver);
      if (!segment) {
        setSelected(result.receiver);
        onAssigned?.();
        await refresh();
        return;
      }
      const target = ((-90 - segment.mid) % 360 + 360) % 360;
      const current = ((rotation % 360) + 360) % 360;
      const delta = (target - current + 360) % 360;
      setRotation(rotation + 5 * 360 + delta);
      await new Promise((resolve) => window.setTimeout(resolve, 4800));
      setSelected(result.receiver);
      onAssigned?.();
      goldConfetti({ particleCount: 150, origin: { y: 0.5 } });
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
    <div className="space-y-4">
      <div className="text-center">
        <span className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
          <Sparkles className="h-5 w-5" />
        </span>
        <h3 className="font-serif text-2xl text-gold">Өөрийн Монита хүрд</h3>
        <p className="mt-1 text-sm text-ivory/70">Таалагдсан хүн алтлаг, хүсэхгүй хүн улаан байна. Улаан хүн сугалаанд орохгүй.</p>
      </div>

      {receiver ? (
        <div className="rounded-2xl border border-gold/25 bg-gold/[.08] p-5 text-center" role="status">
          <p className="font-serif text-2xl text-gold">Баяр хүргэе!</p>
          <p className="mt-2 text-sm text-ivory/70">Таны албан ёсны Монита бол</p>
          <p className="mt-1 font-serif text-3xl text-gold">{receiver}</p>
          <p className="mt-2 text-sm text-ivory/60">Сонголт хадгалагдлаа. Монитагаа нууцлаарай.</p>
        </div>
      ) : state?.options.length ? (
        <>
          <div className="relative mx-auto w-full max-w-[19rem]">
            <span className="absolute left-1/2 top-[-7px] z-10 -translate-x-1/2 text-2xl text-ivory drop-shadow">▼</span>
            <motion.svg
              viewBox="0 0 300 300"
              className="w-full drop-shadow-[0_12px_30px_rgba(0,0,0,.4)]"
              animate={{ rotate: rotation }}
              transition={spinning && rotation !== 0 ? { duration: 4.8, ease: [0.12, 0.8, 0.2, 1] } : { duration: 0 }}
              role="img"
              aria-label="Боломжтой Монита хүмүүсийн хүрд"
            >
              <circle cx={center} cy={center} r={radius + 3} fill="#f3d48f" />
              {segments.map((segment) => {
                const label = point(segment.mid, radius * 0.67);
                return (
                  <g key={segment.name}>
                    <path d={sectorPath(segment.start, segment.end)} fill={segment.color} stroke="#f3d48f" strokeWidth="1.5" />
                    <text
                      x={center}
                      y={center - radius * 0.67}
                      transform={`rotate(${segment.labelRotation} ${center} ${center})`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={segment.liked ? "#18243a" : "white"}
                      fontSize={segments.length > 16 ? "7.5" : "9"}
                      fontWeight={segment.liked || segment.disliked ? "700" : "500"}
                    >
                      {segment.name}
                    </text>
                    <circle cx={label.x} cy={label.y} r="1.3" fill={segment.liked ? "#18243a" : "#ffffffaa"} />
                  </g>
                );
              })}
              <circle cx={center} cy={center} r="20" fill="#101a30" stroke="#f3d48f" strokeWidth="3" />
              <text x={center} y={center + 4} textAnchor="middle" fill="#f3d48f" fontSize="11" fontWeight="700">M</text>
            </motion.svg>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button onClick={spin} disabled={spinning || !state.options.some((option) => option.selectable)}>
              <RotateCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
              {spinning ? "Сугалж байна..." : "Хүрдээ эргүүлэх"}
            </Button>
          </div>

          {selected && (
            <div className="mt-4 rounded-2xl border border-gold/30 bg-gold/[.08] p-4 text-center" role="status">
              <p className="text-sm text-ivory/70">Таны албан ёсны Монита</p>
              <p className="mt-1 font-serif text-3xl text-gold">{selected}</p>
            </div>
          )}

          <div className="border-t border-white/10 pt-4">
            <p className="mb-2 text-center text-xs text-ivory/55">Таалагдсан хүн 3×, эсрэг хүйс 1.5× боломжтой · улаан хүн сонгогдохгүй</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {state.options.map((option) => (
                <span
                  key={option.name}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                    option.liked ? "border-gold/40 bg-gold/10 text-gold" : option.disliked ? "border-rose-300/30 bg-rose-900/20 text-rose-200" : "border-white/10 bg-white/[.04] text-ivory"
                  }`}
                >
                  <span>{option.name}</span>
                  {option.liked && <Heart className="h-3.5 w-3.5 shrink-0 fill-gold text-gold" aria-label="Таны хүссэн хүн" />}
                  {option.disliked && <X className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-label="Сугалаанд орохгүй" />}
                  {!option.selectable && <span className={`text-[10px] ${option.disliked ? "text-rose-300" : "text-ivory/40"}`}>{option.disliked ? "сонгогдохгүй" : "боломжгүй"}</span>}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : state ? (
        state.enabled ? (
          <p className="rounded-xl bg-white/[.04] p-4 text-center text-sm text-ivory/70">Танд сонгох боломжтой хүн алга. Зохион байгуулагчтай холбогдоно уу.</p>
        ) : (
          <p className="rounded-xl bg-white/[.04] p-4 text-center text-sm text-ivory/70">Сонголт хадгалагдлаа. Зохион байгуулагч хүрд нээхийг хүлээнэ үү.</p>
        )
      ) : (
        <p className="py-8 text-center text-sm text-ivory/60">Хүрд ачаалж байна...</p>
      )}
      {message && <p className="mt-3 text-center text-sm text-rose-200" role="alert">{message}</p>}
    </div>
  );
}

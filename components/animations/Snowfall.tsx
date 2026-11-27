"use client";
import { useEffect, useRef } from "react";
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, cx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let W = 0, H = 0, raf = 0;
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const P = Array.from({ length: 120 }, (_, i) => { const l = i % 3; return { x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: [1, 1.8, 3][l], v: [0.4, 0.8, 1.5][l], d: Math.random() * 6, g: i % 9 === 0 }; });
    const loop = (t: number) => {
      cx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.v * (p.g ? 0.4 : 1); p.x += Math.sin(t / 1500 + p.d) * 0.4;
        if (p.y > H) { p.y = -5; p.x = Math.random() * W; }
        cx.globalAlpha = p.g ? 0.7 : 0.75; cx.fillStyle = p.g ? "#E8C477" : "#F8FAFC";
        cx.shadowColor = "#E8C477"; cx.shadowBlur = p.g ? 10 : 0;
        cx.beginPath(); cx.arc(p.x, p.y, p.g ? 2 : p.r, 0, 7); cx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0 h-full w-full" aria-hidden />;
}

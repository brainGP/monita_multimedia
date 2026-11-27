"use client";
import { motion } from "framer-motion";
type S = "idle" | "shake" | "open";
export function AnimatedGiftBox({ state = "idle", size = 150 }: { state?: S; size?: number }) {
  const k = size / 150, open = state === "open";
  return (
    <motion.div className="relative mx-auto" style={{ width: size, height: size * 1.1 }}
      animate={state === "shake" ? { rotate: [0, -4, 4, -4, 0] } : { y: [0, -10, 0] }}
      transition={state === "shake" ? { duration: 0.5, repeat: Infinity } : { duration: 4, repeat: Infinity }}>
      <motion.div className="absolute rounded-full" style={{ left: 25 * k, bottom: 92 * k, width: 100 * k, height: 60 * k, background: "radial-gradient(#E8C477,transparent 70%)" }} animate={{ opacity: open ? 1 : 0 }} />
      <div className="absolute bottom-0 left-0 rounded shadow-2xl shadow-black/60" style={{ width: size, height: 98 * k, background: "linear-gradient(150deg,#a52a3c,#8B2332)" }} />
      <motion.div className="absolute" style={{ left: 65 * k, width: 20 * k, bottom: 0, height: 124 * k, background: "linear-gradient(90deg,#c9a24f,#E8C477,#c9a24f)" }} animate={{ opacity: open ? 0 : 1, y: open ? -20 : 0 }} />
      <motion.div className="absolute" style={{ left: 0, width: size, bottom: 36 * k, height: 18 * k, background: "linear-gradient(#c9a24f,#E8C477,#c9a24f)" }} animate={{ opacity: open ? 0 : 1, scaleX: open ? 1.15 : 1 }} />
      <motion.div className="absolute rounded" style={{ left: -8 * k, width: 166 * k, bottom: 90 * k, height: 34 * k, transformOrigin: "left bottom", background: "linear-gradient(150deg,#b5304a,#7b1d2c)" }}
        animate={open ? { y: -60 * k, rotate: -24, opacity: 0.85 } : { y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 90, damping: 11 }} />
      <motion.div className="absolute rounded-full border-[5px] border-gold" style={{ left: 50 * k, bottom: 118 * k, width: 50 * k, height: 28 * k }} animate={{ opacity: open ? 0 : 1 }} />
    </motion.div>
  );
}

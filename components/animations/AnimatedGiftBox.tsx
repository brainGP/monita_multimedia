"use client";

import { useId } from "react";
import { motion } from "framer-motion";

type State = "idle" | "shake" | "open";

export function AnimatedGiftBox({ state = "idle", size = 180 }: { state?: State; size?: number }) {
  const id = useId().replace(/:/g, "");
  const open = state === "open";
  const glowId = `gift-glow-${id}`;
  const bodyId = `gift-body-${id}`;
  const lidId = `gift-lid-${id}`;
  const ribbonId = `gift-ribbon-${id}`;

  return (
    <motion.div
      className="relative isolate mx-auto drop-shadow-[0_24px_32px_rgba(0,0,0,.42)]"
      style={{ width: size, height: size * 1.08 }}
      animate={state === "shake" ? { rotate: [0, -4, 4, -3, 0], y: [0, -2, 0] } : { y: [0, -7, 0] }}
      transition={state === "shake"
        ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
        : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg aria-hidden="true" className="h-full w-full overflow-visible" viewBox="0 0 220 238" fill="none">
        <defs>
          <radialGradient id={glowId}>
            <stop stopColor="#FFF1B8" stopOpacity=".78" />
            <stop offset=".48" stopColor="#E8C477" stopOpacity=".3" />
            <stop offset="1" stopColor="#E8C477" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={bodyId} x1="37" y1="111" x2="184" y2="203" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E34B68" />
            <stop offset=".48" stopColor="#B92B49" />
            <stop offset="1" stopColor="#781A32" />
          </linearGradient>
          <linearGradient id={lidId} x1="33" y1="82" x2="190" y2="112" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F05A75" />
            <stop offset=".5" stopColor="#C33250" />
            <stop offset="1" stopColor="#8B1E37" />
          </linearGradient>
          <linearGradient id={ribbonId} x1="99" y1="75" x2="119" y2="198" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF0B1" />
            <stop offset=".25" stopColor="#E8C477" />
            <stop offset=".55" stopColor="#C99A42" />
            <stop offset=".82" stopColor="#F8D98A" />
            <stop offset="1" stopColor="#B78532" />
          </linearGradient>
          <filter id={`gift-blur-${id}`} x="0" y="0" width="220" height="210" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        <motion.g
          initial={false}
          animate={open ? { opacity: [0.55, 1, 0.8], scale: [0.82, 1.08, 1] } : { opacity: 0, scale: 0.65 }}
          transition={open ? { duration: 1.4, repeat: Infinity, repeatType: "reverse" } : { duration: 0.25 }}
          style={{ transformOrigin: "110px 106px" }}
        >
          <circle cx="110" cy="106" r="67" fill={`url(#${glowId})`} filter={`url(#gift-blur-${id})`} />
          <path d="M110 24v24M110 165v22M28 105h24M168 105h24M52 47l17 17M151 146l17 17M168 47l-17 17M69 146l-17 17" stroke="#FFE9A8" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </motion.g>

        <ellipse cx="110" cy="218" rx="76" ry="12" fill="#020611" fillOpacity=".42" />
        <rect x="38" y="106" width="144" height="103" rx="12" fill={`url(#${bodyId})`} />
        <path d="M50 119v76" stroke="#FFB1BD" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
        <path d="M170 119v76" stroke="#4E1225" strokeOpacity=".36" strokeWidth="3" strokeLinecap="round" />
        <path d="M42 194h136" stroke="#63172D" strokeOpacity=".45" strokeWidth="2" />
        <path d="M101 107h18v102h-18z" fill={`url(#${ribbonId})`} />
        <path d="M38 150h144v14H38z" fill={`url(#${ribbonId})`} opacity=".9" />
        <path d="M103 151h14v12h-14z" fill="#FFF1B9" fillOpacity=".48" />
        <path d="M101 108h4v99h-4zM115 108h4v99h-4z" fill="#FFF4C7" fillOpacity=".22" />

        <motion.g
          animate={open ? { y: -59, rotate: -13 } : { y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 150, damping: 15 }}
          style={{ transformBox: "view-box", transformOrigin: "50% 50%" }}
        >
          <rect x="31" y="78" width="158" height="34" rx="10" fill={`url(#${lidId})`} />
          <path d="M42 83h136" stroke="#FFB7C2" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
          <path d="M101 79h18v31h-18z" fill={`url(#${ribbonId})`} />
          <path d="M104 85c-26-31-48-18-32 1 8 9 20 7 38 1M116 85c26-31 48-18 32 1-8 9-20 7-38 1" fill="#E8C477" stroke="#FFF0B1" strokeWidth="3" />
          <path d="M103 84c-19-20-32-14-20-2 5 5 12 5 27 4M117 84c19-20 32-14 20-2-5 5-12 5-27 4" fill="#F8D98A" fillOpacity=".72" />
          <circle cx="110" cy="86" r="9" fill="#D9AB56" stroke="#FFF0B1" strokeWidth="2" />
          <circle cx="107" cy="83" r="2" fill="#FFF9DD" />
        </motion.g>

        <motion.g
          initial={false}
          animate={open ? { opacity: [0, 1, 0.8], y: [12, -6, -12] } : { opacity: 0, y: 10 }}
          transition={open ? { duration: 1.2, repeat: Infinity, repeatType: "reverse" } : { duration: 0.2 }}
        >
          <path d="M61 72l3-7 3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM153 51l2.5-6 2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5ZM174 116l2-5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#FFF1B8" />
          <circle cx="57" cy="116" r="2" fill="#FFE5A0" />
          <circle cx="165" cy="79" r="2.5" fill="#FFF7D6" />
        </motion.g>
      </svg>
    </motion.div>
  );
}

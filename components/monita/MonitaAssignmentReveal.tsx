"use client";

import { DressPartner } from "./DressPartner";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Gift, Sparkles } from "lucide-react";
import { goldConfetti } from "@/components/animations/confetti";
import { Button } from "@/components/ui/button";

export function MonitaAssignmentReveal({ receiver, dressPartner }: { receiver: string; dressPartner?: string | null }) {
  const [revealed, setRevealed] = useState(true);

  const toggleReveal = () => {
    const next = !revealed;
    setRevealed(next);
    if (next) goldConfetti({ particleCount: 100, origin: { y: 0.6 } });
  };

  return (
    <div className="rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/[.12] via-[#111a2d] to-burgundy/[.12] p-5 text-center sm:p-7">
      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold">
        <Gift className="h-5 w-5" />
      </span>
      <h3 className="font-serif text-2xl text-gold">Таны Монита хослол тогтсон</h3>
      <p className="mt-2 text-sm text-ivory/70">Таны Монита болон хамт хувцаслах хосын мэдээлэл.</p>

      <AnimatePresence mode="wait">
        {revealed && (
          <motion.div
            key="receiver"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="mt-5 rounded-xl border border-gold/25 bg-black/20 p-4"
          >
            <p className="flex items-center justify-center gap-2 text-sm text-gold">
              <Sparkles className="h-4 w-4" />Баяр хүргэе!
            </p>
            <p className="mt-2 text-sm text-ivory/70">Таны Монита бол</p>
            <p className="mt-1 font-serif text-3xl text-gold">{receiver}</p>
            <p className="mt-2 text-xs text-ivory/60">Монитагаа нууцлаарай.</p>
            <DressPartner partner={dressPartner} />
          </motion.div>
        )}
      </AnimatePresence>

      <Button variant={revealed ? "outline" : "default"} className="mt-5" onClick={toggleReveal} aria-expanded={revealed}>
        {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {revealed ? "Монитагаа нуух" : "Монитагаа харах"}
      </Button>
    </div>
  );
}

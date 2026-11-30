"use client";
import { DressPartner } from "./DressPartner";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/client";
import { hue, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AnimatedGiftBox } from "@/components/animations/AnimatedGiftBox";
import { goldConfetti } from "@/components/animations/confetti";

type Props = { token?: string; released: boolean; dressPartner?: string | null };
export function MonitaReveal({ token, released, dressPartner: initialDressPartner }: Props) {
  const [phase, setPhase] = useState<"idle" | "shake" | "open" | "done">("idle");
  const [dressPartner, setDressPartner] = useState<string | null>(null);
  const [who, setWho] = useState(""); const [err, setErr] = useState(""); const [show, setShow] = useState(false);
  const reveal = async () => {
    setErr(""); setShow(true); setPhase("shake");
    try {
      const [r] = await Promise.all([api<{ receiver: string; dressPartner: string | null }>("/api/monita/reveal", { body: { token } }), new Promise((r) => setTimeout(r, 1500))]);
      setWho(r.receiver); setDressPartner(r.dressPartner); setPhase("open"); goldConfetti({ particleCount: 180, origin: { y: 0.45 } });
      setTimeout(() => { setPhase("done"); goldConfetti({ particleCount: 120, spread: 120, origin: { y: 0.7 } }); }, 1100);
    } catch (e: any) { setErr(e.message); setShow(false); setPhase("idle"); }
  };
  return (
    <div className="text-center">
      <button type="button" onClick={reveal} disabled={!released} aria-label="Монита болон хувцаслах хосоо харах" className="rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-default"><AnimatedGiftBox state="idle" /></button>
      {!released ? (<><p className="mx-auto mt-4 max-w-sm text-ivory/80">Таны баярлуулах хүн тун удахгүй тодорно.</p><p className="mt-2 text-gold">Сугалаа хүлээгдэж байна</p></>)
        : (<Button className="mt-6" onClick={reveal}>Монита харах</Button>)}
      {!released && <DressPartner partner={initialDressPartner} />}
      <p className="mt-2 text-sm text-red-300">{err}</p>
      <AnimatePresence>
        {show && (
          <motion.div role="dialog" aria-modal="true" aria-labelledby="monita-reveal-title" className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-start justify-start overflow-y-auto overscroll-contain bg-[#03060e]/90 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center backdrop-blur-xl sm:items-center sm:justify-center sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div animate={{ scale: phase === "done" ? .7 : 1.15, y: phase === "done" ? -20 : 0 }}><AnimatedGiftBox state={phase === "shake" ? "shake" : phase === "idle" ? "idle" : "open"} size={170} /></motion.div>
            {phase === "done" && (
              <motion.div initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 240, damping: 22 }} className="w-full max-w-lg rounded-3xl border border-gold/25 bg-gradient-to-br from-[#182748]/95 via-[#0d172b]/95 to-[#211b17]/95 p-6 shadow-[0_30px_100px_rgba(0,0,0,.65)] sm:p-8">
                <p className="text-sm uppercase tracking-[.18em] text-gold/70">Нууц даалгавар</p>
                <h2 id="monita-reveal-title" className="mt-2 font-serif text-2xl text-ivory">Таны Монита бол...</h2>
                <div className="mx-auto my-4 flex h-20 w-20 items-center justify-center rounded-full border border-white/15 font-serif text-4xl text-white shadow-xl" style={{ background: `hsl(${hue(who)} 40% 32%)` }}>{initials(who)}</div>
                <p className="font-serif text-5xl text-gold drop-shadow-[0_0_24px_#E8C477] sm:text-6xl">{who}</p>
                <p className="mt-4 text-sm text-ivory/75">Энэ хүнийг баярлуулах нууц даалгавар танд ирлээ.</p>
                <p className="mt-2 text-sm text-gold">Монитагаа бусдад хэлэлгүй, бэлгээ нууцлаарай.</p>
                <DressPartner partner={dressPartner} />
                <div className="mt-6 flex flex-wrap justify-center gap-2"><Button size="sm" variant="outline" onClick={() => setShow(false)}>Монитагаа нуух</Button><Button size="sm" onClick={() => { setShow(false); setTimeout(reveal, 200); }}>Дахин харах</Button></div>
              </motion.div>)}
          </motion.div>)}
      </AnimatePresence>
    </div>);
}

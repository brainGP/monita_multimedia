"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { calendarUrl, EVENT } from "@/config/event";
import { Button } from "@/components/ui/button";
import { goldConfetti } from "@/components/animations/confetti";
import type { Dress } from "@/types";

export function SealedEnvelope() {
  return (
    <div className="mx-auto w-[min(360px,92%)] rounded-md bg-gradient-to-br from-ivory to-[#eadcb8] p-9 text-center text-[#3a2a0a] shadow-2xl">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-burgundy font-serif text-xl text-gold shadow-lg">M</div>
      <h3 className="font-serif text-3xl">Таны хувийн урилга</h3>
      <p className="mt-2 text-sm">Таны урилгыг бэлтгэж байна. Урилга бэлэн болмогц бүртгүүлсэн имэйл хаягаар тань мэдэгдэх болно.</p>
    </div>);
}
export function PersonalizedInvitation({ name, dress }: { name: string; dress: Dress | null }) {
  const [stage, setStage] = useState<"sealed" | "breaking" | "open">("sealed");
  const open = () => { setStage("breaking"); setTimeout(() => { setStage("open"); goldConfetti({ particleCount: 90, origin: { y: 0.7 } }); }, 900); };
  return (
    <div className="text-center">
      <AnimatePresence mode="wait">
        {stage !== "open" ? (
          <motion.div key="s" exit={{ opacity: 0, y: -20 }}>
            <div className="mx-auto w-[min(360px,92%)] rounded-md bg-gradient-to-br from-ivory to-[#eadcb8] p-9 text-[#3a2a0a] shadow-2xl">
              <motion.div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-burgundy font-serif text-xl text-gold shadow-lg"
                animate={stage === "breaking" ? { scale: 2, rotate: 25, opacity: 0 } : {}} transition={{ duration: .8 }}>M</motion.div>
              <p className="font-serif text-2xl">{name}</p>
            </div>
            <Button className="mt-5" onClick={open} disabled={stage === "breaking"}>Урилгаа нээх</Button>
          </motion.div>
        ) : (
          <motion.div key="o" initial={{ opacity: 0, y: 40, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 16 }}
            className="mx-auto max-w-lg rounded-lg border-2 border-gold bg-gradient-to-br from-ivory to-[#efe0bb] p-8 text-[#3a2a0a] shadow-2xl">
            <p className="text-xs tracking-[.3em] text-burgundy">ТАНЫГ УРЬЖ БАЙНА</p>
            <h3 className="mt-2 font-serif text-4xl text-burgundy">Эрхэм {name},</h3>
            <p className="mt-3 leading-relaxed">Таныг найзуудынхаа хамт шинэ жилийн баяраа тэмдэглэж, инээд хөөр, гэнэтийн бэлэг, нандин дурсамжаар дүүрэн нэгэн үдшийг өнгөрүүлэхийг урьж байна.</p>
            <div className="my-5 space-y-1 text-left text-sm">
              <p>Огноо: 2026 оны 12-р сарын 4</p><p>Цаг: 16:00</p><p>Байршил: {EVENT.location.name}</p><p>Дуусах хугацаа: 12-р сарын 5, 13:00</p>
              <p>Хувцаслалтын код: {dress?.theme || "удахгүй зарлагдана"}</p><p>Монитагийн мэдээлэл: Сугалаа гарсны дараа энэ хуудаснаас</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" asChild><a href={calendarUrl()} target="_blank" rel="noopener noreferrer">Хуанлид нэмэх</a></Button>
              <Button size="sm" variant="outline" className="border-[#3a2a0a]/40 text-[#3a2a0a]" asChild><a href={EVENT.location.mapUrl} target="_blank" rel="noopener noreferrer">Байршил харах</a></Button>
            </div>
          </motion.div>)}
      </AnimatePresence>
    </div>);
}

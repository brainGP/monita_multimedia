"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { goldConfetti } from "@/components/animations/confetti";

export function ParticipationConfirmation({ name, onDone }: { name: string; onDone: () => void }) {
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const go = async () => {
    if (busy) return; setBusy(true);
    try { await api("/api/confirm", { method: "POST", body: {} }); setDone(true); goldConfetti({ particleCount: 220 }); setTimeout(onDone, 2000); }
    catch (e: any) { setErr(e.message); setBusy(false); }
  };
  if (done) return (<motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[60svh] flex-col items-center justify-center gap-3 py-10 text-center sm:min-h-[80vh]">
    <h2 className="font-serif text-4xl text-gold sm:text-5xl">Бүртгэл амжилттай!</h2><p className="max-w-md text-ivory/80">Таны оролцоо баталгаажлаа. Шинэ жилийн баярын дэлгэрэнгүй мэдээлэлтэй танилцаарай.</p></motion.div>);
  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-5 py-10 text-center sm:min-h-[80vh] sm:gap-6">
      <motion.div initial={{ rotateX: -40, opacity: 0, y: 30 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} transition={{ type: "spring", damping: 14 }}
        className="max-w-md rounded-lg border-2 border-gold bg-gradient-to-br from-ivory to-[#efe0bb] p-8 text-[#3a2a0a] shadow-2xl">
        <h2 className="font-serif text-4xl text-burgundy">Сайн уу, {name}!</h2>
        <p className="mt-3 leading-relaxed">Энэ жилийн шинэ жилийн баярыг хамтдаа тэмдэглэх гэж байгаадаа баяртай байна.</p>
      </motion.div>
      <p className="max-w-md rounded-lg border border-gold/20 bg-gold/5 p-4 text-sm leading-relaxed text-ivory/75">
        Оролцоо баталгаажсаны дараа таалагддаг болон таалагддаггүй хүмүүсээ сонгоорой. Монита хослол, хувцаслалтын мэдээлэл бэлэн болмогц танд илгээнэ.
      </p>
      <p className="text-sm text-red-300">{err}</p>
      <Button onClick={go} disabled={busy}>Оролцоогоо баталгаажуулах</Button>
    </div>
  );
}

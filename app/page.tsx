"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/event/Skeleton";
import { EventPageSkeleton } from "@/components/event/EventPageSkeleton";
import { Snowfall } from "@/components/animations/Snowfall";
import { AnimatedGiftBox } from "@/components/animations/AnimatedGiftBox";
import { goldConfetti } from "@/components/animations/confetti";
import { RegistrationForm } from "@/components/event/RegistrationForm";
import { ParticipationConfirmation } from "@/components/event/ParticipationConfirmation";
import { EventHero, EventTimeline, LocationPreview, ExpenseBreakdown, ParticipantGrid, DressCodeSection, Section } from "@/components/event/Sections";
import { SealedEnvelope } from "@/components/invitation/PersonalizedInvitation";
import { MonitaReveal } from "@/components/monita/MonitaReveal";
import { MonitaPreferences } from "@/components/monita/MonitaPreferences";
import { Card } from "@/components/ui/card";
import type { EventData } from "@/types";

type Stage = "loading" | "intro" | "auth" | "confirm" | "event";
export default function Home() {
  const [stage, setStage] = useState<Stage>("loading"); const [name, setName] = useState(""); const [gift, setGift] = useState<"idle" | "shake" | "open">("idle"); const [ev, setEv] = useState<EventData | null>(null);
  useEffect(() => { api<{ name: string; confirmed: boolean }>("/api/me").then((m) => { setName(m.name); setStage(m.confirmed ? "event" : "confirm"); }).catch(() => setStage("intro")); }, []);
  useEffect(() => {
    if (stage !== "event") return;
    let active = true;
    const refresh = async () => {
      try {
        const event = await api<EventData>("/api/event");
        if (active) setEv(event);
      } catch {
        if (active) setStage("auth");
      }
    };
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 15000);
    return () => { active = false; window.clearInterval(interval); };
  }, [stage]);
  const start = () => { setGift("shake"); setTimeout(() => { setGift("open"); goldConfetti({ particleCount: 160, origin: { y: 0.5 } }); }, 500); setTimeout(() => setStage("auth"), 1900); };
  const logout = async () => { await api("/api/auth/logout", { method: "POST", body: {} }); setEv(null); setStage("auth"); };
  return (
    <>
      <Snowfall />
      <main className="relative z-10 mx-auto max-w-4xl px-4 pb-24 pt-[max(1rem,env(safe-area-inset-top))]">
        <AnimatePresence mode="wait">
          <motion.div key={stage} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            {stage === "loading" && <div className="mt-24 space-y-4"><Skeleton className="mx-auto h-12 w-3/4" /><Skeleton className="mx-auto h-40 w-full" /></div>}
            {stage === "intro" && (
              <div className="flex min-h-[70svh] flex-col items-center justify-center gap-4 py-8 text-center sm:min-h-[90vh]">
              <h1 className="font-serif text-5xl tracking-wide text-gold drop-shadow-[0_0_40px_rgba(232,196,119,.4)] sm:text-7xl sm:tracking-widest lg:text-8xl">Шинэ Жил 2027</h1>
                <AnimatedGiftBox state={gift} />
                <h2 className="font-serif text-2xl sm:text-3xl">Мултимедиа</h2>
                <p className="max-w-md text-ivory/80">Өнгөрөх жилээ үдээд, шинэ жилээ алаад өгий!!!</p>
                <Button onClick={start} disabled={gift !== "idle"}>Эхлэх</Button>
              </div>)}
            {stage === "auth" && <RegistrationForm onDone={(c) => { api<{ name: string }>("/api/me").then((m) => setName(m.name)); setStage(c ? "event" : "confirm"); }} />}
            {stage === "confirm" && <ParticipationConfirmation name={name} onDone={() => setStage("event")} />}
            {stage === "event" && !ev && <EventPageSkeleton />}
            {stage === "event" && ev && (
              <>
                <div className="flex items-center justify-between text-sm"><b className="text-gold">Шинэ Жил 2027</b><span>{ev.me.name} · <button className="text-gold underline" onClick={logout}>Гарах</button></span></div>
                <EventHero monitaButton={
                  <MonitaPreferences
                    participants={ev.participants.filter((p) => p.name !== ev.me.name)}
                    initialWants={ev.me.monitaWants}
                    initialAvoids={ev.me.monitaAvoids}
                    initialAssignedReceiver={ev.me.monitaReceiver}
                    dressPartner={ev.me.dressPartner}
                    released={ev.flags.monitaReleased || ev.me.monitaAssigned}
                  />
                } />
                {ev.announcements.length > 0 && <Section title="Зарлал"><div className="mx-auto max-w-xl space-y-2">{ev.announcements.map((a) => <Card key={a.id} className="p-4 text-sm">{a.text}</Card>)}</div></Section>}
                <EventTimeline activities={ev.activities} /><LocationPreview photos={ev.photos} />
                <ExpenseBreakdown payment={ev.payment} other={ev.otherExpenses} /><ParticipantGrid list={ev.participants} />
                <Section title="Таны хувийн урилга">{ev.flags.invitationsPublished ? <p className="mx-auto max-w-md text-center text-ivory/80">Таны хувийн урилгыг бүртгүүлсэн имэйл хаяг руу тань илгээсэн. Имэйл доторх хувийн холбоосоор урилга болон Монитагаа нээнэ үү.</p> : <SealedEnvelope />}</Section>
                <DressCodeSection dress={ev.dress} personalDressCode={ev.me.dressCode} />
                <Section title="Таны Монита хэн бол?"><MonitaReveal released={ev.flags.monitaReleased || ev.me.monitaAssigned} dressPartner={ev.me.dressPartner} /></Section>
              </>)}
          </motion.div>
        </AnimatePresence>
      </main>
    </>);
}

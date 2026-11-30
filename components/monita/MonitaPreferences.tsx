"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, X } from "lucide-react";
import { api } from "@/lib/client";
import { MonitaAssignmentReveal } from "@/components/monita/MonitaAssignmentReveal";
import { MonitaWheel } from "@/components/monita/MonitaWheel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { EventData } from "@/types";

type Props = {
  participants: EventData["participants"];
  initialWants: string[];
  initialAvoids: string[];
  initialAssignedReceiver: string | null;
  released: boolean;
  dressPartner?: string | null;
};

export function MonitaPreferences({ participants, initialWants, initialAvoids, initialAssignedReceiver, released, dressPartner }: Props) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"preferences" | "wheel">("preferences");
  const [wants, setWants] = useState(initialWants);
  const [avoids, setAvoids] = useState(initialAvoids);
  const [saved, setSaved] = useState(initialWants.length > 0 || initialAvoids.length > 0);
  const [locked, setLocked] = useState(released);
  const [wheelComplete, setWheelComplete] = useState(false);
  const [assignedReceiver, setAssignedReceiver] = useState(initialAssignedReceiver);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { setLocked(released); }, [released]);
  useEffect(() => { setAssignedReceiver(initialAssignedReceiver); }, [initialAssignedReceiver]);

  const toggle = (name: string, type: "wants" | "avoids") => {
    const setter = type === "wants" ? setWants : setAvoids;
    const otherSetter = type === "wants" ? setAvoids : setWants;
    const list = type === "wants" ? wants : avoids;
    setter(list.includes(name) ? list.filter((item) => item !== name) : [...list, name]);
    otherSetter((current) => current.filter((item) => item !== name));
  };

  const save = async () => {
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ wants: string[]; avoids: string[] }>("/api/monita/preferences", {
        method: "PUT",
        body: {
          wants: wants.filter((name) => participants.some((person) => person.name === name)),
          avoids: avoids.filter((name) => participants.some((person) => person.name === name)),
        },
      });
      setWants(result.wants);
      setAvoids(result.avoids);
      setSaved(true);
      setMessage("Сонголтыг хадгаллаа.");
      setStep("wheel");
    } catch (e: any) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => { setOpen(true); setStep("preferences"); setMessage(""); }}>
          <Heart className="h-4 w-4" />{assignedReceiver || locked ? "Монита харах" : saved ? "Жагсаалтаа засах" : "ЭНИЙГ БӨГЛӨ"}
        </Button>
        {!open && message && <span className="text-sm text-gold" role="status"><Check className="mr-1 inline h-4 w-4" />{message}</span>}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-[#030711]/80 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="monita-preferences-title"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className={`w-full ${step === "wheel" ? "max-w-5xl" : "max-w-3xl"}`}
            >
              <Card className="flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden border-gold/25 bg-[#0b1427]/95 p-0 shadow-[0_30px_100px_rgba(0,0,0,.65)] sm:max-h-[92dvh]">
                <header className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-gold/[.12] via-transparent to-burgundy/[.12] p-4 sm:gap-4 sm:p-7">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold sm:h-11 sm:w-11"><Heart className="h-5 w-5" /></span>
                    <div>
                      <h2 id="monita-preferences-title" className="font-serif text-2xl text-gold sm:text-3xl">{locked ? "Таны Монита ба хувцаслах хос" : step === "wheel" ? "Таны Монита хүрд" : "Монитагаа сонгох"}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-ivory/65">
                        {locked ? "Монита болон хамт хувцаслах хосоо эндээс хараарай." : step === "wheel" ? "Хүрдний голд товшиж албан ёсны Монита-гаа сонгоорой." : "Өөрт таалагддаг болон таалагддаггүй хүмүүсээ сонгоно уу."}
                      </p>
                      {step === "wheel" && <p className="mt-2 text-xs text-ivory/50">Таалагдсан хүн алтлаг, хүсэхгүй хүн улаан өнгөөр харагдана. Улаан хүн сугалаанд орохгүй.</p>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Цонх хаах" onClick={() => setOpen(false)}><X className="h-5 w-5" /></Button>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6">
                  {step === "wheel" ? (
                    <div className="space-y-4">
                      {released && assignedReceiver ? (
                        <MonitaAssignmentReveal receiver={assignedReceiver} dressPartner={dressPartner} />
                      ) : released && !wheelComplete ? (
                        <p className="rounded-2xl border border-gold/20 bg-gold/[.06] p-5 text-center text-sm text-ivory/80">
                          Таны хослол аль хэдийн тогтсон байна. Монита нээгдэхэд үр дүнгээ хараарай.
                        </p>
                      ) : (
                        <MonitaWheel
                          enabled
                          onAssigned={(receiver) => {
                            setAssignedReceiver(receiver);
                            setLocked(true);
                            setWheelComplete(true);
                          }}
                        />
                      )}
                      {!locked && (
                        <div className="flex justify-center">
                          <Button variant="outline" onClick={() => setStep("preferences")}>Сонголтоо засах</Button>
                        </div>
                      )}
                    </div>
                  ) : locked ? (
                    assignedReceiver
                      ? <MonitaAssignmentReveal receiver={assignedReceiver} dressPartner={dressPartner} />
                      : <div className="rounded-2xl border border-gold/20 bg-gold/[.06] p-5 text-sm text-ivory/80">
                          Таны Монита хослол тогтсон тул сонголтоо өөрчлөх боломжгүй.
                        </div>
                  ) : (
                    <>
                      <div className="grid gap-4 md:grid-cols-2">
                        <section className="rounded-2xl border border-gold/20 bg-gold/[.04] p-4">
                          <h3 className="mb-1 flex items-center gap-2 font-semibold text-gold"><Heart className="h-4 w-4" />Таалагддаг хүмүүс</h3>
                          <p className="mb-3 text-xs text-ivory/55">Хүсвэл хэд хэдэн хүнийг сонгож болно.</p>
                          <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                            {participants.map(({ name }) => (
                              <label key={name} className="flex cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm transition hover:border-gold/15 hover:bg-white/[.04]">
                                <Checkbox checked={wants.includes(name)} onCheckedChange={() => toggle(name, "wants")} />
                                <span>{name}</span>
                              </label>
                            ))}
                          </div>
                        </section>
                        <section className="rounded-2xl border border-rose-200/15 bg-rose-200/[.025] p-4">
                          <h3 className="mb-1 flex items-center gap-2 font-semibold text-rose-200"><X className="h-4 w-4" />Таалагддаггүй хүмүүс</h3>
                          <p className="mb-3 text-xs text-ivory/55">Улаанаар харагдана, хүрдээр сугалагдахгүй.</p>
                          <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                            {participants.map(({ name }) => (
                              <label key={name} className="flex cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm transition hover:border-rose-200/15 hover:bg-white/[.04]">
                                <Checkbox checked={avoids.includes(name)} onCheckedChange={() => toggle(name, "avoids")} />
                                <span>{name}</span>
                              </label>
                            ))}
                          </div>
                        </section>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <p className="text-sm text-red-300" role="alert">{message}</p>
                        <div className="ml-auto flex gap-2">
                          <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Болих</Button>
                          <Button onClick={save} disabled={busy}>{busy ? "Хадгалж байна..." : "Хадгалаад үргэлжлүүлэх"}</Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

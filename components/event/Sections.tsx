"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Calendar as CalIcon, Clock, Copy, ExternalLink, MapPin } from "lucide-react";
import { EVENT, fmtMoney } from "@/config/event";
import locationImage from "@/lib/images/IMG_8801.JPG";
import { cn, hue, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import { CountdownTimer } from "@/components/animations/CountdownTimer";
import type { EventData } from "@/types";

const fade = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.7 } };
export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <motion.section {...fade} className="my-16 sm:my-24"><h2 className="mb-6 text-center font-serif text-3xl text-gold sm:text-5xl">{title}</h2>{children}</motion.section>
);

export function EventHero({ monitaButton }: { monitaButton?: React.ReactNode }) {
  return (
    <div className="flex min-h-[65svh] flex-col items-center justify-center gap-2 py-12 text-center sm:min-h-[80vh]">
      <p className="text-gold">Бүртгэл амжилттай! Таны оролцоо баталгаажлаа.</p>
      <h1 className="font-serif text-4xl text-gold drop-shadow-[0_0_30px_rgba(232,196,119,.4)] sm:text-7xl">Бидний шинэ жил</h1>
      <p className="max-w-md text-ivory/80">Найзуудтайгаа өнгөрүүлэх нэгэн мартагдашгүй үдэш.</p>
      <div className="mt-3 font-serif text-5xl text-snow sm:text-7xl">2026.12.04</div><p>12-р сарын 4–5</p>
      <CountdownTimer />
      {monitaButton && <div className="mt-5">{monitaButton}</div>}
    </div>);
}

export function EventTimeline({ activities }: { activities: EventData["activities"] }) {
  const items = [
    { icon: MapPin, t: "12-р сарын 4, Баасан гараг", h: "16:00", d: "Амралтын байрандаа байрлах" },
    ...activities.map((a) => ({ icon: Clock, t: a.title, h: a.time, d: "" })),
    { icon: CalIcon, t: "12-р сарын 5, Бямба гараг", h: "13:00", d: "Амралтын байраа хүлээлгэн өгөх" },
  ];
  return (
    <Section title="Хэзээ уулзах вэ?">
      <div className="mx-auto grid max-w-4xl items-start gap-5 md:grid-cols-[1fr_auto]">
        <div className="grid gap-3">
          {items.map((x, i) => (
            <motion.div key={i} {...fade} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[.035] p-4 shadow-lg shadow-black/10 sm:p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold"><x.icon className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-xl text-gold sm:text-2xl">{x.t}</h3>
                <b className="mt-1 inline-block text-ivory">{x.h}</b>
                {x.d && <p className="mt-1 text-sm text-ivory/70">{x.d}</p>}
              </div>
            </motion.div>))}
        </div>
        <Card className="mx-auto w-fit border-white/10 bg-[#0b1427]/70 p-1"><Calendar mode="range" defaultMonth={new Date(2026, 11)} selected={{ from: new Date(2026, 11, 4), to: new Date(2026, 11, 5) }} /></Card>
      </div>
    </Section>);
}

export function LocationPreview({ photos }: { photos: string[] }) {
  const L = EVENT.location;
  return (
    <Section title="Хаана?">
      <Card className="mx-auto max-w-3xl text-center">
        <Image src={locationImage} alt={L.name} priority sizes="(max-width: 768px) 100vw, 768px" className="mt-5 max-h-[560px] w-full rounded-md object-cover" />
        {photos.length > 0 && <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{photos.map((u) => <img key={u} src={u} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />)}</div>}
        <div className="mt-5 overflow-hidden rounded-md"><iframe title="map" loading="lazy" className="h-56 w-full border-0" src={`https://maps.google.com/maps?q=${L.lat},${L.lng}&z=15&output=embed`} /></div>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button asChild><a href={L.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin className="h-4 w-4" />Байршил харах</a></Button>
          <Button variant="outline" asChild><a href={L.facebookUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Амралтын газрын мэдээлэл</a></Button>
        </div>
      </Card>
    </Section>);
}

const Row = ({ a, b, strong }: { a: string; b: string; strong?: boolean }) => (<div className="flex justify-between gap-3 border-b border-gold/20 py-3"><span>{a}</span><b className={cn(strong && "text-gold")}>{b}</b></div>);
export function ExpenseBreakdown({ payment, other }: { payment: EventData["payment"]; other: number }) {
  const M = EVENT.money; const [copied, setCopied] = useState(false);
  return (
    <Section title="Баярын зардал">
      <div className="text-center"><div className="font-serif text-5xl text-gold sm:text-8xl">{fmtMoney(M.perPerson)}</div><p className="mt-1">Нэг хүний төлбөр</p><p className="text-sm text-ivory/70">Шинэ жилийн баярын нэг хүний төлөх нийт дүн.</p></div>
      <Card className="mx-auto mt-6 max-w-xl">
        <Row a="Амралтын байрны түрээс" b={fmtMoney(M.rent)} /><Row a="Барьцаа төлбөр" b={fmtMoney(M.deposit)} />
        <Row a="Байранд орох үед төлөх нийт дүн" b={fmtMoney(M.rent + M.deposit)} strong />
        {other > 0 && <Row a="Бусад зардал" b={fmtMoney(other)} />}
        <p className="my-3 text-sm leading-relaxed text-ivory/80">300,000₮-ийн барьцаа төлбөрийг амралтын байранд орохдоо төлнө. Байраа бүрэн бүтэн хүлээлгэн өгсний дараа барьцаа төлбөрийг буцаан авна.</p>
        <Row a="Нийт оролцогч" b={`${M.participants} хүн`} /><Row a="Нэг хүний төлбөр" b={fmtMoney(M.perPerson)} /><Row a="Нийт цуглуулах дүн" b={fmtMoney(M.perPerson * M.participants)} />
      </Card>
      {payment ? (
        <Card className="mx-auto mt-4 max-w-xl">
          <Row a="Банкны нэр" b={payment.bank} /><Row a="Дансны дугаар" b={payment.account} /><Row a="Данс эзэмшигч" b={payment.owner} /><Row a="Гүйлгээний утга" b={payment.memo} />
          <Row a="Төлбөр төлөх хугацаа" b={payment.due ? payment.due.replaceAll("-", ".") : "-"} />
          <Button size="sm" className="mt-3" onClick={() => { navigator.clipboard?.writeText(payment.account); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Copy className="h-4 w-4" />{copied ? "Хуулсан" : "Дансны дугаар хуулах"}</Button>
        </Card>) : <p className="mt-4 text-center text-ivory/70">Төлбөрийн дэлгэрэнгүй мэдээллийг удахгүй оруулна.</p>}
    </Section>);
}

export function ParticipantGrid({ list }: { list: EventData["participants"] }) {
  const c = list.filter((p) => p.confirmed).length, total = list.length || EVENT.money.participants;
  return (
    <Section title="Хамтдаа баярлах найзууд">
      <div className="text-center"><b className="font-serif text-4xl text-gold">{c}/{total}</b><p>Оролцоогоо баталгаажуулсан</p></div>
      <div className="mx-auto my-4 max-w-md"><Progress value={(c / total) * 100} /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {list.map((p, i) => (
          <motion.div key={p.name} {...fade} transition={{ delay: (i % 4) * 0.05, duration: 0.5 }}>
            <Card className="p-3 text-center text-sm">
              <i className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full font-serif text-2xl not-italic text-white" style={{ background: `hsl(${hue(p.name)} 40% 32%)` }}>{initials(p.name)}</i>
              {p.name}<small className={cn("mt-1 block text-[11px]", p.confirmed ? "text-gold" : "text-ivory/50")}>{p.confirmed ? "Баталгаажуулсан" : "Бүртгэл хүлээгдэж байна"}</small>
            </Card></motion.div>))}
      </div>
    </Section>);
}

export function DressCodeSection({ dress, personalDressCode }: { dress: EventData["dress"]; personalDressCode?: string | null }) {
  return (
    <Section title="Хувцаслалтын код">
      <p className="mb-4 text-center text-ivory/80">Танд зориулсан хувцаслалтын мэдээлэл.</p>
      {!dress ? (
        personalDressCode ? (
          <Card className="mx-auto max-w-2xl text-center">
            <h3 className="font-serif text-2xl text-gold">Танд зориулсан хувцасны код</h3>
            <p className="mt-3 text-lg">{personalDressCode}</p>
          </Card>
        ) : (
          <Card className="relative mx-auto max-w-xl overflow-hidden py-12 text-center"><div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-ivory/15 to-transparent" /><h3 className="font-serif text-3xl">Хувцаслалтын код удахгүй зарлагдана.</h3></Card>
        )
      ) : (
        <Card className="mx-auto max-w-2xl text-center">
          {dress.theme && <h3 className="font-serif text-4xl text-snow">{dress.theme}</h3>}
          {personalDressCode && <p className="mb-3 rounded-md border border-gold/30 bg-gold/10 p-3 text-gold">Таны хувцасны код: {personalDressCode}</p>}
          {dress.colors.length > 0 && <div className="my-4 flex flex-wrap justify-center gap-2">{dress.colors.map((c) => <span key={c} className="flex items-center gap-2 rounded-full border border-gold/30 px-3 py-1 text-sm"><i className="h-3 w-3 rounded-full border border-white/30" style={{ background: c }} />{c}</span>)}</div>}
          {dress.description && <p>{dress.description}</p>}{dress.clothing && <p className="mt-2 text-ivory/80">Хувцас: {dress.clothing}</p>}{dress.accessories && <p className="mt-1 text-ivory/80">Дагалдах зүйл: {dress.accessories}</p>}
          {dress.images.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{dress.images.map((u) => <img key={u} src={u} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-md object-cover" />)}</div>}
        </Card>)}
    </Section>);
}

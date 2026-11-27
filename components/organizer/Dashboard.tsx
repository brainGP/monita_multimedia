"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleHelp, Copy, Download, Mail, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/client";
import { EVENT, fmtMoney } from "@/config/event";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import type { Dress, Payment } from "@/types";

type P = { id: string; name: string; email: string | null; confirmed: boolean; paid: boolean; registeredAt: string | null; inviteStatus: string | null; revealed: boolean; wish: string | null; dressCode: string | null; monitaWants: string[]; monitaAvoids: string[]; gender: "woman" | "man" | "undisclosed" };
type D = { settings: any; participants: P[]; hasAssignments: boolean; assignmentMap: Record<string, string> | null; assignmentSpun: string[]; emailConfigured: boolean };
type Tab = "overview" | "people" | "program" | "dress" | "monita";

const emptyDress: Dress = { theme: "", colors: [], description: "", clothing: "", accessories: "", images: [] };
const emptyPay: Payment = { bank: "", account: "", owner: "", memo: "", due: null };
export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [d, setD] = useState<D | null>(null);
  const [tab, setTab] = useState<Tab>("monita");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "reg" | "unreg">("all");
  const [msg, setMsg] = useState("");
  const [links, setLinks] = useState<{ name: string; link: string }[]>([]);
  const [dress, setDress] = useState<Dress>(emptyDress);
  const [pay, setPay] = useState<Payment>(emptyPay);
  const [newName, setNewName] = useState("");
  const [note, setNote] = useState("");
  const [act, setAct] = useState({ time: "", title: "" });
  const [other, setOther] = useState(0);
  const [refunded, setRefunded] = useState(0);
  const [draftMap, setDraftMap] = useState<Record<string, string>>({});
  const [dlg, setDlg] = useState<{ text: string; run: () => void } | null>(null);
  const [selectedReceiver, setSelectedReceiver] = useState("");
  const [sendingParticipant, setSendingParticipant] = useState("");
  const [sendingDetails, setSendingDetails] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api<D>("/api/admin/data");
      setD(r);
      setDress({ ...emptyDress, ...r.settings.dress });
      setPay({ ...emptyPay, ...(r.settings.payment ?? {}) });
      setOther(r.settings.otherExpenses);
      setRefunded(r.settings.depositRefunded);
      setDraftMap(r.assignmentMap ?? {});
    } catch (e: any) {
      if (/Эрх/.test(e.message)) onLogout();
      else setMsg(e.message);
    }
  }, [onLogout]);

  useEffect(() => { load(); }, [load]);
  const run = async (fn: () => Promise<any>, okMsg = "Хадгаллаа.") => {
    try { const r = await fn(); setMsg(okMsg); await load(); return r; } catch (e: any) { setMsg(e.message); }
  };
  const put = (body: object, m?: string) => run(() => api("/api/admin/settings", { method: "PUT", body }), m);
  const ask = (text: string, fn: () => void) => setDlg({ text, run: fn });

  const rows = useMemo(() => (d?.participants ?? []).filter((p) =>
    (!q || (p.name + (p.email ?? "") + (p.wish ?? "")).toLowerCase().includes(q.toLowerCase())) &&
    (filter === "all" || (filter === "reg") === !!p.email)
  ), [d, q, filter]);

  if (!d) return <p className="py-20 text-center">Ачаалж байна...</p>;
  const s = d.settings;
  const ps = d.participants;
  const total = EVENT.money.perPerson * ps.length;
  const reg = ps.filter((p) => p.email).length;
  const conf = ps.filter((p) => p.confirmed).length;
  const paid = ps.filter((p) => p.paid).length;
  const rev = ps.filter((p) => p.revealed).length;
  const sent = ps.filter((p) => p.inviteStatus === "sent").length;
  const collected = paid * EVENT.money.perPerson;
  const Tog = ({ k, on, off }: { k: string; on: string; off: string }) => (
    <Button size="sm" variant={s[k] ? "default" : "outline"} onClick={() => put({ [k]: !s[k] })}>{s[k] ? on : off}</Button>
  );

  const copyEmails = () => navigator.clipboard?.writeText(ps.filter((p) => p.email).map((p) => p.email).join(", "));
  const assignedNames = Object.values(draftMap);
  const availableReceivers = ps.filter((person) => !assignedNames.includes(person.name));
  const spunNames = new Set(d.assignmentSpun ?? []);
  const assignmentComplete = ps.length >= 3 &&
    Object.keys(draftMap).length === ps.length &&
    assignedNames.length === ps.length &&
    new Set(assignedNames).size === ps.length &&
    ps.every((p) => draftMap[p.name] && draftMap[p.name] !== p.name);
  const savedMap = d.assignmentMap ?? {};
  const savedReceivers = Object.values(savedMap);
  const savedAssignmentsComplete = d.hasAssignments &&
    Object.keys(savedMap).length === ps.length &&
    new Set(savedReceivers).size === ps.length &&
    ps.every((p) => savedMap[p.name] && savedMap[p.name] !== p.name && ps.some((other) => other.name === savedMap[p.name]));
  const draftMatchesSaved = ps.every((person) => draftMap[person.name] === savedMap[person.name]) &&
    Object.keys(draftMap).length === Object.keys(savedMap).length;
  const missingEmails = ps.filter((p) => !p.email);
  const missingDressCodes = ps.filter((p) => !p.dressCode?.trim());
  const detailsReady = d.emailConfigured && savedAssignmentsComplete && draftMatchesSaved &&
    missingEmails.length === 0 && missingDressCodes.length === 0 && !!s.dress.colors?.length;

  const sendFinalDetails = async () => {
    setSendingDetails(true);
    setMsg("Хувийн мэдээлэлтэй имэйл илгээж байна...");
    try {
      const result = await api<{ sent: number; failed: number; total: number; failedNames: string[] }>("/api/admin/event-details", { method: "POST", body: {} });
      await load();
      setMsg(result.failed
        ? `Илгээсэн: ${result.sent}/${result.total}. Илгээгдээгүй: ${result.failedNames.join(", ")}`
        : `${result.sent} оролцогчид хувийн мэдээллийг амжилттай илгээлээ.`);
    } catch (error: any) {
      setMsg(error.message);
    } finally {
      setSendingDetails(false);
    }
  };

  const sendParticipantDetails = async (person: P) => {
    setSendingParticipant(person.name);
    setMsg(`${person.name}-д имэйл илгээж байна...`);
    try {
      const result = await api<{ sent: number; failed: number }>("/api/admin/event-details", { method: "POST", body: { participantId: person.id } });
      setMsg(result.failed
        ? `${person.name}-д имэйл илгээж чадсангүй.`
        : `${person.name}-д хувийн мэдээллийг имэйлээр илгээлээ.`);
    } catch (error: any) {
      setMsg(`${person.name}-д имэйл илгээж чадсангүй: ${error.message}`);
    } finally {
      setSendingParticipant("");
    }
  };

  const assignReceiver = (giver: string, receiver: string) => {
    if (spunNames.has(giver) || giver === receiver) return;
    setDraftMap((current) => {
      if (Object.entries(current).some(([owner, assigned]) => owner !== giver && assigned === receiver)) return current;
      return { ...current, [giver]: receiver };
    });
    setSelectedReceiver("");
  };

  const clearAssignment = (giver: string) => {
    if (spunNames.has(giver)) return;
    setDraftMap((current) => {
      const next = { ...current };
      delete next[giver];
      return next;
    });
  };

  const saveAssignments = () => run(
    () => api("/api/admin/assignments", { body: { map: draftMap } }),
    assignmentComplete ? "Бүх Монита хослол хадгалагдлаа." : "Одоогийн хослолууд хадгалагдлаа.",
  );

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-xs uppercase tracking-[0.22em] text-gold/70">Шинэ Жил 2027</p><h1 className="font-serif text-4xl text-gold">Зохион байгуулагч</h1></div>
        <div className="flex items-center gap-2"><Button size="sm" variant="outline" onClick={() => api("/api/admin/login", { method: "DELETE" }).then(onLogout)}>Гарах</Button></div>
      </div>
      {msg && <p className="rounded-md border border-gold/20 bg-gold/10 p-3 text-sm" role="status">{msg}</p>}

      <div className="sticky top-2 z-20 flex gap-1 overflow-x-auto rounded-xl border border-gold/20 bg-[#080f20]/95 p-1 backdrop-blur">
        {([
          ["overview", "Тойм"], ["people", "Оролцогчид"], ["program", "Хөтөлбөр"], ["dress", "Хувцас"], ["monita", "Оролцогчид · Монита"]
        ] as [Tab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm ${tab === key ? "bg-gold text-navy" : "text-gold hover:bg-gold/10"}`}>{label}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              ["Нийт оролцогч", ps.length], ["Бүртгүүлсэн", reg], ["Баталгаажсан", conf], ["Төлсөн", paid], ["Урилга илгээсэн", sent], ["Монита тодруулсан", rev]
            ] as [string, number][]).map(([label, value]) => (
              <Card key={label} className="p-4"><b className="block font-serif text-3xl text-gold">{value}</b><span className="text-xs text-ivory/70">{label}</span></Card>
            ))}
          </div>
          <Card>
            <h3 className="mb-3 font-serif text-2xl text-gold">Санхүүгийн тойм</h3>
            {([
              ["Нийт цуглуулах", total], ["Цугларсан", collected], ["Үлдэгдэл", total - collected], ["Амралтын байрны түрээс", EVENT.money.rent], ["Барьцаа", EVENT.money.deposit], ["Бусад зардал", s.otherExpenses]
            ] as [string, number][]).map(([label, value]) => <div key={label} className="flex justify-between border-b border-gold/15 py-2 text-sm"><span>{label}</span><b>{fmtMoney(value)}</b></div>)}
            <div className="mt-3 grid grid-cols-2 gap-2"><div><Label>Бусад зардал</Label><Input type="number" value={other} onChange={(e) => setOther(+e.target.value)} /></div><div><Label>Буцааж авсан</Label><Input type="number" value={refunded} onChange={(e) => setRefunded(+e.target.value)} /></div></div>
            <Button size="sm" className="mt-3" onClick={() => put({ otherExpenses: other, depositRefunded: refunded })}>Хадгалах</Button>
          </Card>
          <Card className="lg:col-span-2"><h3 className="mb-3 font-serif text-2xl text-gold">Хурдан үйлдэл</h3><div className="flex flex-wrap gap-2">
            <Tog k="registrationOpen" on="Бүртгэл нээлттэй" off="Бүртгэл хаалттай" />
            <Button size="sm" variant={s.dressPublished ? "default" : "outline"} onClick={() => put({ dressPublished: !s.dressPublished }, s.dressPublished ? "Хувцасны мэдээллийг нуув." : "Хувцасны мэдээллийг илгээв.")}>
              {s.dressPublished ? "Хувцасны мэдээлэл нуух" : "Хувцасны мэдээлэл илгээх"}
            </Button>
            <Button size="sm" onClick={() => ask(`Бүх оролцогчид хувийн урилгын холбоос үүсгэж, ${d.emailConfigured ? "имэйл илгээнэ" : "энд холбоос харуулна"}. Үргэлжлүүлэх үү?`, () => run(async () => {
              const r = await api<any>("/api/admin/invitations", { method: "POST", body: {} }); setLinks(r.links); setMsg(r.emailed ? `Илгээсэн: ${r.sent}, амжилтгүй: ${r.failed}` : "Имэйл илгээгдээгүй.");
            }))}>{s.invitationsPublished ? "Урилгыг дахин илгээх" : "Урилга нийтлэх ба илгээх"}</Button>
          </div>{links.length > 0 && <div className="mt-3 max-h-52 overflow-auto rounded-md bg-navy/60 p-3 text-xs">{links.map((l) => <p key={l.name} className="break-all">{l.name}: {l.link}</p>)}</div>}</Card>
        </div>
      )}

      {tab === "people" && (
        <Card>
          <div className="mb-4 flex flex-wrap gap-2">
            <Input className="max-w-[220px]" placeholder="Нэр, имэйл, хүсэлтээр хайх" value={q} onChange={(e) => setQ(e.target.value)} />
            {(["all", "reg", "unreg"] as const).map((f) => <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{{ all: "Бүгд", reg: "Бүртгүүлсэн", unreg: "Бүртгүүлээгүй" }[f]}</Button>)}
            <Button size="sm" variant="outline" onClick={copyEmails}><Copy className="h-4 w-4" />Имэйл хуулах</Button>
            <Button size="sm" variant="outline" asChild><a href="/api/admin/export"><Download className="h-4 w-4" />CSV</a></Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gold"><tr>{["Нэр", "Имэйл", "Монита хүсэлт", "Үйлдэл"].map((h) => <th key={h} className="whitespace-nowrap p-2">{h}</th>)}</tr></thead>
              <tbody>{rows.map((p) => <tr key={p.id} className="border-t border-gold/15">
                <td className="whitespace-nowrap p-2 font-semibold">{p.name}</td>
                <td className="p-2"><Input className="h-9 min-w-[180px]" defaultValue={p.email ?? ""} onBlur={(e) => e.target.value.trim().toLowerCase() !== (p.email ?? "") && run(() => api("/api/admin/participants", { method: "PATCH", body: { id: p.id, email: e.target.value.trim() } }))} /></td>
                <td className="p-2"><div className="min-w-[220px] space-y-1">
                  {p.monitaWants.length > 0 && <p className="text-xs text-gold">Хүсэж буй: {p.monitaWants.join(", ")}</p>}
                  {p.monitaAvoids.length > 0 && <p className="text-xs text-rose-200">Хүсэхгүй: {p.monitaAvoids.join(", ")}</p>}
                  {!p.monitaWants.length && !p.monitaAvoids.length && <span className="text-xs text-ivory/50">Сонголт хийгээгүй</span>}
                </div></td>
                <td className="p-2"><button aria-label="Устгах" onClick={() => ask(`«${p.name}»-г устгах уу?`, () => run(() => api("/api/admin/participants", { method: "DELETE", body: { id: p.id } }), "Устгагдлаа."))}><Trash2 className="h-4 w-4" /></button></td>
              </tr>)}</tbody>
            </table>
          </div>
          <div className="mt-4 flex gap-2"><Input className="max-w-[240px]" placeholder="Шинэ оролцогчийн нэр" value={newName} onChange={(e) => setNewName(e.target.value)} /><Button size="sm" onClick={() => newName.trim() && run(() => api("/api/admin/participants", { body: { name: newName } }), "Нэмлээ.").then(() => setNewName(""))}><Plus className="h-4 w-4" />Нэмэх</Button></div>
        </Card>
      )}

      {tab === "program" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card><h3 className="mb-3 font-serif text-2xl text-gold">Зарлал ба хөтөлбөр</h3>
            <div className="flex gap-2"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Шинэ зарлал" /><Button size="sm" onClick={() => note.trim() && put({ announcements: [{ id: crypto.randomUUID(), text: note.trim(), at: new Date().toISOString() }, ...s.announcements] }).then(() => setNote(""))}><Plus /></Button></div>
            {s.announcements.map((a: any) => <div key={a.id} className="mt-2 flex justify-between gap-2 border-b border-gold/15 py-2 text-sm"><span>{a.text}</span><button onClick={() => put({ announcements: s.announcements.filter((x: any) => x.id !== a.id) })}><Trash2 className="h-4 w-4" /></button></div>)}
            <div className="mt-5 flex gap-2"><Input className="w-28" value={act.time} onChange={(e) => setAct({ ...act, time: e.target.value })} placeholder="20:00" /><Input value={act.title} onChange={(e) => setAct({ ...act, title: e.target.value })} placeholder="Үйл ажиллагаа" /><Button size="sm" onClick={() => act.title.trim() && put({ activities: [...s.activities, { id: crypto.randomUUID(), ...act }] }).then(() => setAct({ time: "", title: "" }))}><Plus /></Button></div>
            {s.activities.map((a: any) => <div key={a.id} className="mt-2 flex justify-between text-sm"><span>{a.time} — {a.title}</span><button onClick={() => put({ activities: s.activities.filter((x: any) => x.id !== a.id) })}><Trash2 className="h-4 w-4" /></button></div>)}
          </Card>
          <Card><h3 className="mb-3 font-serif text-2xl text-gold">Амралтын газрын зураг</h3><Label>Мөр бүрт нэг URL</Label><Textarea defaultValue={s.photos.join("\n")} onBlur={(e) => put({ photos: e.target.value.split("\n").map((x: string) => x.trim()).filter(Boolean) })} />
            <h3 className="mt-6 mb-3 font-serif text-2xl text-gold">Төлбөрийн мэдээлэл</h3>
            <div className="grid gap-2 sm:grid-cols-2">{([["bank", "Банк"], ["account", "Данс"], ["owner", "Эзэмшигч"], ["memo", "Гүйлгээний утга"]] as const).map(([k, l]) => <div key={k}><Label>{l}</Label><Input value={pay[k]} onChange={(e) => setPay({ ...pay, [k]: e.target.value })} /></div>)}</div>
            <div className="mt-2"><Label>Төлбөр төлөх хугацаа</Label><DatePicker value={pay.due} onChange={(due) => setPay({ ...pay, due })} /></div>
            <Button size="sm" className="mt-3" onClick={() => put({ payment: pay })}>Нийтлэх</Button>
          </Card>
        </div>
      )}

      {tab === "dress" && (
        <div className="space-y-4">
        <Card><h3 className="mb-4 font-serif text-2xl text-gold">Нийт хувцаслалтын код</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div><Label>Сэдэв</Label><Input value={dress.theme} onChange={(e) => setDress({ ...dress, theme: e.target.value })} /></div>
            <div><Label>Өнгөнүүд (таслалаар)</Label><Input value={dress.colors.join(", ")} onChange={(e) => setDress({ ...dress, colors: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></div>
            <div className="md:col-span-2"><Label>Тайлбар</Label><Textarea value={dress.description} onChange={(e) => setDress({ ...dress, description: e.target.value })} /></div>
            <div><Label>Хувцасны зөвлөмж</Label><Input value={dress.clothing} onChange={(e) => setDress({ ...dress, clothing: e.target.value })} /></div>
            <div><Label>Дагалдах зүйл</Label><Input value={dress.accessories} onChange={(e) => setDress({ ...dress, accessories: e.target.value })} /></div>
            <div className="md:col-span-2"><Label>Зургийн холбоосууд</Label><Textarea value={dress.images.join("\n")} onChange={(e) => setDress({ ...dress, images: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} /></div>
          </div>
          <Button size="sm" className="mt-4" onClick={() => put({ dress })}>Хадгалах</Button>
        </Card>
        <Card>
          <h3 className="mb-1 font-serif text-2xl text-gold">Хүн бүрт хувцасны код өгөх</h3>
          <p className="mb-4 text-sm text-ivory/70">Оролцогч бүрийн хувийн хувцасны кодыг оруулаад зарлана.</p>
          <div className="space-y-3">
            {ps.map((p) => <div key={p.id} className="grid items-center gap-2 sm:grid-cols-[minmax(140px,.7fr)_1.3fr]">
              <Label htmlFor={`dress-${p.id}`}>{p.name}</Label>
              <Input id={`dress-${p.id}`} defaultValue={p.dressCode ?? ""} placeholder="Энэ хүнд өгөх хувцасны код" onBlur={(e) => {
                if (e.target.value.trim() !== (p.dressCode ?? "")) {
                  run(() => api("/api/admin/participants", { method: "PATCH", body: { id: p.id, dressCode: e.target.value.trim() } }), `${p.name}-ийн хувцасны код хадгалагдлаа.`);
                }
              }} />
            </div>)}
          </div>
          <Button size="sm" className="mt-4" variant={s.dressPublished ? "default" : "outline"} onClick={() => ask(s.dressPublished ? "Хувцасны мэдээллийг түр нуух уу?" : "Хувцасны мэдээллийг оролцогчдод илгээх үү?", () => put({ dressPublished: !s.dressPublished }, s.dressPublished ? "Хувцасны мэдээллийг нуув." : "Хувцасны мэдээллийг илгээв."))}>{s.dressPublished ? "Хувцасны мэдээлэл нуух" : "Хувцасны мэдээлэл илгээх"}</Button>
        </Card>
        </div>
      )}

      {tab === "monita" && (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-gold">Оролцогчид ба Монита хослол</h2>
                <p className="mt-1 text-sm text-ivory/70">Хүсэлтийг харж, нэрсийг чирэх эсвэл сонгоод оролцогч дээр тавина.</p>
                <p className="mt-1 text-xs text-ivory/50">Хадгалсан оноолт: {Object.keys(savedMap).length}/{ps.length}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={s.monitaWheelOpen ? "default" : "outline"}
                  disabled={s.monitaReleased || (!s.monitaWheelOpen && !draftMatchesSaved)}
                  onClick={() => put({ monitaWheelOpen: !s.monitaWheelOpen }, s.monitaWheelOpen ? "Оролцогчдын хүрд хаагдлаа." : "Оролцогчдын хүрд нээгдлээ.")}
                >
                  {s.monitaWheelOpen ? "Оролцогчдын хүрдийг хаах" : "Оролцогчдод хүрд нээх"}
                </Button>
                <Button
                  size="sm"
                  disabled={!savedAssignmentsComplete}
                  onClick={() => ask(
                    s.monitaReleased ? "Монитаг оролцогчдоос нуух уу?" : "Бүх оролцогчид өөрийн Монита-г харуулах уу?",
                    () => put({ monitaReleased: !s.monitaReleased }, s.monitaReleased ? "Монита нуусан." : "Монита оролцогчдод нээгдлээ."),
                  )}
                >
                  {s.monitaReleased ? "Монита нуух" : "Монита-г нээх"}
                </Button>
              </div>
            </div>
            {!draftMatchesSaved && !s.monitaWheelOpen && <p className="mt-3 text-xs text-amber-200">Хүрд нээхээс өмнө өөрчлөгдсөн хослолыг хадгална уу.</p>}
          </Card>

          {ps.length > 0 ? (
            <>
              <Card>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl text-gold">Сонгож болох хүмүүс</h3>
                    <p className="text-xs text-ivory/60">Нэг хүнийг оноосны дараа энэ жагсаалтаас автоматаар хасна.</p>
                  </div>
                  {selectedReceiver && (
                    <button className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold" onClick={() => setSelectedReceiver("")}>
                      Сонгосон: {selectedReceiver} · цуцлах
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableReceivers.map((person) => (
                    <button
                      key={person.name}
                      type="button"
                      draggable={!s.monitaReleased}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", person.name);
                        event.dataTransfer.effectAllowed = "move";
                      }}
                      onClick={() => setSelectedReceiver(selectedReceiver === person.name ? "" : person.name)}
                      className={`cursor-grab rounded-full border px-3 py-2 text-sm transition active:cursor-grabbing ${
                        selectedReceiver === person.name ? "border-gold bg-gold text-navy" : "border-gold/20 bg-white/[.04] text-ivory hover:border-gold/50"
                      }`}
                    >
                      {person.name}
                    </button>
                  ))}
                  {!availableReceivers.length && <p className="text-sm text-ivory/60">Боломжтой хүн үлдсэнгүй.</p>}
                </div>
              </Card>

              <div className="grid gap-3 md:grid-cols-2">
                {ps.map((giver) => {
                  const saved = savedMap[giver.name] === draftMap[giver.name] && !!savedMap[giver.name];
                  const canSend = d.emailConfigured && !!giver.email && !!giver.dressCode?.trim() &&
                    !!s.dress.colors?.length && saved && !sendingParticipant;
                  return (
                    <Card key={giver.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-gold">{giver.name}</h3>
                          {giver.email && <p className="mt-1 text-xs text-ivory/50">{giver.email}</p>}
                        </div>
                        {spunNames.has(giver.name) && <span className="rounded-full bg-gold/10 px-2 py-1 text-[11px] text-gold">Хүрдээр сонгосон</span>}
                      </div>
                      <div className="mt-3 space-y-1 text-xs">
                        <p className="text-gold">Хүсэж буй: {giver.monitaWants.length ? giver.monitaWants.join(", ") : "Сонголтгүй"}</p>
                        <p className="text-rose-200">Хүсэхгүй: {giver.monitaAvoids.length ? giver.monitaAvoids.join(", ") : "Сонголтгүй"}</p>
                      </div>
                      <div
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                          event.preventDefault();
                          assignReceiver(giver.name, event.dataTransfer.getData("text/plain"));
                        }}
                        className={`mt-4 rounded-xl border border-dashed p-3 transition ${
                          selectedReceiver && !spunNames.has(giver.name) ? "border-gold/60 bg-gold/[.06]" : "border-white/15 bg-white/[.025]"
                        }`}
                      >
                        {draftMap[giver.name] ? (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm">Монита: <b className="text-gold">{draftMap[giver.name]}</b></span>
                            {!spunNames.has(giver.name) && (
                              <button type="button" aria-label={`${giver.name}-ийн хослолыг арилгах`} onClick={() => clearAssignment(giver.name)} className="rounded-full p-1 text-ivory/60 hover:bg-white/10 hover:text-white">
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={s.monitaReleased || spunNames.has(giver.name)}
                            onClick={() => selectedReceiver && assignReceiver(giver.name, selectedReceiver)}
                            className="w-full py-1 text-left text-sm text-ivory/55 disabled:cursor-not-allowed"
                          >
                            {spunNames.has(giver.name) ? "Оролцогч хүрдээрээ сонгоно" : selectedReceiver ? `${selectedReceiver}-ийг энд оноох` : "Нэрийг энд чирэх эсвэл эхлээд нэр сонгох"}
                          </button>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        disabled={!canSend}
                        onClick={() => void sendParticipantDetails(giver)}
                      >
                        <Mail className="h-4 w-4" />
                        {sendingParticipant === giver.name ? "Илгээж байна..." : "Зөвхөн энэ хүнд имэйл илгээх"}
                      </Button>
                    </Card>
                  );
                })}
              </div>

              <Card className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ivory/70">
                  {assignmentComplete ? "Бүх оролцогчийн хослол бэлэн." : `${Object.keys(draftMap).length}/${ps.length} хослол сонгосон.`}
                </p>
                <Button size="sm" disabled={!Object.keys(draftMap).length || s.monitaReleased} onClick={() => void saveAssignments()}>
                  {assignmentComplete ? "Бүх хослолыг хадгалах" : "Одоогийн хослолыг хадгалах"}
                </Button>
              </Card>

              <Card className="flex flex-wrap items-center justify-between gap-4 border-gold/25">
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-xl text-gold">Хувийн мэдээлэл имэйлээр илгээх</h3>
                  <p className="mt-1 text-sm text-ivory/70">Нэг оролцогчид дангаар нь эсвэл бүх хүнд шинэчилсэн мэдээллийг илгээнэ.</p>
                  {!draftMatchesSaved && <p className="mt-1 text-xs text-amber-200">Имэйл илгээхийн өмнө өөрчлөгдсөн хослолыг хадгална уу.</p>}
                  {!d.emailConfigured && <p className="mt-2 text-xs text-rose-200">Имэйл илгээх тохиргоо хийгдээгүй байна.</p>}
                  {missingEmails.length > 0 && <p className="mt-1 text-xs text-amber-200">Имэйл хаяг дутуу: {missingEmails.length}</p>}
                  {missingDressCodes.length > 0 && <p className="mt-1 text-xs text-amber-200">Хувийн хувцасны код дутуу: {missingDressCodes.length}</p>}
                  {!s.dress.colors?.length && <p className="mt-1 text-xs text-amber-200">Хувцасны өнгийг эхлээд тохируулна уу.</p>}
                  {!savedAssignmentsComplete && <p className="mt-1 text-xs text-amber-200">Бүгдэд илгээхийн өмнө бүх хослолыг хадгална уу.</p>}
                </div>
                <Button
                  size="sm"
                  disabled={!detailsReady || sendingDetails}
                  onClick={() => ask(`${ps.length} оролцогчид шинэчилсэн хувийн мэдээллийг имэйлээр илгээх үү?`, () => { void sendFinalDetails(); })}
                >
                  <Mail className="h-4 w-4" />{sendingDetails ? "Илгээж байна..." : "Бүгдэд илгээх / шинэчлэх"}
                </Button>
              </Card>
            </>
          ) : <Card><p className="text-ivory/70">Оролцогч байхгүй байна.</p></Card>}
        </div>
      )}

      <AnimatePresence>
        {dlg && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#030711]/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setDlg(null); }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-confirm-title"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="w-full max-w-md"
            >
              <Card className="overflow-hidden border-gold/25 bg-[#0b1427]/95 p-0 shadow-[0_30px_100px_rgba(0,0,0,.65)]">
                <div className="flex items-start gap-4 bg-gradient-to-br from-gold/[.12] to-transparent p-5 sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold"><CircleHelp className="h-5 w-5" /></span>
                  <div className="flex-1">
                    <h2 id="dashboard-confirm-title" className="font-serif text-2xl text-gold">Үйлдлийг баталгаажуулах</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/75">{dlg.text}</p>
                  </div>
                  <Button size="icon" variant="ghost" aria-label="Цонх хаах" onClick={() => setDlg(null)}><X className="h-4 w-4" /></Button>
                </div>
                <div className="flex justify-end gap-2 border-t border-white/10 p-4">
                  <Button size="sm" variant="outline" onClick={() => setDlg(null)}>Болих</Button>
                  <Button size="sm" onClick={() => { const action = dlg.run; setDlg(null); action(); }}>Үргэлжлүүлэх</Button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

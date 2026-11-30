"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/client";
import { EVENT } from "@/config/event";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/event/Skeleton";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import type { Dress, Payment } from "@/types";
import type { SettingsDoc } from "@/lib/db";

type Participant = {
  id: string;
  name: string;
  email: string | null;
  confirmed: boolean;
  paid: boolean;
  registeredAt: string | null;
  inviteStatus: string | null;
  revealed: boolean;
  wish: string | null;
  dressCode: string | null;
  monitaWants: string[];
  monitaAvoids: string[];
  gender: "woman" | "man" | "undisclosed";
};

type DashboardData = {
  settings: SettingsDoc;
  participants: Participant[];
  hasAssignments: boolean;
  assignmentMap: Record<string, string> | null;
  assignmentSpun: string[];
  emailConfigured: boolean;
};

type Tab = "overview" | "people" | "monita" | "communications" | "dress" | "program";
type Notice = { text: string; tone: "success" | "error" };

const navigation: { key: Tab; label: string; caption: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Хянах самбар", caption: "Бэлтгэлийн тойм", icon: LayoutDashboard },
  { key: "people", label: "Оролцогчид", caption: "Нэрс ба сонголт", icon: Users },
  { key: "monita", label: "Монита хослол", caption: "Оноолт удирдах", icon: Sparkles },
  { key: "communications", label: "Илгээлт", caption: "Урилга ба имэйл", icon: Send },
  { key: "dress", label: "Хувцаслалт", caption: "Нийт ба хувийн код", icon: BadgeCheck },
  { key: "program", label: "Арга хэмжээ", caption: "Хөтөлбөр ба мэдээлэл", icon: CalendarDays },
];

const titles: Record<Tab, { title: string; description: string }> = {
  overview: { title: "Бэлтгэлийн тойм", description: "Арга хэмжээний явцыг нэг дороос хараад дараагийн ажлаа сонгоорой." },
  people: { title: "Оролцогчид", description: "Имэйл болон оролцогчдын Монита хүсэлтийг удирдана." },
  monita: { title: "Монита хослол", description: "Хүсэлтийг харж, нэрсийг сонгох эсвэл чирж хослуулна." },
  communications: { title: "Урилга ба илгээлт", description: "Хувийн холбоос, арга хэмжээний мэдээллийг нэг газраас илгээнэ." },
  dress: { title: "Хувцаслалтын мэдээлэл", description: "Нийт хувцаслалтын код болон хүн бүрийн хувийн кодыг тохируулна." },
  program: { title: "Арга хэмжээний мэдээлэл", description: "Зарлал, хөтөлбөр, зураг болон төлбөрийн мэдээллээ засна." },
};

const emptyDress: Dress = { theme: "", colors: [], description: "", clothing: "", accessories: "", images: [] };
const emptyPay: Payment = { bank: "", account: "", owner: "", memo: "", due: null };
const eventDate = new Intl.DateTimeFormat("mn-MN", {
  dateStyle: "long",
  timeZone: "Asia/Ulaanbaatar",
}).format(new Date(EVENT.startISO));

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-white/10"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div className="h-full rounded-full bg-gradient-to-r from-[#f3d58f] to-gold transition-[width]" style={{ width: `${value}%` }} />
    </div>
  );
}

function DashboardLoadingSkeleton() {
  return (
    <div role="status" aria-label="Зохион байгуулагчийн мэдээлэл ачаалж байна" aria-busy="true" className="mx-auto max-w-[1500px] space-y-6 pb-24">
      <span className="sr-only">Зохион байгуулагчийн мэдээлэл ачаалж байна</span>
      <div className="rounded-[1.75rem] border border-gold/20 bg-[#101a30] p-6">
        <div className="flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-2xl" /><div className="space-y-2"><Skeleton className="h-3 w-28" /><Skeleton className="h-8 w-56" /></div></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-5 w-40" />)}</div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-7">
        <aside className="hidden space-y-2 lg:block">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</aside>
        <div className="space-y-5">
          <div className="space-y-2"><Skeleton className="h-9 w-64" /><Skeleton className="h-4 w-80 max-w-full" /></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
          <Skeleton className="h-52 rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
        </div>
      </div>
    </div>
  );
}

function StateBadge({ children, ready = false }: { children: ReactNode; ready?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
      ready ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-200" : "border-amber-200/20 bg-amber-300/10 text-amber-100"
    }`}>
      {ready ? <Check className="h-3 w-3" /> : <CircleAlert className="h-3 w-3" />}
      {children}
    </span>
  );
}

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "email" | "missing">("all");
  const [recipientQuery, setRecipientQuery] = useState("");
  const [links, setLinks] = useState<{ name: string; link: string }[]>([]);
  const [dress, setDress] = useState<Dress>(emptyDress);
  const [pay, setPay] = useState<Payment>(emptyPay);
  const [photosText, setPhotosText] = useState("");
  const [newName, setNewName] = useState("");
  const [note, setNote] = useState("");
  const [activity, setActivity] = useState({ time: "", title: "" });
  const [draftMap, setDraftMap] = useState<Record<string, string>>({});
  const [dialog, setDialog] = useState<{ text: string; run: () => void } | null>(null);
  const [sendingParticipant, setSendingParticipant] = useState("");
  const [sendingInvitations, setSendingInvitations] = useState(false);
  const [sendingDetails, setSendingDetails] = useState(false);
  const [savingParticipant, setSavingParticipant] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await api<DashboardData>("/api/admin/data");
      setData(result);
      setDress({ ...emptyDress, ...result.settings.dress });
      setPay({ ...emptyPay, ...(result.settings.payment ?? {}) });
      setPhotosText(result.settings.photos.join("\n"));
      setDraftMap(result.assignmentMap ?? {});
      setLoadError("");
    } catch (error) {
      const message = errorMessage(error, "Мэдээлэл ачаалж чадсангүй.");
      if (message.includes("Эрх")) onLogout();
      else setLoadError(message);
    } finally {
      setInitialLoading(false);
    }
  }, [onLogout]);

  useEffect(() => { void load(); }, [load]);

  const notify = (text: string, tone: Notice["tone"] = "success") => setNotice({ text, tone });

  const run = async <T,>(fn: () => Promise<T>, successText = "Хадгаллаа."): Promise<T | undefined> => {
    try {
      const result = await fn();
      notify(successText);
      await load();
      return result;
    } catch (error) {
      notify(errorMessage(error, "Үйлдэл амжилтгүй боллоо."), "error");
      return undefined;
    }
  };

  const put = (body: object, successText?: string) =>
    run(() => api("/api/admin/settings", { method: "PUT", body }), successText);

  const ask = (text: string, action: () => void) => setDialog({ text, run: action });

  const rows = useMemo(() => (data?.participants ?? []).filter((person) => {
    const query = q.trim().toLowerCase();
    const searchText = [
      person.name,
      person.email ?? "",
      person.wish ?? "",
      ...person.monitaWants,
      ...person.monitaAvoids,
    ].join(" ").toLowerCase();
    return (!query || searchText.includes(query)) &&
      (filter === "all" || (filter === "email" ? !!person.email : !person.email));
  }), [data, filter, q]);

  if (initialLoading && !data) {
    return <DashboardLoadingSkeleton />;
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl py-20">
        <Card className="space-y-4 text-center">
          <CircleAlert className="mx-auto h-8 w-8 text-rose-200" />
          <h1 className="font-serif text-3xl text-gold">Хянах самбарыг нээж чадсангүй</h1>
          <p className="text-sm text-ivory/70">{loadError || "Холболтоо шалгаад дахин оролдоно уу."}</p>
          <Button onClick={() => { setInitialLoading(true); void load(); }}>Дахин ачаалах</Button>
        </Card>
      </div>
    );
  }

  const settings = data.settings;
  const participants = data.participants;
  const savedMap = data.assignmentMap ?? {};
  const savedReceivers = Object.values(savedMap);
  const spunNames = new Set(data.assignmentSpun);
  const emailCount = participants.filter((person) => person.email).length;
  const missingEmails = participants.filter((person) => !person.email);
  const missingDressCodes = participants.filter((person) => !person.dressCode?.trim());
  const invitationSentCount = participants.filter((person) => person.inviteStatus === "sent").length;
  const draftAssignmentCount = participants.filter((person) => !!draftMap[person.name]).length;
  const savedAssignmentsComplete = data.hasAssignments &&
    Object.keys(savedMap).length === participants.length &&
    savedReceivers.length === participants.length &&
    new Set(savedReceivers).size === participants.length &&
    participants.every((person) =>
      !!savedMap[person.name] &&
      savedMap[person.name] !== person.name &&
      participants.some((candidate) => candidate.name === savedMap[person.name]),
    );
  const draftAssignmentsComplete = participants.length >= 3 &&
    Object.keys(draftMap).length === participants.length &&
    participants.every((person) => !!draftMap[person.name] && draftMap[person.name] !== person.name) &&
    new Set(Object.values(draftMap)).size === participants.length;
  const draftMatchesSaved = participants.every((person) => draftMap[person.name] === savedMap[person.name]) &&
    Object.keys(draftMap).length === Object.keys(savedMap).length;
  const missingDressColors = !settings.dress.colors?.length;

  const canSendIndividual = (person: Participant) =>
    data.emailConfigured &&
    !!person.email &&
    !!person.dressCode?.trim() &&
    !missingDressColors &&
    !!savedMap[person.name] &&
    savedMap[person.name] !== person.name &&
    draftMap[person.name] === savedMap[person.name];

  const readyRecipientCount = participants.filter(canSendIndividual).length;
  const allDetailsReady = data.emailConfigured &&
    savedAssignmentsComplete &&
    draftMatchesSaved &&
    missingEmails.length === 0 &&
    missingDressCodes.length === 0 &&
    !missingDressColors;
  const assignedReceiverNames = new Set(Object.values(draftMap));
  const availableReceivers = participants.filter((person) => !assignedReceiverNames.has(person.name));
  const filteredRecipients = participants.filter((person) => {
    const query = recipientQuery.trim().toLowerCase();
    return !query || `${person.name} ${person.email ?? ""}`.toLowerCase().includes(query);
  });
  const savedAssignmentCount = Object.keys(savedMap).filter((name) => !!savedMap[name]).length;
  const checks = [
    { done: emailCount === participants.length && participants.length > 0, label: "Имэйл хаяг бүрэн" },
    { done: savedAssignmentsComplete && draftMatchesSaved, label: "Монита хослол хадгалсан" },
    { done: missingDressCodes.length === 0 && !missingDressColors, label: "Хувцаслалтын код бэлэн" },
    { done: data.emailConfigured, label: "Имэйл үйлчилгээ тохируулсан" },
  ];
  const preparationPercent = Math.round(checks.filter((check) => check.done).length / checks.length * 100);
  const currentPage = titles[tab];
  const inviteCandidates = participants.filter((person) => person.email);

  const sendFinalDetails = async () => {
    setSendingDetails(true);
    notify("Бүх оролцогчид хувийн мэдээллийг илгээж байна...");
    try {
      const result = await api<{ sent: number; failed: number; total: number; failedNames: string[] }>(
        "/api/admin/event-details",
        { method: "POST", body: {} },
      );
      await load();
      notify(result.failed
        ? `Илгээсэн ${result.sent}/${result.total}. Амжилтгүй: ${result.failedNames.join(", ")}`
        : `${result.sent} оролцогчид хувийн мэдээллийг илгээлээ.`);
    } catch (error) {
      notify(errorMessage(error, "Имэйл илгээхэд алдаа гарлаа."), "error");
    } finally {
      setSendingDetails(false);
    }
  };

  const sendParticipantDetails = async (person: Participant) => {
    setSendingParticipant(person.name);
    notify(`${person.name}-д имэйл илгээж байна...`);
    try {
      const result = await api<{ sent: number; failed: number }>(
        "/api/admin/event-details",
        { method: "POST", body: { participantId: person.id } },
      );
      notify(result.failed
        ? `${person.name}-д имэйл илгээж чадсангүй.`
        : `${person.name}-д хувийн мэдээллийг илгээлээ.`);
    } catch (error) {
      notify(`${person.name}-д имэйл илгээж чадсангүй: ${errorMessage(error, "Алдаа гарлаа.")}`, "error");
    } finally {
      setSendingParticipant("");
    }
  };

  const sendInvitations = async () => {
    setSendingInvitations(true);
    notify("Хувийн урилга бэлдэж байна...");
    try {
      const result = await api<{
        emailed: boolean;
        sent: number;
        failed: number;
        total: number;
        links: { name: string; link: string }[];
      }>("/api/admin/invitations", { method: "POST", body: {} });
      setLinks(result.links);
      await load();
      notify(result.emailed
        ? `Урилга илгээсэн ${result.sent}/${result.total}. Амжилтгүй: ${result.failed}.`
        : `${result.links.length} хувийн холбоос бэлэн боллоо. Имэйл тохиргоо хийгдээгүй тул гараар илгээнэ үү.`);
    } catch (error) {
      notify(errorMessage(error, "Урилга илгээж чадсангүй."), "error");
    } finally {
      setSendingInvitations(false);
    }
  };

  const addParticipant = async () => {
    const name = newName.trim();
    if (!name) return;
    try {
      const result = await api<{ resetCount: number }>("/api/admin/participants", { body: { name } });
      setNewName("");
      notify(`${name}-ийг оролцогчдын жагсаалтад нэмлээ.${result.resetCount ? ` ${result.resetCount} хүн хүрдээ дахин эргүүлнэ.` : ""}`);
      await load();
    } catch (error) {
      notify(errorMessage(error, "Оролцогч нэмэхэд алдаа гарлаа."), "error");
    }
  };

  const assignReceiver = (giver: string, receiver: string) => {
    if (settings.monitaReleased || spunNames.has(giver) || !receiver || giver === receiver) return;
    if (Object.entries(draftMap).some(([owner, assigned]) => owner !== giver && assigned === receiver)) {
      notify(`${receiver} аль хэдийн өөр оролцогчид оноогдсон байна.`, "error");
      return;
    }
    setDraftMap((current) => ({ ...current, [giver]: receiver }));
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
    draftAssignmentsComplete ? "Бүх Монита хослол хадгалагдлаа." : "Одоогийн хослолууд хадгалагдлаа.",
  );

  const copyToClipboard = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${label} хууллаа.`);
    } catch (error) {
      notify(`${label} хуулах боломжгүй: ${errorMessage(error, "Хөтчийн зөвшөөрлийг шалгана уу.")}`, "error");
    }
  };

  const logout = async () => {
    try {
      await api("/api/admin/login", { method: "DELETE" });
      onLogout();
    } catch (error) {
      notify(errorMessage(error, "Гарах үед алдаа гарлаа."), "error");
    }
  };

  const updateParticipantField = async (person: Participant, field: "email" | "dressCode", value: string) => {
    const normalized = field === "email" ? value.trim().toLowerCase() : value.trim();
    if (normalized === (field === "email" ? person.email ?? "" : person.dressCode ?? "")) return;
    setSavingParticipant(`${field}:${person.id}`);
    await run(
      () => api("/api/admin/participants", { method: "PATCH", body: { id: person.id, [field]: normalized } }),
      `${person.name}-ийн мэдээлэл хадгалагдлаа.`,
    );
    setSavingParticipant("");
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-24">
      <header className="overflow-hidden rounded-[1.75rem] border border-gold/20 bg-gradient-to-br from-[#172644] via-[#101a30] to-[#0b1325] shadow-[0_28px_90px_rgba(0,0,0,.32)]">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 font-serif text-2xl text-gold shadow-inner">M</div>
            <div>
              <p className="text-[11px] uppercase tracking-[.24em] text-gold/70">MONITA · 2027</p>
              <h1 className="mt-1 font-serif text-3xl text-ivory sm:text-4xl">Зохион байгуулагч</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`hidden rounded-full border px-3 py-1.5 text-xs sm:inline-flex ${
              settings.registrationOpen ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100" : "border-white/10 bg-white/5 text-ivory/60"
            }`}>
              {settings.registrationOpen ? "Бүртгэл нээлттэй" : "Бүртгэл хаалттай"}
            </span>
            <Button size="sm" variant="outline" onClick={() => void load()} aria-label="Мэдээлэл шинэчлэх">
              <RefreshCw className="h-4 w-4" />Шинэчлэх
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" />Гарах
            </Button>
          </div>
        </div>
        <div className="grid gap-3 border-t border-white/[.07] px-5 py-4 text-sm sm:grid-cols-3 sm:px-7">
          <div className="flex items-center gap-2 text-ivory/75"><CalendarDays className="h-4 w-4 text-gold" />{eventDate}</div>
          <div className="flex items-center gap-2 text-ivory/75"><MapPin className="h-4 w-4 text-gold" />{EVENT.location.name}</div>
          <div className="flex items-center gap-2 text-ivory/75"><Users className="h-4 w-4 text-gold" />{participants.length} оролцогч · {emailCount} имэйл бүртгэлтэй</div>
        </div>
      </header>

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            notice.tone === "error" ? "border-rose-300/20 bg-rose-400/10 text-rose-100" : "border-emerald-300/20 bg-emerald-400/[.08] text-emerald-100"
          }`}
        >
          <span className="flex items-start gap-2"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />{notice.text}</span>
          <button type="button" aria-label="Мэдэгдэл хаах" onClick={() => setNotice(null)}><X className="h-4 w-4 opacity-70" /></button>
        </div>
      )}
      {loadError && data && (
        <div role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          Мэдээллийг шинэчилж чадсангүй: {loadError}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-7">
        <aside className="space-y-3">
          <Card className="hidden p-2 lg:sticky lg:top-4 lg:block">
            <p className="px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[.2em] text-ivory/40">Удирдлага</p>
            <nav aria-label="Зохион байгуулагчийн цэс" className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setTab(item.key)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                      active ? "bg-gold text-[#2a1d05] shadow-[0_8px_24px_rgba(232,196,119,.14)]" : "text-ivory/75 hover:bg-white/[.06] hover:text-ivory"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#2a1d05]" : "text-gold"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span className={`mt-0.5 block text-[10px] ${active ? "text-[#55431e]/80" : "text-ivory/45"}`}>{item.caption}</span>
                    </span>
                    {active && <ChevronRight className="h-4 w-4" />}
                  </button>
                );
              })}
            </nav>
          </Card>

          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Зохион байгуулагчийн цэс">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={tab === item.key ? "page" : undefined}
                  onClick={() => setTab(item.key)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                    tab === item.key ? "border-gold bg-gold text-[#2a1d05]" : "border-gold/20 bg-[#0b1427]/80 text-ivory/75"
                  }`}
                >
                  <Icon className="h-4 w-4" />{item.label}
                </button>
              );
            })}
          </div>

        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-gold/65">ЗОХИОН БАЙГУУЛАЛТ</p>
              <h2 className="mt-1 font-serif text-3xl text-gold">{currentPage.title}</h2>
              <p className="mt-1 max-w-2xl text-sm text-ivory/60">{currentPage.description}</p>
            </div>
            {tab === "overview" && (
              <Button size="sm" onClick={() => setTab("communications")}><Send className="h-4 w-4" />Илгээлт рүү очих</Button>
            )}
          </div>

          {tab === "overview" && (
            <div className="space-y-4">
              <Card className="relative overflow-hidden border-gold/25 p-0">
                <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-gold/[.07] blur-3xl" />
                <div className="relative grid gap-6 p-5 sm:p-7 xl:grid-cols-[minmax(0,1fr)_260px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StateBadge ready={preparationPercent === 100}>{preparationPercent === 100 ? "Илгээхэд бэлэн" : "Бэлтгэл үргэлжилж байна"}</StateBadge>
                      <span className="text-xs text-ivory/50">{eventDate} · {EVENT.location.name}</span>
                    </div>
                    <h3 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-ivory sm:text-4xl">Бүх зүйл нэг дороос.</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ivory/65">
                      Оролцогчид, Монита хослол болон хувийн мэдээллийн имэйлийг нэг цэгээс удирдаарай.
                    </p>
                    <div className="mt-5 max-w-xl space-y-2">
                      <div className="flex justify-between text-xs text-ivory/60"><span>Илгээлтийн бэлтгэл</span><span>{preparationPercent}%</span></div>
                      <ProgressBar value={preparationPercent} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
                    <Button className="justify-between" onClick={() => setTab("monita")}>Хослол удирдах<ArrowRight className="h-4 w-4" /></Button>
                    <Button variant="outline" className="justify-between" onClick={() => setTab("communications")}>Имэйл илгээх<Mail className="h-4 w-4" /></Button>
                  </div>
                </div>
              </Card>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Оролцогч", value: participants.length, detail: "Нийт жагсаалтад", icon: Users, tone: "text-sky-200" },
                  { label: "Имэйл бүртгэлтэй", value: `${emailCount}/${participants.length}`, detail: `${missingEmails.length} хаяг дутуу`, icon: Mail, tone: "text-violet-200" },
                  { label: "Хослол хадгалсан", value: `${savedAssignmentCount}/${participants.length}`, detail: `${spunNames.size} хүн хүрд эргүүлсэн`, icon: Sparkles, tone: "text-gold" },
                  { label: "Имэйл илгээхэд бэлэн", value: `${readyRecipientCount}/${participants.length}`, detail: "Хувийн мэдээлэл бэлэн", icon: Send, tone: "text-emerald-200" },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Card key={stat.label} className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-ivory/55">{stat.label}</span>
                        <Icon className={`h-4 w-4 ${stat.tone}`} />
                      </div>
                      <p className="mt-3 font-serif text-3xl text-ivory">{stat.value}</p>
                      <p className="mt-1 text-[11px] text-ivory/45">{stat.detail}</p>
                    </Card>
                  );
                })}
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
                <Card className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-2xl text-gold">Бэлтгэлийн шалгах хуудас</h3>
                      <p className="mt-1 text-xs text-ivory/55">Гүйцээгүй зүйл дээр дарж шууд тохируулна.</p>
                    </div>
                    <ClipboardList className="h-5 w-5 text-gold/70" />
                  </div>
                  <div className="space-y-2">
                    {[
                      {
                        label: "Оролцогчдын имэйл",
                        detail: missingEmails.length ? `${missingEmails.length} хүн имэйлээ бүртгүүлээгүй` : "Бүх хаяг бүрэн",
                        done: missingEmails.length === 0 && participants.length > 0,
                        target: "people" as Tab,
                      },
                      {
                        label: "Монита хослол",
                        detail: savedAssignmentsComplete ? "Бүх хослол хадгалагдсан" : `${savedAssignmentCount}/${participants.length} хослол хадгалагдсан`,
                        done: savedAssignmentsComplete && draftMatchesSaved,
                        target: "monita" as Tab,
                      },
                      {
                        label: "Хувийн хувцасны код",
                        detail: missingDressCodes.length ? `${missingDressCodes.length} хүний код дутуу` : "Бүх код оруулсан",
                        done: missingDressCodes.length === 0 && participants.length > 0,
                        target: "dress" as Tab,
                      },
                      {
                        label: "И-мэйл илгээх тохиргоо",
                        detail: data.emailConfigured ? "Илгээх үйлчилгээ бэлэн" : "Сервер дээр тохиргоо шаардлагатай",
                        done: data.emailConfigured,
                        target: "communications" as Tab,
                      },
                    ].map((task) => (
                      <button
                        key={task.label}
                        type="button"
                        onClick={() => setTab(task.target)}
                        className="flex w-full items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3 text-left transition hover:border-gold/25 hover:bg-white/[.045]"
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${task.done ? "bg-emerald-300/10 text-emerald-200" : "bg-amber-300/10 text-amber-100"}`}>
                          {task.done ? <Check className="h-4 w-4" /> : <CircleAlert className="h-4 w-4" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-ivory">{task.label}</span>
                          <span className="mt-0.5 block text-xs text-ivory/50">{task.detail}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-ivory/40" />
                      </button>
                    ))}
                  </div>
                </Card>

                <Card className="space-y-4">
                  <div>
                    <h3 className="font-serif text-2xl text-gold">Түргэн тохиргоо</h3>
                    <p className="mt-1 text-xs text-ivory/55">Бүртгэл болон нийтлэлийн төлөвийг өөрчлөх.</p>
                  </div>
                  <div className="rounded-xl border border-white/[.07] bg-white/[.025] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div><p className="text-sm font-medium">Оролцогчийн бүртгэл</p><p className="mt-1 text-xs text-ivory/50">{settings.registrationOpen ? "Шинээр бүртгүүлэх боломжтой" : "Шинэ бүртгэл түр хаалттай"}</p></div>
                      <Button size="sm" variant={settings.registrationOpen ? "outline" : "default"} onClick={() => void put({ registrationOpen: !settings.registrationOpen }, settings.registrationOpen ? "Бүртгэлийг хаалаа." : "Бүртгэлийг нээлээ.")}>
                        {settings.registrationOpen ? "Хаах" : "Нээх"}
                      </Button>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[.07] bg-white/[.025] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div><p className="text-sm font-medium">Хувцаслалтын мэдээлэл</p><p className="mt-1 text-xs text-ivory/50">{settings.dressPublished ? "Оролцогчдод харагдаж байна" : "Одоогоор нийтлээгүй"}</p></div>
                      <Button size="sm" variant="outline" onClick={() => setTab("dress")}>Тохируулах</Button>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full justify-between" onClick={() => setTab("communications")}>
                    Урилга, имэйл удирдах<ArrowRight className="h-4 w-4" />
                  </Button>
                </Card>
              </div>
            </div>
          )}

          {tab === "people" && (
            <div className="space-y-4">
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-serif text-xl text-gold">Нэрс ба хувийн хүсэлт</h3><p className="mt-1 text-xs text-ivory/55">{rows.length} / {participants.length} оролцогч харагдаж байна · төлбөрийн төлөв харуулахгүй</p></div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => void copyToClipboard(participants.filter((person) => person.email).map((person) => person.email).join(", "), "Имэйлүүд")}><Copy className="h-4 w-4" />Имэйл хуулах</Button>
                    <Button size="sm" variant="outline" asChild><a href="/api/admin/export"><Download className="h-4 w-4" />CSV татах</a></Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40" />
                    <Input className="pl-9" placeholder="Нэр, имэйл, хүсэлтээр хайх" value={q} onChange={(event) => setQ(event.target.value)} />
                  </div>
                  {([
                    ["all", "Бүгд"],
                    ["email", "Имэйлтэй"],
                    ["missing", "Имэйл дутуу"],
                  ] as const).map(([key, label]) => (
                    <Button key={key} size="sm" variant={filter === key ? "default" : "outline"} onClick={() => setFilter(key)}>{label}</Button>
                  ))}
                </div>
                <div className="space-y-3">
                  {rows.map((person) => (
                    <article key={person.id} className="grid gap-4 rounded-2xl border border-white/[.08] bg-[#080f20]/45 p-4 xl:grid-cols-[minmax(180px,.8fr)_minmax(210px,1.15fr)_minmax(190px,1fr)_auto] xl:items-center">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/20 bg-gold/[.08] font-serif text-lg text-gold">{person.name.slice(0, 1)}</span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ivory">{person.name}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <span className={`rounded-full px-2 py-0.5 text-[10px] ${person.email ? "bg-emerald-300/10 text-emerald-200" : "bg-amber-300/10 text-amber-100"}`}>
                              {person.email ? "Имэйлтэй" : "Имэйл дутуу"}
                            </span>
                            {person.confirmed && <span className="rounded-full bg-sky-300/10 px-2 py-0.5 text-[10px] text-sky-100">Баталгаажсан</span>}
                          </div>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <Label htmlFor={`email-${person.id}`} className="mb-1 block text-[10px] text-ivory/45">Имэйл хаяг</Label>
                        <Input
                          id={`email-${person.id}`}
                          type="email"
                          className="h-10"
                          defaultValue={person.email ?? ""}
                          placeholder="Нэмэх эсвэл засах"
                          onBlur={(event) => void updateParticipantField(person, "email", event.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <p className="flex gap-2 text-gold"><Heart className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span><b>Хүссэн:</b> {person.monitaWants.length ? person.monitaWants.join(", ") : "Сонголтгүй"}</span></p>
                        <p className="flex gap-2 text-rose-200"><X className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span><b>Хүсээгүй:</b> {person.monitaAvoids.length ? person.monitaAvoids.join(", ") : "Сонголтгүй"}</span></p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                        <Button size="sm" variant="outline" disabled={!canSendIndividual(person) || !!sendingParticipant} onClick={() => void sendParticipantDetails(person)}>
                          <Mail className="h-4 w-4" />{sendingParticipant === person.name ? "Илгээж байна" : "Илгээх"}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`${person.name}-ийг устгах`}
                          onClick={() => ask(`«${person.name}»-ийг оролцогчдын жагсаалтаас устгах уу? Хамаарах хослол чөлөөлөгдөж, тухайн хүмүүс хүрдээ дахин эргүүлнэ.`, () => {
                            void run(() => api("/api/admin/participants", { method: "DELETE", body: { id: person.id } }), `${person.name}-ийг устгалаа. Хамаарах хүмүүс хүрдээ дахин эргүүлнэ.`);
                          })}
                        ><X className="h-4 w-4" /></Button>
                      </div>
                    </article>
                  ))}
                  {!rows.length && <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-ivory/50">Хайлтад тохирох оролцогч алга.</p>}
                </div>
                <div className="flex flex-wrap gap-2 border-t border-white/[.07] pt-4">
                  <Input className="max-w-sm" placeholder="Шинэ оролцогчийн нэр" value={newName} onChange={(event) => setNewName(event.target.value)} />
                  <Button size="sm" disabled={!newName.trim()} onClick={() => void addParticipant()}><Plus className="h-4 w-4" />Оролцогч нэмэх</Button>
                </div>
                <p className="text-xs text-ivory/45">Хүрд нээлттэй үед ч хүн нэмж, хасаж болно. Шаардлагатай хослолууд чөлөөлөгдөж, тухайн хүмүүс дахин сугална. Монита нийтэд нээсэн бол дахин нээх шаардлагатай.</p>
              </Card>
            </div>
          )}

          {tab === "monita" && (
            <div className="space-y-4">
              <Card className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StateBadge ready={savedAssignmentsComplete}>{savedAssignmentsComplete ? "Бүх хослол бэлэн" : "Хослол дутуу"}</StateBadge>
                      {settings.monitaWheelOpen && <span className="rounded-full border border-sky-200/20 bg-sky-300/10 px-2.5 py-1 text-[11px] text-sky-100">Оролцогчдын хүрд нээлттэй</span>}
                      {settings.monitaReleased && <span className="rounded-full border border-emerald-200/20 bg-emerald-300/10 px-2.5 py-1 text-[11px] text-emerald-100">Монита нийтэлсэн</span>}
                    </div>
                    <h3 className="mt-3 font-serif text-2xl text-gold">Оноолтоо удирдах</h3>
                    <p className="mt-1 max-w-2xl text-sm text-ivory/60">Хүсэлтийг хараад нэрийг оролцогч дээр чирж тавих, эсвэл эхлээд нэр сонгоод онооно.</p>
                    <p className="mt-2 text-xs text-ivory/45">Хадгалсан: {savedAssignmentCount}/{participants.length} · Хүрдээр сонгосон: {spunNames.size}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={!Object.keys(draftMap).length || settings.monitaReleased || draftMatchesSaved} onClick={() => void saveAssignments()}>
                      <Check className="h-4 w-4" />{draftMatchesSaved ? "Хослол хадгалсан" : "Хослол хадгалах"}
                    </Button>
                    <Button
                      size="sm"
                      variant={settings.monitaWheelOpen ? "outline" : "default"}
                      disabled={settings.monitaReleased || (!settings.monitaWheelOpen && !draftMatchesSaved)}
                      onClick={() => void put({ monitaWheelOpen: !settings.monitaWheelOpen }, settings.monitaWheelOpen ? "Оролцогчдын хүрдийг хаалаа." : "Оролцогчдын хүрдийг нээлээ.")}
                    >
                      {settings.monitaWheelOpen ? "Хүрд хаах" : "Оролцогчдод хүрд нээх"}
                    </Button>
                    <Button
                      size="sm"
                      variant={settings.monitaReleased ? "outline" : "default"}
                      disabled={!settings.monitaReleased && (!savedAssignmentsComplete || !settings.invitationsPublished)}
                      onClick={() => ask(
                        settings.monitaReleased ? "Монитаг оролцогчдоос нуух уу?" : "Бүх оролцогчид Монита хосоо харуулах уу?",
                        () => { void put({ monitaReleased: !settings.monitaReleased }, settings.monitaReleased ? "Монита нуугдлаа." : "Монита оролцогчдод нээгдлээ."); },
                      )}
                    >
                      {settings.monitaReleased ? "Монита нуух" : "Монита-г нээх"}
                    </Button>
                  </div>
                </div>
                {!draftMatchesSaved && !settings.monitaWheelOpen && <p className="rounded-xl border border-amber-200/15 bg-amber-300/[.07] p-3 text-xs text-amber-100">Хүрд нээхээс өмнө өөрчлөлтөө хадгална уу.</p>}
                {!savedAssignmentsComplete && <p className="text-xs text-amber-100/80">Монита-г нээхийн өмнө бүх хүний хослолыг хадгална.</p>}
                {!settings.invitationsPublished && <p className="text-xs text-amber-100/80">Монита-г нийтлэхээс өмнө хувийн урилгыг илгээх шаардлагатай.</p>}
              </Card>

              <Card>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-serif text-xl text-gold">Оноогоогүй нэрс</h3><p className="mt-1 text-xs text-ivory/55">Доорх хүний картын сонголтоос Монита-г шууд онооно. Оноогдсон нэр энэ жагсаалтаас автоматаар алга болно.</p></div>
                  <span className="rounded-full border border-gold/20 bg-gold/[.06] px-3 py-1.5 text-xs text-gold">{availableReceivers.length} хүн үлдсэн</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableReceivers.map((person) => (
                    <button
                      key={person.name}
                      type="button"
                      draggable={!settings.monitaReleased}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", person.name);
                        event.dataTransfer.effectAllowed = "move";
                      }}
                      title="Доорх хүний карт дээр чирж тавих, эсвэл картын сонголтоос онооно"
                      className="cursor-grab rounded-full border border-gold/20 bg-white/[.04] px-3 py-2 text-sm text-ivory transition hover:border-gold/50 active:cursor-grabbing"
                    >
                      {person.name}
                    </button>
                  ))}
                  {!availableReceivers.length && <p className="text-sm text-ivory/55">Оноох боломжтой нэр үлдсэнгүй.</p>}
                </div>
              </Card>

              <div className="grid gap-3 xl:grid-cols-2">
                {participants.map((giver) => {
                  const isSaved = savedMap[giver.name] === draftMap[giver.name] && !!savedMap[giver.name];
                  const isLocked = spunNames.has(giver.name);
                  return (
                    <Card key={giver.id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-gold">{giver.name}</h4>
                            {isLocked && <span className="rounded-full bg-gold/10 px-2 py-1 text-[10px] text-gold">Хүрдээр сонгосон</span>}
                            {isSaved && <span className="rounded-full bg-emerald-300/10 px-2 py-1 text-[10px] text-emerald-100">Хадгалсан</span>}
                          </div>
                          <div className="mt-2 space-y-1 text-xs">
                            <p className="text-gold/90">Хүссэн: {giver.monitaWants.length ? giver.monitaWants.join(", ") : "Сонголтгүй"}</p>
                            <p className="text-rose-200/90">Хүсээгүй: {giver.monitaAvoids.length ? giver.monitaAvoids.join(", ") : "Сонголтгүй"}</p>
                          </div>
                        </div>
                      </div>
                      <div
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                          event.preventDefault();
                          assignReceiver(giver.name, event.dataTransfer.getData("text/plain"));
                        }}
                        className="mt-4 min-h-14 rounded-xl border border-white/10 bg-white/[.025] p-3 transition hover:border-gold/30"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-ivory/65">Монита хос</span>
                          {isLocked && <span className="rounded-full bg-gold/10 px-2 py-1 text-[10px] text-gold">Хүрдээр сонгосон · түгжээтэй</span>}
                        </div>
                        <Select
                          value={draftMap[giver.name] ?? "unassigned"}
                          disabled={settings.monitaReleased || isLocked}
                          onValueChange={(receiver) => {
                            if (receiver === "unassigned") clearAssignment(giver.name);
                            else assignReceiver(giver.name, receiver);
                          }}
                        >
                          <SelectTrigger aria-label={`${giver.name}-д Монита оноох`} className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unassigned">Монитагаа сонгоно уу</SelectItem>
                            {participants
                              .filter((candidate) =>
                                candidate.name !== giver.name &&
                                (!assignedReceiverNames.has(candidate.name) || draftMap[giver.name] === candidate.name),
                              )
                              .map((candidate) => <SelectItem key={candidate.name} value={candidate.name}>{candidate.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </Card>
                  );
                })}
              </div>
              <Card className="flex flex-wrap items-center justify-between gap-3 border-gold/20">
                <div>
                  <p className="text-sm text-ivory/80">{draftAssignmentsComplete ? "Бүх оролцогчийн хослол бэлэн." : `${draftAssignmentCount}/${participants.length} хослол сонгосон.`}</p>
                  {!draftMatchesSaved && <p className="mt-1 text-xs text-amber-100">Хадгалаагүй өөрчлөлт байна.</p>}
                </div>
                <Button disabled={!draftAssignmentCount || settings.monitaReleased || draftMatchesSaved} onClick={() => void saveAssignments()}>
                  <Check className="h-4 w-4" />{draftAssignmentsComplete ? "Бүх хослолыг хадгалах" : "Одоогийн хослолыг хадгалах"}
                </Button>
              </Card>
            </div>
          )}

          {tab === "communications" && (
            <div className="space-y-4">
              <div className="grid gap-4 xl:grid-cols-2">
                <Card className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[.18em] text-gold/60">01 · ЭХНИЙ ИЛГЭЭЛТ</p>
                      <h3 className="mt-1 font-serif text-2xl text-gold">Хувийн урилга</h3>
                      <p className="mt-1 text-sm text-ivory/60">Оролцогч бүрийн нууц холбоосыг имэйлээр илгээх эсвэл гараар хуулж явуулна.</p>
                    </div>
                    <span className="rounded-xl border border-gold/20 bg-gold/[.07] p-2.5 text-gold"><Mail className="h-5 w-5" /></span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-white/[.035] p-3"><p className="text-xl font-semibold text-ivory">{inviteCandidates.length}</p><p className="text-[10px] text-ivory/50">Хаягтай</p></div>
                    <div className="rounded-xl bg-white/[.035] p-3"><p className="text-xl font-semibold text-emerald-200">{invitationSentCount}</p><p className="text-[10px] text-ivory/50">Илгээсэн</p></div>
                    <div className="rounded-xl bg-white/[.035] p-3"><p className="text-xl font-semibold text-amber-100">{missingEmails.length}</p><p className="text-[10px] text-ivory/50">Хаяг дутуу</p></div>
                  </div>
                  {!data.emailConfigured && <p className="rounded-xl border border-amber-200/15 bg-amber-300/[.07] p-3 text-xs text-amber-100">Имэйл үйлчилгээ тохируулаагүй байна. Хаягтай оролцогчдын хувийн холбоосыг энд үүсгээд гараар илгээнэ.</p>}
                  {missingEmails.length > 0 && <p className="text-xs text-amber-100/80">Имэйлгүй {missingEmails.length} хүний урилга үүсэхгүй. Эхлээд оролцогчийн имэйлийг нэмнэ үү.</p>}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4">
                    <div>
                      <StateBadge ready={settings.invitationsPublished}>{settings.invitationsPublished ? "Урилга нийтэлсэн" : "Урилга илгээгээгүй"}</StateBadge>
                      <p className="mt-2 text-[11px] text-ivory/45">Дахин илгээхэд оролцогч бүрийн холбоос шинэчлэгдэнэ.</p>
                    </div>
                    <Button disabled={!inviteCandidates.length || sendingInvitations} onClick={() => ask(
                      `${inviteCandidates.length} оролцогчид хувийн урилга ${data.emailConfigured ? "имэйлээр илгээх" : "холбоос үүсгэх"} үү?`,
                      () => { void sendInvitations(); },
                    )}>
                      <Send className="h-4 w-4" />{sendingInvitations ? "Бэлтгэж байна..." : settings.invitationsPublished ? "Урилгыг дахин илгээх" : "Урилга илгээх"}
                    </Button>
                  </div>
                  {links.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-gold/15 bg-black/10 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-gold">Гараар илгээх хувийн холбоосууд</p>
                        <Button size="sm" variant="outline" onClick={() => void copyToClipboard(links.map((link) => `${link.name}: ${link.link}`).join("\n"), "Хувийн холбоосууд")}><Copy className="h-3.5 w-3.5" />Бүгдийг хуулах</Button>
                      </div>
                      <div className="max-h-52 space-y-1 overflow-y-auto">
                        {links.map((item) => <p key={item.name} className="break-all text-[11px] text-ivory/65"><b>{item.name}:</b> {item.link}</p>)}
                      </div>
                    </div>
                  )}
                </Card>

                <Card className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[.18em] text-gold/60">02 · ХУВИЙН МЭДЭЭЛЭЛ</p>
                      <h3 className="mt-1 font-serif text-2xl text-gold">Монита ба арга хэмжээ</h3>
                      <p className="mt-1 text-sm text-ivory/60">Хос, хэзээ-хаана, өнгө болон хувийн хувцаслалтын кодыг илгээнэ.</p>
                    </div>
                    <span className="rounded-xl border border-gold/20 bg-gold/[.07] p-2.5 text-gold"><Sparkles className="h-5 w-5" /></span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: "Имэйл үйлчилгээ", ready: data.emailConfigured, detail: data.emailConfigured ? "Илгээх боломжтой" : "Gmail эсвэл Resend тохиргоо шаардлагатай" },
                      { label: "Хослол", ready: savedAssignmentsComplete && draftMatchesSaved, detail: savedAssignmentsComplete && draftMatchesSaved ? "Бүгд бүрэн хадгалагдсан" : "Бүх хослолыг хадгална уу" },
                      { label: "Хувийн код", ready: missingDressCodes.length === 0 && participants.length > 0, detail: missingDressCodes.length ? `${missingDressCodes.length} хүний код дутуу` : "Бүх хүний код бэлэн" },
                      { label: "Өнгө ба имэйл", ready: !missingDressColors && missingEmails.length === 0, detail: `${missingEmails.length} имэйл дутуу · ${missingDressColors ? "өнгө тохируулаагүй" : `${settings.dress.colors.length} өнгө`}` },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.02] px-3 py-2.5">
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${item.ready ? "bg-emerald-300/10 text-emerald-200" : "bg-amber-300/10 text-amber-100"}`}>{item.ready ? <Check className="h-3.5 w-3.5" /> : <CircleAlert className="h-3.5 w-3.5" />}</span>
                        <span className="min-w-0 flex-1"><span className="block text-xs font-medium text-ivory">{item.label}</span><span className="block text-[10px] text-ivory/45">{item.detail}</span></span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4">
                    <div><StateBadge ready={allDetailsReady}>{allDetailsReady ? "Бүгд илгээхэд бэлэн" : `${readyRecipientCount}/${participants.length} хүн бэлэн`}</StateBadge><p className="mt-2 text-[11px] text-ivory/45">Илгээхэд бэлэн хүнд дангаар нь ч илгээж болно.</p></div>
                    <Button disabled={!allDetailsReady || sendingDetails} onClick={() => ask(
                      `${participants.length} оролцогчид хувийн Монита болон арга хэмжээний мэдээллийг илгээх үү?`,
                      () => { void sendFinalDetails(); },
                    )}>
                      <Mail className="h-4 w-4" />{sendingDetails ? "Илгээж байна..." : "Бүгдэд илгээх / шинэчлэх"}
                    </Button>
                  </div>
                </Card>
              </div>

              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-serif text-xl text-gold">Нэг хүнд илгээх</h3><p className="mt-1 text-xs text-ivory/55">Хувийн мэдээлэл бэлэн болсон оролцогчийг сонгоно.</p></div>
                  <div className="relative w-full max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40" />
                    <Input className="pl-9" placeholder="Нэр эсвэл имэйл хайх" value={recipientQuery} onChange={(event) => setRecipientQuery(event.target.value)} />
                  </div>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  {filteredRecipients.map((person) => {
                    const ready = canSendIndividual(person);
                    return (
                      <div key={person.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ivory">{person.name}</p>
                          <p className="mt-0.5 truncate text-[11px] text-ivory/45">{person.email ?? "Имэйл хаяг дутуу"}{savedMap[person.name] ? ` · Монита: ${savedMap[person.name]}` : " · Хослол хийгдээгүй"}</p>
                          {!person.dressCode?.trim() && <p className="mt-1 text-[10px] text-amber-100">Хувийн хувцасны код дутуу</p>}
                        </div>
                        <Button size="sm" variant={ready ? "outline" : "ghost"} disabled={!ready || !!sendingParticipant} onClick={() => void sendParticipantDetails(person)}>
                          <Mail className="h-4 w-4" />{sendingParticipant === person.name ? "Илгээж байна" : "Илгээх"}
                        </Button>
                      </div>
                    );
                  })}
                  {!filteredRecipients.length && <p className="col-span-full py-6 text-center text-sm text-ivory/50">Хайлтад тохирох оролцогч алга.</p>}
                </div>
              </Card>
            </div>
          )}

          {tab === "dress" && (
            <div className="space-y-4">
              <Card>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div><h3 className="font-serif text-2xl text-gold">Нийт хувцаслалтын код</h3><p className="mt-1 text-sm text-ivory/55">Нийт сэдэв болон өнгөний чиглэлийг нийтэлнэ.</p></div>
                  <StateBadge ready={settings.dressPublished}>{settings.dressPublished ? "Нийтэлсэн" : "Ноорог"}</StateBadge>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div><Label>Сэдэв</Label><Input value={dress.theme} onChange={(event) => setDress({ ...dress, theme: event.target.value })} placeholder="Жишээ: Өвлийн үлгэр" /></div>
                  <div><Label>Өнгө (таслалаар тусгаарлана)</Label><Input value={dress.colors.join(", ")} onChange={(event) => setDress({ ...dress, colors: event.target.value.split(",").map((color) => color.trim()).filter(Boolean) })} placeholder="Алтлаг, хар хөх" /></div>
                  <div className="md:col-span-2"><Label>Тайлбар</Label><Textarea value={dress.description} onChange={(event) => setDress({ ...dress, description: event.target.value })} placeholder="Оролцогчдод өгөх нэмэлт тайлбар" /></div>
                  <div><Label>Хувцасны зөвлөмж</Label><Input value={dress.clothing} onChange={(event) => setDress({ ...dress, clothing: event.target.value })} /></div>
                  <div><Label>Дагалдах зүйл</Label><Input value={dress.accessories} onChange={(event) => setDress({ ...dress, accessories: event.target.value })} /></div>
                  <div className="md:col-span-2"><Label>Зургийн холбоос (мөр бүрт нэг)</Label><Textarea value={dress.images.join("\n")} onChange={(event) => setDress({ ...dress, images: event.target.value.split("\n").map((url) => url.trim()).filter(Boolean) })} /></div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[.07] pt-4">
                  <Button onClick={() => void put({ dress }, "Хувцаслалтын мэдээлэл хадгалагдлаа.")}><Check className="h-4 w-4" />Хадгалах</Button>
                  <Button variant={settings.dressPublished ? "outline" : "default"} onClick={() => ask(
                    settings.dressPublished ? "Хувцаслалтын мэдээллийг оролцогчдоос нуух уу?" : "Хувцаслалтын мэдээллийг оролцогчдод нийтлэх үү?",
                    () => { void put({ dressPublished: !settings.dressPublished }, settings.dressPublished ? "Хувцаслалтын мэдээллийг нуув." : "Хувцаслалтын мэдээллийг нийтэллээ."); },
                  )}>{settings.dressPublished ? "Нийтлэлийг нуух" : "Оролцогчдод нийтлэх"}</Button>
                </div>
              </Card>

              <Card className="space-y-4">
                <div>
                  <h3 className="font-serif text-2xl text-gold">Хүн бүрийн хувийн код</h3>
                  <p className="mt-1 text-sm text-ivory/55">Хувийн код имэйлд хамт илгээгдэнэ. Төлөвийг мөрийн хажуугаас хянаарай.</p>
                </div>
                <div className="grid gap-2 lg:grid-cols-2">
                  {participants.map((person) => (
                    <div key={person.id} className="grid items-center gap-2 rounded-xl border border-white/[.06] bg-white/[.02] p-3 sm:grid-cols-[minmax(120px,.7fr)_minmax(180px,1.3fr)]">
                      <div className="min-w-0"><Label htmlFor={`dress-${person.id}`} className="truncate">{person.name}</Label><p className="mt-1 truncate text-[10px] text-ivory/40">{person.email ?? "Имэйл дутуу"}</p></div>
                      <div className="relative">
                        <Input id={`dress-${person.id}`} defaultValue={person.dressCode ?? ""} placeholder="Хувийн код" onBlur={(event) => void updateParticipantField(person, "dressCode", event.target.value)} />
                        {savingParticipant === `dressCode:${person.id}` && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gold">Хадгалж байна</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === "program" && (
            <div className="grid gap-4 xl:grid-cols-2">
              <Card className="space-y-5">
                <section>
                  <div className="mb-3 flex items-center gap-2"><FileText className="h-4 w-4 text-gold" /><h3 className="font-serif text-xl text-gold">Зарлал</h3></div>
                  <div className="flex gap-2">
                    <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Шинэ зарлал бичих" />
                    <Button size="icon" aria-label="Зарлал нэмэх" disabled={!note.trim()} onClick={() => {
                      const text = note.trim();
                      void put({ announcements: [{ id: crypto.randomUUID(), text, at: new Date().toISOString() }, ...settings.announcements] }, "Зарлал нэмлээ.").then(() => setNote(""));
                    }}><Plus className="h-4 w-4" /></Button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {settings.announcements.map((announcement) => (
                      <div key={announcement.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3 text-sm">
                        <span>{announcement.text}</span>
                        <button aria-label="Зарлал устгах" className="text-ivory/50 hover:text-rose-200" onClick={() => void put({ announcements: settings.announcements.filter((item) => item.id !== announcement.id) })}><X className="h-4 w-4" /></button>
                      </div>
                    ))}
                    {!settings.announcements.length && <p className="text-xs text-ivory/45">Одоогоор зарлал алга.</p>}
                  </div>
                </section>

                <section className="border-t border-white/[.07] pt-5">
                  <div className="mb-3 flex items-center gap-2"><CalendarDays className="h-4 w-4 text-gold" /><h3 className="font-serif text-xl text-gold">Хөтөлбөр</h3></div>
                  <div className="grid gap-2 sm:grid-cols-[100px_1fr_auto]">
                    <Input value={activity.time} onChange={(event) => setActivity({ ...activity, time: event.target.value })} placeholder="20:00" aria-label="Эхлэх цаг" />
                    <Input value={activity.title} onChange={(event) => setActivity({ ...activity, title: event.target.value })} placeholder="Үйл ажиллагаа" aria-label="Үйл ажиллагааны нэр" />
                    <Button size="sm" disabled={!activity.title.trim()} onClick={() => {
                      const item = { id: crypto.randomUUID(), time: activity.time.trim(), title: activity.title.trim() };
                      void put({ activities: [...settings.activities, item] }, "Хөтөлбөрт нэмлээ.").then(() => setActivity({ time: "", title: "" }));
                    }}><Plus className="h-4 w-4" />Нэмэх</Button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {settings.activities.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] bg-white/[.025] px-3 py-2.5 text-sm">
                        <span><b className="mr-3 text-gold">{item.time || "—"}</b>{item.title}</span>
                        <button aria-label="Хөтөлбөр устгах" className="text-ivory/50 hover:text-rose-200" onClick={() => void put({ activities: settings.activities.filter((row) => row.id !== item.id) })}><X className="h-4 w-4" /></button>
                      </div>
                    ))}
                    {!settings.activities.length && <p className="text-xs text-ivory/45">Хөтөлбөр хараахан оруулаагүй байна.</p>}
                  </div>
                </section>
              </Card>

              <div className="space-y-4">
                <Card>
                  <div className="mb-3 flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" /><h3 className="font-serif text-xl text-gold">Зураг, холбоос</h3></div>
                  <Label htmlFor="photos">Мөр бүрт нэг URL</Label>
                  <Textarea id="photos" value={photosText} onChange={(event) => setPhotosText(event.target.value)} onBlur={() => {
                    const photos = photosText.split("\n").map((url) => url.trim()).filter(Boolean);
                    if (JSON.stringify(photos) !== JSON.stringify(settings.photos)) void put({ photos }, "Зургийн холбоос хадгаллаа.");
                  }} placeholder="https://..." />
                  <p className="mt-2 text-[11px] text-ivory/45">Үндсэн байршил: {EVENT.location.name}</p>
                </Card>
                <Card>
                  <div className="mb-3 flex items-center gap-2"><Settings2 className="h-4 w-4 text-gold" /><h3 className="font-serif text-xl text-gold">Төлбөрийн мэдээлэл</h3></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {([["bank", "Банк"], ["account", "Данс"], ["owner", "Эзэмшигч"], ["memo", "Гүйлгээний утга"]] as const).map(([key, label]) => (
                      <div key={key}><Label htmlFor={`payment-${key}`}>{label}</Label><Input id={`payment-${key}`} value={pay[key]} onChange={(event) => setPay({ ...pay, [key]: event.target.value })} /></div>
                    ))}
                  </div>
                  <div className="mt-3"><Label>Төлбөр төлөх хугацаа</Label><DatePicker value={pay.due} onChange={(due) => setPay({ ...pay, due })} /></div>
                  <Button className="mt-4" size="sm" onClick={() => void put({ payment: pay }, "Төлбөрийн мэдээлэл хадгаллаа.")}>Хадгалах</Button>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {dialog && (
          <motion.div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#030711]/80 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="organizer-confirm-title"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="my-auto w-full max-w-md"
            >
              <Card className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain border-gold/25 bg-[#0b1427]/95 p-0 shadow-[0_30px_100px_rgba(0,0,0,.65)]">
                <div className="flex items-start gap-4 bg-gradient-to-br from-gold/[.12] to-transparent p-5 sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold"><CircleAlert className="h-5 w-5" /></span>
                  <div className="flex-1"><h2 id="organizer-confirm-title" className="font-serif text-2xl text-gold">Үйлдлээ баталгаажуулах</h2><p className="mt-2 text-sm leading-relaxed text-ivory/75">{dialog.text}</p></div>
                  <Button size="icon" variant="ghost" aria-label="Цонх хаах" onClick={() => setDialog(null)}><X className="h-4 w-4" /></Button>
                </div>
                <div className="flex justify-end gap-2 border-t border-white/10 p-4">
                  <Button size="sm" variant="outline" onClick={() => setDialog(null)}>Болих</Button>
                  <Button size="sm" onClick={() => { const action = dialog.run; setDialog(null); action(); }}>Үргэлжлүүлэх<ChevronRight className="h-4 w-4" /></Button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

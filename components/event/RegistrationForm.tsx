"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function RegistrationForm({ onDone }: { onDone: (confirmed: boolean) => void }) {
  const [participants, setParticipants] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingNames, setLoadingNames] = useState(true);

  useEffect(() => {
    api<{ participants: string[] }>("/api/auth/participants")
      .then((result) => setParticipants(result.participants))
      .catch((error: Error) => setErr(error.message))
      .finally(() => setLoadingNames(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErr("");
    if (!name.trim()) return setErr("Нэрээ оруулна уу.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      return setErr("Имэйл хаягийн формат буруу байна.");
    }
    if (password.length < 8) return setErr("Нууц үг 8-аас доошгүй тэмдэгт байна.");
    setBusy(true);
    try {
      const r = await api<{ confirmed: boolean }>("/api/auth/login", { body: { name, email, password } });
      onDone(r.confirmed);
    } catch (x: any) {
      setErr(x.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[88vh] flex-col items-center justify-center gap-4 text-center">
      <h2 className="font-serif text-5xl text-gold">Тавтай морил</h2>
      <p className="max-w-md text-ivory/80">Нэрээ сонгоод өөрийн имэйл хаягаа оруулж, нууц үгээ тохируулна уу.</p>
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-3 text-left" autoComplete="off" noValidate>
        <div className="rounded-lg border border-gold/25 bg-gradient-to-br from-gold/10 to-burgundy/20 p-4 text-sm leading-relaxed">
          <b className="mb-1 block text-gold">Анхаарах зүйл</b>
          Имэйл хаягийг урилга болон арга хэмжээний мэдээлэл илгээхэд ашиглана. Нууц үгээ найзууддаа бүү хэлээрэй. Амжилт GUYZZZ
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n">Нэр</Label>
          <Select
            id="n"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loadingNames || participants.length === 0}
          >
            <option value="" disabled>{loadingNames ? "Нэрсийг ачаалж байна..." : "Нэрээ сонгоно уу"}</option>
            {participants.map((participant) => <option key={participant} value={participant} className="bg-navy text-ivory">{participant}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="e">Таны имэйл хаяг</Label>
          <Input id="e" type="email" inputMode="email" autoComplete="email" placeholder="example@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p">Нууц үг</Label>
          <Input id="p" type="password" autoComplete="current-password" minLength={8} maxLength={128} placeholder="8-аас доошгүй тэмдэгт" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <p className="min-h-5 text-sm text-red-300" role="alert">{err}</p>
        <Button disabled={busy || loadingNames || participants.length === 0}>{busy ? "Түр хүлээнэ үү..." : "Нэвтрэх / нууц үг үүсгэх"}</Button>
      </form>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-start gap-4 py-8 text-center sm:min-h-[80svh] sm:justify-center sm:py-12">
      <h2 className="font-serif text-4xl text-gold sm:text-5xl">Тавтай морил</h2>
      <p className="max-w-md text-ivory/80">Нэрээ сонгоод өөрийн имэйл хаягаа оруулж, нууц үгээ тохируулна уу.</p>
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-3 text-left" autoComplete="off" noValidate>
        <div className="rounded-lg border border-gold/25 bg-gradient-to-br from-gold/10 to-burgundy/20 p-4 text-sm leading-relaxed">
          <b className="mb-1 block text-gold">Анхаарах!!!</b>
          Имэйл хаягийг урилга болон арга хэмжээний мэдээлэл илгээхэд ашиглана. Нууц үгээ найзууддаа бүү хэлээрэй. Амжилт GUYZZZ
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n">Нэр</Label>
          <Select
            required
            value={name}
            onValueChange={setName}
            disabled={loadingNames || participants.length === 0}
          >
            <SelectTrigger id="n" aria-label="Оролцогчийн нэр">
              <SelectValue placeholder={loadingNames ? "Нэрсийг ачаалж байна..." : "Нэрээ сонгоно уу"} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Оролцогчдын нэрс</SelectLabel>
                {participants.map((participant) => (
                  <SelectItem key={participant} value={participant}>
                    <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-gold/20 bg-gold/10 text-xs font-semibold text-gold">
                      {participant.slice(0, 1)}
                    </span>
                    {participant}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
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

"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dashboard } from "@/components/organizer/Dashboard";

export default function Organizer() {
  const [authed, setAuthed] = useState<boolean | null>(null); const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { api("/api/admin/data").then(() => setAuthed(true)).catch(() => setAuthed(false)); }, []);
  const login = async (e: React.FormEvent) => { e.preventDefault(); if (busy) return; setBusy(true); setErr(""); try { await api("/api/admin/login", { body: { password: pw } }); setAuthed(true); } catch (x: any) { setErr(x.message); } setBusy(false); };
  if (authed === null) return <p className="py-24 text-center">Ачаалж байна...</p>;
  return (
    <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
      {authed ? <Dashboard onLogout={() => { setAuthed(false); setPw(""); }} /> : (
        <form onSubmit={login} className="mx-auto mt-24 flex max-w-sm flex-col gap-3">
          <h1 className="text-center font-serif text-4xl text-gold">Зохион байгуулагч</h1>
          <Label htmlFor="pw">Нууц үг</Label><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <p className="min-h-5 text-sm text-red-300">{err}</p><Button disabled={busy}>Нэвтрэх</Button>
        </form>)}
    </main>);
}

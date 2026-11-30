"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Snowfall } from "@/components/animations/Snowfall";
import { Skeleton } from "@/components/event/Skeleton";
import { Section } from "@/components/event/Sections";
import { PersonalizedInvitation } from "@/components/invitation/PersonalizedInvitation";
import { MonitaReveal } from "@/components/monita/MonitaReveal";
import { DressCodeSection } from "@/components/event/Sections";
import type { Dress } from "@/types";

// Private link from the invitation email. The token is the secret that unlocks THIS person's Monita only.
export default function PrivatePage({ params }: { params: { token: string } }) {
  const [d, setD] = useState<{ name: string; dressPartner: string | null; monitaReleased: boolean; dress: Dress | null } | null>(null); const [err, setErr] = useState("");
  useEffect(() => { api("/api/invite", { body: { token: params.token } }).then(setD).catch((e) => setErr(e.message)); }, [params.token]);
  return (
    <>
      <Snowfall />
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-center font-serif text-5xl text-gold">Шинэ Жил 2027</h1>
        {err && <p className="mt-20 text-center text-red-300">{err}</p>}
        {!d && !err && <Skeleton className="mt-16 h-64 w-full" />}
        {d && (<><Section title="Таны хувийн урилга"><PersonalizedInvitation name={d.name} dress={d.dress} /></Section>
          <DressCodeSection dress={d.dress} />
          <Section title="Таны Монита хэн бол?"><MonitaReveal token={params.token} released={d.monitaReleased} dressPartner={d.dressPartner} /></Section></>)}
      </main>
    </>);
}

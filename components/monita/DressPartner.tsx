import { DRESS_PARTNER_MESSAGE } from "@/config/dress-partners";

export function DressPartner({ partner }: { partner?: string | null }) {
  if (!partner) return <p className="mt-5 text-sm text-ivory/65">Танд хувцаслах хос хараахан оноогоогүй байна.</p>;
  return <div className="mt-5 rounded-xl border border-gold/25 bg-gold/[.06] p-4 text-center">
    <p className="text-sm text-ivory/70">Хамт хувцаслах хос</p>
    <p className="mt-1 font-serif text-2xl text-gold">{partner}</p>
    <p className="mt-2 text-sm leading-relaxed text-ivory/75">{DRESS_PARTNER_MESSAGE}</p>
  </div>;
}

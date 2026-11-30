import { cols, getSettings } from "@/lib/db";
import { getDressPartner } from "@/config/dress-partners";
import { sha, limited } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

export async function POST(req: Request) {
  try {
    if (limited(req, "inv", 30)) return fail("Хэт олон оролдлого.", 429);
    const { token } = await req.json().catch(() => ({}));
    if (typeof token !== "string" || token.length < 20) return fail("Холбоос буруу байна.", 404);
    const { participants } = await cols();
    const p = await participants.findOne({ tokenHash: sha(token) });
    const s = await getSettings();
    if (!p || !s.invitationsPublished) return fail("Холбоос буруу эсвэл хүчингүй болсон байна.", 404);
    return ok({ name: p.name, dressPartner: getDressPartner(p.name), monitaReleased: s.monitaReleased, revealed: !!p.revealedAt, dress: s.dressPublished ? s.dress : null });
  } catch (e) { return publicErr(e); }
}

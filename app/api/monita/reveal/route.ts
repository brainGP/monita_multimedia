import { cols, getSettings } from "@/lib/db";
import { sha, limited } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

// Only the owner of the private token can see their own recipient. Nobody can redraw.
export async function POST(req: Request) {
  try {
    if (limited(req, "rev", 20)) return fail("Хэт олон оролдлого.", 429);
    const { token } = await req.json().catch(() => ({}));
    if (typeof token !== "string" || token.length < 20) return fail("Холбоос буруу байна.", 404);
    const { participants, assignments } = await cols();
    const p = await participants.findOne({ tokenHash: sha(token) });
    if (!p) return fail("Холбоос буруу эсвэл хүчингүй болсон байна.", 404);
    const s = await getSettings();
    if (!s.monitaReleased) return fail("Сугалаа хүлээгдэж байна.", 403);
    const a = await assignments.findOne({ _id: "main" });
    const receiver = a?.map[p.name];
    if (!receiver) return fail("Сугалаа хараахан гараагүй байна.", 403);
    if (!p.revealedAt) await participants.updateOne({ _id: p._id }, { $set: { revealedAt: new Date() } });
    return ok({ receiver });
  } catch (e) { return publicErr(e); }
}

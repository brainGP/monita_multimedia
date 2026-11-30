import { cols, getSettings } from "@/lib/db";
import { getDressPartner } from "@/config/dress-partners";
import { sha, limited, currentParticipant } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

// A signed-in participant or private token owner can only reveal their own saved result.
export async function POST(req: Request) {
  try {
    if (limited(req, "rev", 20)) return fail("Хэт олон оролдлого.", 429);
    const { token } = await req.json().catch(() => ({}));
    if (token !== undefined && (typeof token !== "string" || token.length < 20)) return fail("Холбоос буруу байна.", 404);
    const { participants, assignments } = await cols();
    const p = token ? await participants.findOne({ tokenHash: sha(token) }) : await currentParticipant();
    if (!p) return fail("Холбоос буруу эсвэл хүчингүй болсон байна.", 404);
    const s = await getSettings();
    const a = await assignments.findOne({ _id: "main" });
    const receiver = a?.map[p.name];
    if (token && !s.monitaReleased) return fail("Сугалаа хүлээгдэж байна.", 403);
    if (!receiver) return fail("Сугалаа хараахан гараагүй байна.", 403);
    if (!p.revealedAt) await participants.updateOne({ _id: p._id }, { $set: { revealedAt: new Date() } });
    return ok({ receiver, dressPartner: getDressPartner(p.name) });
  } catch (e) { return publicErr(e); }
}

import { z } from "zod";
import { cols } from "@/lib/db";
import { currentParticipant } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";
export async function POST(req: Request) {
  try {
    const p = await currentParticipant();
    if (!p) return fail("Нэвтрээгүй байна.", 401);
    const b = z.object({ wish: z.string().trim().max(200).optional() }).safeParse(await req.json().catch(() => ({})));
    if (!b.success) return fail("Хүсэлт буруу байна.");
    const { participants } = await cols();
    await participants.updateOne({ _id: p._id, confirmed: false }, { $set: { confirmed: true, confirmedAt: new Date(), ...(b.data.wish ? { wish: b.data.wish } : {}) } });
    return ok({ confirmed: true });
  } catch (e) { return publicErr(e); }
}

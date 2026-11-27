import { z } from "zod";
import { cols, getSettings } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

export async function POST(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const body = z.object({
      map: z.record(z.string().min(1).max(60)),
    }).safeParse(await req.json().catch(() => null));
    if (!body.success) return fail("Хослолын мэдээлэл буруу байна.");
    const { participants, assignments } = await cols();
    const names = (await participants.find({}).toArray()).map((p) => p.name);
    if (names.length < 3) return fail("Дор хаяж 3 оролцогч шаардлагатай.");
    const map = body.data.map;
    const receivers = Object.values(map);
    if (!Object.keys(map).length ||
        Object.keys(map).some((name) => !names.includes(name)) ||
        receivers.length !== new Set(receivers).size ||
        receivers.some((name) => !names.includes(name)) ||
        Object.entries(map).some(([giver, receiver]) => giver === receiver)) {
      return fail("Хослол бүрт хүчинтэй хоёр өөр оролцогчийг сонгоно уу.");
    }
    const settings = await getSettings();
    if (settings.monitaReleased) return fail("Монита нээгдсэн тул хослол өөрчлөх боломжгүй.", 409);
    const banned = new Set(settings.exclusions.map(([a, b]) => a + "→" + b));
    if (Object.entries(map).some(([giver, receiver]) => banned.has(giver + "→" + receiver))) {
      return fail("Хориглосон хослол сонгогдсон байна.");
    }
    const current = await assignments.findOne({ _id: "main" });
    if (current?.lockUntil && current.lockUntil > new Date()) {
      return fail("Оролцогч хүрдээрээ сонголт хийж байна. Түр хүлээгээд дахин хадгална уу.", 409);
    }
    const spun = current?.spun ?? [];
    if (spun.some((name) => map[name] !== current?.map[name])) {
      return fail("Оролцогч хүрдээрээ сонгосон хослолыг өөрчлөх боломжгүй.", 409);
    }
    let saved;
    try {
      saved = await assignments.updateOne(
        {
          _id: "main",
          $or: [{ lockUntil: { $exists: false } }, { lockUntil: { $lte: new Date() } }],
        },
        {
          $set: { map, spun, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() },
          $unset: { lockToken: "", lockUntil: "" },
        },
        { upsert: true },
      );
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        return fail("Оролцогч хүрдээрээ сонголт хийж байна. Түр хүлээгээд дахин хадгална уу.", 409);
      }
      throw error;
    }
    if (saved.matchedCount === 0 && !saved.upsertedCount) {
      return fail("Оролцогч хүрдээрээ сонголт хийж байна. Түр хүлээгээд дахин хадгална уу.", 409);
    }
    return ok({ count: Object.keys(map).length, complete: Object.keys(map).length === names.length });
  } catch (e) { return publicErr(e); }
}

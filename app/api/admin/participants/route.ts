import { randomUUID } from "crypto";
import { reconcileRoster } from "@/lib/monita-wheel";
import { z } from "zod";
import { ObjectId } from "mongodb";
import { cols } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

const patch = z.object({
  id: z.string(), name: z.string().trim().min(1).max(60).optional(),
  email: z.string().trim().toLowerCase().email().or(z.literal("")).optional(),
  paid: z.boolean().optional(), confirmed: z.boolean().optional(),
  wish: z.string().trim().max(200).optional(),
  dressCode: z.string().trim().max(200).optional(),
});
const dupe = (e: any) => e?.code === 11000;

async function changeRoster(change: { name: string } | { id: string }) {
  const { participants, assignments, settings, startSession } = await cols();
  // Share the wheel's lock so a spin cannot race with a roster change.
  const lockToken = randomUUID();
  try {
    await assignments.updateOne(
      { _id: "main", $or: [{ lockUntil: { $exists: false } }, { lockUntil: { $lte: new Date() } }] },
      { $set: { lockToken, lockUntil: new Date(Date.now() + 30000) }, $setOnInsert: { map: {}, spun: [], createdAt: new Date() } },
      { upsert: true },
    );
  } catch (error) {
    if (dupe(error)) return fail("Оролцогч яг одоо хүрд эргүүлж байна. Түр хүлээгээд дахин оролдоно уу.", 409);
    throw error;
  }
  const session = startSession();
  try {
    const result = await session.withTransaction(async () => {
      const assignment = await assignments.findOne({ _id: "main", lockToken }, { session });
      if (!assignment) throw new Error("Roster lock lost");
      if ("name" in change) {
        await participants.insertOne({ name: change.name, confirmed: false, paid: false } as any, { session });
      } else {
        const removed = await participants.findOneAndDelete({ _id: new ObjectId(change.id) }, { session });
        if (!removed) return null;
        await participants.updateMany({}, { $pull: { monitaWants: removed.name, monitaAvoids: removed.name } }, { session });
        const current = await settings.findOne({ _id: "event" }, { session });
        await settings.updateOne({ _id: "event" }, { $set: {
          exclusions: (current?.exclusions ?? []).filter(([from, to]) => from !== removed.name && to !== removed.name),
        } }, { session });
      }
      const people = await participants.find({}, { session }).toArray();
      const current = await settings.findOne({ _id: "event" }, { session });
      const reconciled = reconcileRoster(people, assignment.map, assignment.spun ?? [], current?.exclusions ?? []);
      await assignments.updateOne({ _id: "main", lockToken }, { $set: {
        map: reconciled.map, spun: reconciled.spun, updatedAt: new Date(),
      } }, { session });
      // Final release requires a complete roster again; keep the wheel's open state.
      await settings.updateOne({ _id: "event" }, { $set: { monitaReleased: false } }, { session });
      if (reconciled.reset.length) await participants.updateMany(
        { name: { $in: reconciled.reset } }, { $unset: { revealedAt: "" } }, { session },
      );
      return { resetCount: reconciled.reset.length };
    });
    return result ? ok(result) : fail("Оролцогч олдсонгүй.", 404);
  } finally {
    await session.endSession();
    await assignments.updateOne({ _id: "main", lockToken }, { $unset: { lockToken: "", lockUntil: "" } });
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const b = z.object({ name: z.string().trim().min(1).max(60).refine((name) => !/[.$]/.test(name) && !["__proto__", "constructor", "prototype"].includes(name)) }).safeParse(await req.json().catch(() => null));
    if (!b.success) return fail("Нэр буруу байна.");
    return await changeRoster(b.data);
  } catch (e) { return dupe(e) ? fail("Энэ нэр бүртгэлтэй байна.", 409) : publicErr(e); }
}
export async function PATCH(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const b = patch.safeParse(await req.json().catch(() => null));
    if (!b.success) return fail("Мэдээлэл буруу байна.");
    const { id, email, ...rest } = b.data;
    const $set: Record<string, unknown> = { ...rest };
    const $unset: Record<string, ""> = {};
    if (email !== undefined) { if (email) $set.email = email; else $unset.email = ""; }
    const { participants } = await cols();
    await participants.updateOne({ _id: new ObjectId(id) }, { ...(Object.keys($set).length ? { $set } : {}), ...(Object.keys($unset).length ? { $unset } : {}) });
    return ok();
  } catch (e) { return dupe(e) ? fail("Энэ нэр/имэйл өөр хүнд бүртгэлтэй байна.", 409) : publicErr(e); }
}
export async function DELETE(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const body = z.object({ id: z.string().regex(/^[a-fA-F0-9]{24}$/) }).safeParse(await req.json().catch(() => null));
    if (!body.success) return fail("Оролцогчийн мэдээлэл буруу байна.");
    return await changeRoster(body.data);
  } catch (e) { return publicErr(e); }
}

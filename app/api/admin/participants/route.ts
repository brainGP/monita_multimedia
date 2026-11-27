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

export async function POST(req: Request) { // add participant
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const b = z.object({ name: z.string().trim().min(1).max(60) }).safeParse(await req.json().catch(() => null));
    if (!b.success) return fail("Нэр буруу байна.");
    const { participants } = await cols();
    await participants.insertOne({ name: b.data.name, confirmed: false, paid: false } as any);
    return ok();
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
    const { id } = await req.json().catch(() => ({}));
    const { participants, assignments } = await cols();
    if (await assignments.findOne({ _id: "main" })) return fail("Сугалаа үүссэний дараа оролцогч устгах боломжгүй.", 409);
    await participants.deleteOne({ _id: new ObjectId(String(id)) });
    return ok();
  } catch (e) { return publicErr(e); }
}

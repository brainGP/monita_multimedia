import { z } from "zod";
import { cols, getSettings } from "@/lib/db";
import { hashPassword, setCookie, limited, verifyPassword } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(1).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(8).max(128),
});
const duplicateKey = (error: unknown) => !!error && typeof error === "object" && "code" in error && error.code === 11000;

export async function POST(req: Request) {
  try {
    if (limited(req, "login", 10)) return fail("Хэт олон оролдлого. Түр хүлээнэ үү.", 429);
    const b = schema.safeParse(await req.json().catch(() => null));
    if (!b.success) return fail("Нэр, имэйл эсвэл нууц үгийн мэдээлэл буруу байна.");
    const { participants } = await cols();
    let p = await participants.findOne({ email: b.data.email });
    if (!p) {
      p = await participants.findOne({ name: b.data.name });
      if (!p) return fail("Сонгосон нэр бүртгэлд байхгүй байна. Зохион байгуулагчтай холбогдоно уу.", 404);
      if (p.email && p.email.toLowerCase() !== b.data.email) return fail("Энэ нэр өөр имэйл хаягтай холбогдсон байна.", 401);
    }
    if (p.name.trim().toLocaleLowerCase() !== b.data.name.toLocaleLowerCase()) {
      return fail("Нэр болон имэйл хаяг таарахгүй байна.", 401);
    }

    if (!p.email) {
      if (!p.passwordHash && !(await getSettings()).registrationOpen) return fail("Бүртгэл хаалттай байна.", 403);
      if (p.passwordHash && !(await verifyPassword(b.data.password, p.passwordHash))) return fail("Нууц үг буруу байна.", 401);
      const passwordHash = p.passwordHash ?? await hashPassword(b.data.password);
      let updated;
      try {
        updated = await participants.updateOne(
          { _id: p._id, email: { $exists: false }, ...(p.passwordHash ? {} : { passwordHash: { $exists: false } }) },
          { $set: { email: b.data.email, passwordHash } },
        );
      } catch (error) {
        if (duplicateKey(error)) return fail("Энэ имэйл хаяг өөр оролцогчид бүртгэлтэй байна.", 409);
        throw error;
      }
      if (updated.modifiedCount !== 1) {
        const latest = await participants.findOne({ _id: p._id });
        if (!latest || latest.email?.toLowerCase() !== b.data.email || !latest.passwordHash ||
            !(await verifyPassword(b.data.password, latest.passwordHash))) return fail("Энэ нэр аль хэдийн бүртгэгдсэн байна.", 409);
        p = latest;
      } else {
        p = await participants.findOne({ _id: p._id });
        if (!p) return fail("Бүртгэл хадгалж чадсангүй.", 500);
      }
    } else if (p.passwordHash) {
      if (!(await verifyPassword(b.data.password, p.passwordHash))) return fail("Нууц үг буруу байна.", 401);
    } else {
      const passwordHash = await hashPassword(b.data.password);
      const result = await participants.updateOne(
        { _id: p._id, passwordHash: { $exists: false } },
        { $set: { passwordHash } },
      );
      if (result.modifiedCount !== 1) {
        const latest = await participants.findOne({ _id: p._id }, { projection: { passwordHash: 1 } });
        if (!latest?.passwordHash || !(await verifyPassword(b.data.password, latest.passwordHash))) {
          return fail("Нууц үг буруу байна.", 401);
        }
      }
    }
    await setCookie("ms", { pid: String(p._id) }, 60 * 60 * 24 * 60);
    return ok({ name: p.name, confirmed: p.confirmed });
  } catch (e) { return publicErr(e); }
}

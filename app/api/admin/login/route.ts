import { cookies } from "next/headers";
import { setCookie, safeEqual, limited } from "@/lib/auth";
import { ok, fail } from "@/lib/http";
export async function POST(req: Request) {
  if (limited(req, "adm", 5, 5 * 60_000)) return fail("Хэт олон оролдлого. 5 минутын дараа дахин оролдоно уу.", 429);
  const { password } = await req.json().catch(() => ({}));
  const real = process.env.ADMIN_PASSWORD;
  if (!real || typeof password !== "string" || !safeEqual(password, real)) return fail("Нууц үг буруу байна.", 401);
  await setCookie("ma", { admin: true }, 60 * 60 * 12);
  return ok();
}
export async function DELETE() { cookies().delete("ma"); return ok(); }

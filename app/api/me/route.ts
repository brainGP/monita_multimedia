import { currentParticipant } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";
export async function GET() {
  try {
    const p = await currentParticipant();
    return p ? ok({ name: p.name, confirmed: p.confirmed }) : fail("Нэвтрээгүй байна.", 401);
  } catch (e) { return publicErr(e); }
}

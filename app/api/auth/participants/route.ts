import { cols } from "@/lib/db";
import { ok, publicErr } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { participants } = await cols();
    const list = await participants.find({}, { projection: { name: 1 } }).sort({ name: 1 }).toArray();
    return ok({ participants: list.map(({ name }) => name) });
  } catch (error) {
    return publicErr(error);
  }
}

import { cols } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const { participants } = await cols();
  const rows = await participants.find({}).sort({ name: 1 }).toArray();
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const csv = "\uFEFFНэр,Имэйл,Баталгаажсан,Төлсөн\n" + rows.map((p) => [q(p.name), q(p.email ?? ""), p.confirmed ? "Тийм" : "Үгүй", p.paid ? "Тийм" : "Үгүй"].join(",")).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=monita-participants.csv" } });
}

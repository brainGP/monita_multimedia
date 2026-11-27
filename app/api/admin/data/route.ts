import { cols, getSettings } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { ok, fail, publicErr } from "@/lib/http";
import { PARTICIPANT_GENDERS } from "@/config/event";

export async function GET() {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const { participants, assignments } = await cols();
    const s = await getSettings();
    const list = await participants.find({}).sort({ name: 1 }).toArray();
    const assignment = await assignments.findOne({ _id: "main" });
    const hasAssign = !!assignment;
    return ok({
      settings: s, hasAssignments: hasAssign, emailConfigured: emailConfigured(),
      assignmentSpun: assignment?.spun ?? [],
      participants: list.map((p) => ({
        id: String(p._id), name: p.name, email: p.email ?? null, confirmed: p.confirmed, paid: p.paid,
        registeredAt: p.registeredAt ?? null, inviteStatus: p.inviteStatus ?? null, revealed: !!p.revealedAt,
        wish: p.wish ?? null, dressCode: p.dressCode ?? null,
        monitaWants: p.monitaWants ?? [], monitaAvoids: p.monitaAvoids ?? [],
        gender: PARTICIPANT_GENDERS[p.name] ?? "undisclosed",
      })),
      assignmentMap: assignment?.map ?? null,
    });
  } catch (e) { return publicErr(e); }
}

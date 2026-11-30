import { getDressPartner } from "@/config/dress-partners";
import { cols, getSettings } from "@/lib/db";
import { currentParticipant } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

// Never returns emails, tokens, or anyone else's private assignments.
export async function GET() {
  try {
    const p = await currentParticipant();
    if (!p) return fail("Нэвтрээгүй байна.", 401);
    const s = await getSettings();
    const { participants, assignments } = await cols();
    const all = await participants.find({}, { projection: { name: 1, confirmed: 1 } }).sort({ name: 1 }).toArray();
    const names = new Set(all.map((person) => person.name));
    const assignment = await assignments.findOne({ _id: "main" });
    return ok({
      me: {
        name: p.name, confirmed: p.confirmed, wish: p.wish ?? null,
        dressCode: s.dressPublished ? p.dressCode ?? null : null,
        monitaWants: (p.monitaWants ?? []).filter((name) => names.has(name)),
        monitaAvoids: (p.monitaAvoids ?? []).filter((name) => names.has(name)),
        dressPartner: getDressPartner(p.name),
        monitaAssigned: !!assignment?.map[p.name],
        monitaReceiver: assignment?.map[p.name] ?? null,
      },
      flags: { registrationOpen: s.registrationOpen, invitationsPublished: s.invitationsPublished, dressPublished: s.dressPublished, monitaWheelOpen: s.monitaWheelOpen, monitaReleased: s.monitaReleased },
      dress: s.dressPublished ? s.dress : null,
      payment: s.payment && s.payment.account ? s.payment : null,
      announcements: s.announcements, activities: s.activities, otherExpenses: s.otherExpenses, photos: s.photos,
      participants: all.map((x) => ({ name: x.name, confirmed: x.confirmed })),
    });
  } catch (e) { return publicErr(e); }
}

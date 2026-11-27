import { cols } from "@/lib/db";
import { isAdmin, newToken, sha } from "@/lib/auth";
import { emailConfigured, sendInvitation } from "@/lib/email";
import { ok, fail, publicErr } from "@/lib/http";

// Publishes invitations: creates a private token per participant and (if configured) emails the link.
// Without RESEND_API_KEY nothing is emailed; the links are returned so the organizer can send them manually.
export async function POST() {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const { participants, settings } = await cols();
    const list = await participants.find({ email: { $type: "string" } }).toArray();
    const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
    const canEmail = emailConfigured();
    let sent = 0, failed = 0;
    const links: { name: string; link: string }[] = [];
    for (const p of list) {
      const token = newToken(), link = `${base}/m/${token}`;
      let status: "sent" | "failed" | "link-only" = "link-only";
      if (canEmail) { const good = await sendInvitation(p.email!, p.name, link).catch(() => false); status = good ? "sent" : "failed"; if (good) sent++; else failed++; }
      else links.push({ name: p.name, link });
      await participants.updateOne({ _id: p._id }, { $set: { tokenHash: sha(token), inviteStatus: status, ...(status === "sent" ? { inviteSentAt: new Date() } : {}) } });
    }
    await settings.updateOne({ _id: "event" }, { $set: { invitationsPublished: true } });
    return ok({ emailed: canEmail, sent, failed, total: list.length, links: canEmail ? [] : links });
  } catch (e) { return publicErr(e); }
}

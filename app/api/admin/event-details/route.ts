import { z } from "zod";
import { EVENT } from "@/config/event";
import { cols, getSettings } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { emailConfigured, sendEventDetails } from "@/lib/email";
import { ok, fail, publicErr } from "@/lib/http";

export async function POST(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    if (!emailConfigured()) return fail("Имэйл илгээх тохиргоо хийгдээгүй байна.", 503);

    const body = z.object({ participantId: z.string().regex(/^[a-f\d]{24}$/i).optional() }).safeParse(
      await req.json().catch(() => ({})),
    );
    if (!body.success) return fail("Илгээх оролцогчийн мэдээлэл буруу байна.");
    const [{ participants, assignments }, settings] = await Promise.all([cols(), getSettings()]);
    const list = await participants.find({}).sort({ name: 1 }).toArray();
    if (!list.length) return fail("Оролцогчдын жагсаалт хоосон байна.", 409);

    const selected = body.data.participantId
      ? list.filter((person) => String(person._id) === body.data.participantId)
      : list;
    if (body.data.participantId && selected.length === 0) return fail("Оролцогч олдсонгүй.", 404);

    const missingEmails = selected.filter((person) => !person.email);
    if (missingEmails.length) {
      return fail(`Имэйл хаяг дутуу оролцогч: ${missingEmails.map((person) => person.name).join(", ")}`, 409);
    }

    if (!settings.dress.colors.length) return fail("Хувцасны өнгөний мэдээллийг эхлээд тохируулна уу.", 409);
    const missingDressCodes = selected.filter((person) => !person.dressCode?.trim());
    if (missingDressCodes.length) {
      return fail(`Хувийн хувцасны код дутуу оролцогч: ${missingDressCodes.map((person) => person.name).join(", ")}`, 409);
    }

    const saved = await assignments.findOne({ _id: "main" });
    const names = list.map((person) => person.name);
    const map = saved?.map;
    const receivers = map ? Object.values(map) : [];
    if (!map || selected.some((person) =>
      !map[person.name] || !names.includes(map[person.name]) || map[person.name] === person.name,
    )) {
      return fail("Илгээхийн өмнө тухайн оролцогчийн Монита хослолыг хадгална уу.", 409);
    }
    if (!body.data.participantId &&
        (Object.keys(map).length !== names.length ||
         names.some((name) => !(name in map)) ||
         receivers.length !== names.length ||
         new Set(receivers).size !== names.length ||
         names.some((name) => !names.includes(map[name]) || map[name] === name))) {
      return fail("Бүгдэд илгээхийн өмнө бүх Монита хослолыг бүрэн хадгална уу.", 409);
    }

    const dateFormat = new Intl.DateTimeFormat("mn-MN", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Ulaanbaatar",
    });
    const date = `${dateFormat.format(new Date(EVENT.startISO))} — ${dateFormat.format(new Date(EVENT.endISO))}`;
    const failedNames: string[] = [];
    let sent = 0;

    for (const person of selected) {
      try {
        const delivered = await sendEventDetails(person.email!, {
          name: person.name,
          date,
          location: EVENT.location.name,
          mapUrl: EVENT.location.mapUrl,
          monita: map[person.name],
          dressTheme: settings.dress.theme,
          dressDescription: settings.dress.description,
          colors: settings.dress.colors,
          clothing: settings.dress.clothing,
          accessories: settings.dress.accessories,
          personalDressCode: person.dressCode!,
        });
        if (delivered) sent++;
        else failedNames.push(person.name);
      } catch {
        failedNames.push(person.name);
      }
    }

    return ok({ sent, failed: failedNames.length, total: selected.length, failedNames });
  } catch (error) {
    return publicErr(error);
  }
}

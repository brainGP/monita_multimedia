import { z } from "zod";
import { cols } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

const url = z.string().url().max(500);
const schema = z.object({
  registrationOpen: z.boolean(), invitationsPublished: z.boolean(), dressPublished: z.boolean(), monitaWheelOpen: z.boolean(), monitaReleased: z.boolean(),
  dress: z.object({ theme: z.string().max(120), colors: z.array(z.string().max(40)).max(10), description: z.string().max(600), clothing: z.string().max(600), accessories: z.string().max(400), images: z.array(url).max(8) }),
  payment: z.object({ bank: z.string().max(80), account: z.string().max(60), owner: z.string().max(80), memo: z.string().max(120), due: z.string().max(40).nullable() }).nullable(),
  announcements: z.array(z.object({ id: z.string(), text: z.string().max(400), at: z.string() })).max(30),
  activities: z.array(z.object({ id: z.string(), time: z.string().max(30), title: z.string().max(120) })).max(30),
  photos: z.array(url).max(20), otherExpenses: z.number().min(0).max(1e9), depositRefunded: z.number().min(0).max(1e9),
  exclusions: z.array(z.tuple([z.string(), z.string()])).max(60),
}).partial();

export async function PUT(req: Request) {
  try {
    if (!(await isAdmin())) return fail("Эрх хүрэхгүй байна.", 401);
    const b = schema.safeParse(await req.json().catch(() => null));
    if (!b.success) return fail("Тохиргооны мэдээлэл буруу байна.");
    const { settings, assignments, participants } = await cols();
    const currentSettings = await settings.findOne({ _id: "event" });
    if (b.data.monitaWheelOpen && (b.data.monitaReleased ?? currentSettings?.monitaReleased)) {
      return fail("Монита нээгдсэн тул оролцогчдын хүрдийг дахин нээх боломжгүй.", 409);
    }
    if (b.data.monitaReleased) {
      const assignment = await assignments.findOne({ _id: "main" });
      const names = (await participants.find({}, { projection: { name: 1 } }).toArray()).map((person) => person.name);
      const map = assignment?.map ?? {};
      const receivers = Object.values(map);
      if (Object.keys(map).length !== names.length ||
          names.some((name) => !(name in map) || !names.includes(map[name])) ||
          receivers.length !== new Set(receivers).size ||
          names.some((name) => map[name] === name)) {
        return fail("Бүх оролцогчийн хослолыг эхлээд бүрэн онооно уу.", 409);
      }
      if (!(await settings.findOne({ _id: "event", invitationsPublished: true }))) return fail("Монитаг нээхийн өмнө урилга нийтэлж, хувийн холбоосыг илгээсэн байх ёстой.", 409);
    }
    await settings.updateOne(
      { _id: "event" },
      { $set: { ...b.data, ...(b.data.monitaReleased ? { monitaWheelOpen: false } : {}) } },
    );
    return ok();
  } catch (e) { return publicErr(e); }
}

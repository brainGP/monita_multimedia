import { z } from "zod";
import { cols, getSettings } from "@/lib/db";
import { currentParticipant } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";

const schema = z.object({
  wants: z.array(z.string().trim().min(1).max(60)).max(100),
  avoids: z.array(z.string().trim().min(1).max(60)).max(100),
});

export async function PUT(req: Request) {
  try {
    const participant = await currentParticipant();
    if (!participant) return fail("Нэвтрээгүй байна.", 401);
    const { assignments } = await cols();
    const [settings, assignment] = await Promise.all([
      getSettings(),
      assignments.findOne({ _id: "main" }),
    ]);
    if (settings.monitaReleased || assignment?.map[participant.name]) {
      return fail("Таны Монита хослол тогтсон тул сонголт өөрчлөх боломжгүй.", 403);
    }
    if (assignment?.lockUntil && assignment.lockUntil > new Date()) {
      return fail("Оролцогч яг одоо хүрд эргүүлж байна. Түр хүлээгээд дахин хадгална уу.", 409);
    }

    const body = schema.safeParse(await req.json().catch(() => null));
    if (!body.success) return fail("Сонголтын мэдээлэл буруу байна.");

    const wants = [...new Set(body.data.wants)];
    const avoids = [...new Set(body.data.avoids)];
    if (wants.includes(participant.name) || avoids.includes(participant.name)) {
      return fail("Өөрийгөө сонгох боломжгүй.");
    }
    if (wants.some((name) => avoids.includes(name))) {
      return fail("Нэг хүнийг хүссэн болон хүсээгүй жагсаалтад давхар оруулж болохгүй.");
    }

    const { participants } = await cols();
    const names = new Set((await participants.find({}, { projection: { name: 1 } }).toArray()).map((p) => p.name));
    if ([...wants, ...avoids].some((name) => !names.has(name))) {
      return fail("Сонгосон хүн оролцогчдын жагсаалтад байхгүй байна.");
    }

    await participants.updateOne({ _id: participant._id }, { $set: { monitaWants: wants, monitaAvoids: avoids } });
    return ok({ wants, avoids });
  } catch (e) {
    return publicErr(e);
  }
}

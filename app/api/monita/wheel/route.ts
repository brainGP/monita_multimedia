import { randomUUID } from "crypto";
import { cols, getSettings } from "@/lib/db";
import { currentParticipant, limited } from "@/lib/auth";
import { ok, fail, publicErr } from "@/lib/http";
import { chooseWheelOption, getWheelOptions } from "@/lib/monita-wheel";

async function getWheelState(name: string) {
  const [settings, { participants, assignments }] = await Promise.all([getSettings(), cols()]);
  const enabled = settings.monitaWheelOpen && !settings.monitaReleased;
  if (!enabled) return { enabled: false, receiver: null, options: [] };

  const [people, assignment] = await Promise.all([
    participants.find({}, { projection: { name: 1, monitaWants: 1, monitaAvoids: 1 } }).toArray(),
    assignments.findOne({ _id: "main" }),
  ]);
  const map = assignment?.map ?? {};
  const receiver = map[name] ?? null;
  const giver = people.find((person) => person.name === name);
  const selectable = giver && !receiver
    ? new Map(getWheelOptions(giver, people, map, settings.exclusions).map((option) => [option.name, option]))
    : new Map();
  const assignedReceivers = new Set(Object.values(map));
  const options = giver && !receiver
    ? people
      .filter((person) => person.name !== name && !assignedReceivers.has(person.name))
      .map((person) => {
        const available = selectable.get(person.name);
        return {
          name: person.name,
          liked: (giver.monitaWants ?? []).includes(person.name),
          disliked: (giver.monitaAvoids ?? []).includes(person.name),
          selectable: !!available,
          weight: available?.weight ?? 0,
        };
      })
    : [];
  return { enabled, receiver, options };
}

export async function GET() {
  try {
    const participant = await currentParticipant();
    if (!participant) return fail("Нэвтрээгүй байна.", 401);
    return ok(await getWheelState(participant.name));
  } catch (error) {
    return publicErr(error);
  }
}

export async function POST(req: Request) {
  try {
    if (limited(req, "wheel", 50)) return fail("Хэт олон оролдлого.", 429);
    const participant = await currentParticipant();
    if (!participant) return fail("Нэвтрээгүй байна.", 401);

    const settings = await getSettings();
    if (!settings.monitaWheelOpen || settings.monitaReleased) {
      return fail("Оролцогчдын хүрд одоогоор нээлтгүй байна.", 403);
    }

    const { participants, assignments } = await cols();

    try {
      await assignments.updateOne(
        { _id: "main" },
        { $setOnInsert: { map: {}, spun: [], createdAt: new Date() } },
        { upsert: true },
      );
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }

    const lockToken = randomUUID();
    let locked = false;
    for (let attempt = 0; attempt < 120 && !locked; attempt++) {
      const acquired = await assignments.updateOne(
        {
          _id: "main",
          $or: [{ lockUntil: { $exists: false } }, { lockUntil: { $lte: new Date() } }],
        },
        { $set: { lockToken, lockUntil: new Date(Date.now() + 30000) } },
      );
      locked = acquired.modifiedCount === 1;
      if (!locked) await new Promise((resolve) => setTimeout(resolve, 100));
    }
    if (!locked) return fail("Өөр оролцогч яг одоо хүрд эргүүлж байна. Түр хүлээгээд дахин оролдоно уу.", 409);

    try {
      const people = await participants.find(
        {},
        { projection: { name: 1, monitaWants: 1, monitaAvoids: 1 } },
      ).toArray();
      const giver = people.find((person) => person.name === participant.name);
      if (!giver) return fail("Оролцогчдын жагсаалтаас таны нэр олдсонгүй.", 404);

      const assignment = await assignments.findOne({ _id: "main" });
      const map = assignment?.map ?? {};
      if (map[participant.name]) {
        return ok({ receiver: map[participant.name], alreadySpun: true });
      }

      const options = getWheelOptions(giver, people, map, settings.exclusions);
      if (!options.length) {
        return fail("Таны сонголтыг бусдын хостой зөрчилдүүлэхгүйгээр сугалах боломжгүй байна. Зохион байгуулагчтай холбогдоно уу.", 409);
      }
      const selected = chooseWheelOption(options);
      if (!selected) return fail("Сугалааны сонголт олдсонгүй.", 409);

      const mapField = `map.${participant.name}`;
      const assignedReceivers = {
        $map: {
          input: { $objectToArray: { $ifNull: ["$map", {}] } },
          as: "assignment",
          in: "$$assignment.v",
        },
      };
      const result = await assignments.updateOne(
        {
          _id: "main",
          lockToken,
          [mapField]: { $exists: false },
          $expr: { $eq: [false, { $in: [selected.name, assignedReceivers] }] },
        },
        {
          $set: { [mapField]: selected.name, updatedAt: new Date() },
          $addToSet: { spun: participant.name },
        },
      );
      if (result.modifiedCount !== 1) {
        return fail("Хүрдний жагсаалт сая шинэчлэгдлээ. Дахин оролдоно уу.", 409);
      }

      return ok({ receiver: selected.name, alreadySpun: false });
    } finally {
      await assignments.updateOne(
        { _id: "main", lockToken },
        { $unset: { lockToken: "", lockUntil: "" } },
      );
    }
  } catch (error) {
    return publicErr(error);
  }
}

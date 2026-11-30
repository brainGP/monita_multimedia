import { MongoClient, ObjectId, type Db } from "mongodb";
export type Participant = {
  _id: ObjectId; name: string; email?: string; confirmed: boolean; confirmedAt?: Date; paid: boolean;
  registeredAt?: Date; tokenHash?: string; inviteStatus?: "pending" | "sent" | "failed" | "link-only"; inviteSentAt?: Date; revealedAt?: Date;
  wish?: string; dressCode?: string; monitaWants?: string[]; monitaAvoids?: string[];
  passwordHash?: string;
};
export type SettingsDoc = {
  _id: "event"; registrationOpen: boolean; invitationsPublished: boolean; dressPublished: boolean; monitaWheelOpen: boolean; monitaReleased: boolean;
  dress: { theme: string; colors: string[]; description: string; clothing: string; accessories: string; images: string[] };
  payment: { bank: string; account: string; owner: string; memo: string; due: string | null } | null;
  announcements: { id: string; text: string; at: string }[];
  activities: { id: string; time: string; title: string }[];
  photos: string[]; otherExpenses: number; depositRefunded: number; exclusions: [string, string][];
};
export const DEFAULT_SETTINGS: SettingsDoc = {
  _id: "event", registrationOpen: true, invitationsPublished: false, dressPublished: false, monitaWheelOpen: false, monitaReleased: false,
  dress: { theme: "", colors: [], description: "", clothing: "", accessories: "", images: [] },
  payment: null, announcements: [], activities: [], photos: [], otherExpenses: 0, depositRefunded: 0, exclusions: [],
};

const g = globalThis as unknown as { _mc?: Promise<MongoClient>; _ready?: Promise<void> };
async function init(db: Db) {
  const p = db.collection<Participant>("participants");
  await p.createIndex({ name: 1 }, { unique: true });
  await p.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: "string" } } });
  await p.createIndex({ tokenHash: 1 }, { sparse: true });
  await db.collection<SettingsDoc>("settings").updateOne({ _id: "event" }, { $setOnInsert: DEFAULT_SETTINGS }, { upsert: true });
}
export async function cols() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing");
  const client = await (g._mc ??= new MongoClient(process.env.MONGODB_URI).connect());
  const db = client.db(process.env.MONGODB_DB || "monita");
  await (g._ready ??= init(db));
  return {
    startSession: () => client.startSession(),
    participants: db.collection<Participant>("participants"),
    settings: db.collection<SettingsDoc>("settings"),
    assignments: db.collection<{
      _id: string; map: Record<string, string>; spun?: string[]; createdAt: Date; updatedAt?: Date;
      lockToken?: string; lockUntil?: Date;
    }>("assignments"),
  };
}
export async function getSettings(): Promise<SettingsDoc> {
  const { settings } = await cols();
  return { ...DEFAULT_SETTINGS, ...((await settings.findOne({ _id: "event" })) ?? {}) } as SettingsDoc;
}

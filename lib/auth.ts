import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { createHash, timingSafeEqual, randomBytes, scrypt } from "crypto";
import { cols } from "./db";

const key = () => {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is missing");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
};
export async function setCookie(name: string, payload: Record<string, unknown>, maxAge: number) {
  const t = await new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setExpirationTime(`${maxAge}s`).sign(key());
  cookies().set(name, t, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge });
}
async function readCookie(name: string) {
  const v = cookies().get(name)?.value;
  if (!v) return null;
  try { return (await jwtVerify(v, key())).payload; } catch { return null; }
}
export async function currentParticipant() {
  const s = await readCookie("ms");
  if (!s?.pid) return null;
  const { participants } = await cols();
  return participants.findOne({ _id: new ObjectId(String(s.pid)) });
}
export async function isAdmin() { return (await readCookie("ma"))?.admin === true; }
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(24).toString("base64url");
export function safeEqual(a: string, b: string) { return timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b))); }
const derivePassword = (password: string, salt: string) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key));
});
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${(await derivePassword(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: string, encoded: string) {
  const [algorithm, salt, hash] = encoded.split("$");
  if (algorithm !== "scrypt" || !/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{128}$/.test(hash)) return false;
  const actual = await derivePassword(password, salt);
  const expected = Buffer.from(hash, "hex");
  return timingSafeEqual(actual, expected);
}

// tiny in-memory rate limiter (use Redis/Upstash if you deploy multiple instances)
const hits = new Map<string, number[]>();
export function limited(req: Request, bucket: string, max = 10, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const k = bucket + ip, now = Date.now();
  const arr = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  return arr.length > max;
}

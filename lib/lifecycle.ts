import { EVENT } from "@/config/event";
export function lifecycle(f: { registrationOpen: boolean; invitationsPublished: boolean; dressPublished: boolean; monitaReleased: boolean }, hasAssignments: boolean, now = Date.now()) {
  if (now > new Date(EVENT.endISO).getTime()) return "Баяр дууссан";
  if (now > new Date(EVENT.startISO).getTime()) return "Баяр эхэлсэн";
  if (f.monitaReleased) return "Монита тодруулах боломжтой";
  if (hasAssignments) return "Монита сугалаа бэлэн болсон";
  if (f.dressPublished) return "Хувцаслалтын код зарлагдсан";
  if (f.invitationsPublished) return "Урилга нийтлэгдсэн";
  return f.registrationOpen ? "Бүртгэл нээлттэй" : "Бүртгэл дууссан";
}

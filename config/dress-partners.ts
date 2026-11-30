// Display names supplied by the organizer; aliases match existing participant names.
export const DRESS_PAIRS = [
  ["Оргил", "Дээгий"],
  ["Бат-Оргил", "Энхжин"],
  ["Сэцэн", "Марал"],
  ["Санчир", "Одмаа"],
  ["Санжаа", "Жагаана"],
  ["Дөк", "Оюундарь"],
  ["Дарь", "Түмээ"],
] as const;
const aliases: Record<string, string> = {
  Дэлгэрмаа: "Дээгий", Марла: "Марал", Жагаанаа: "Жагаана", Дүмээ: "Түмээ",
  Дариа: "Дарь", Түмэндэмбэрэл: "Түмээ",
};
export function getDressPartner(name: string): string | null {
  const canonical = aliases[name.trim()] ?? name.trim();
  for (const [first, second] of DRESS_PAIRS) {
    if (canonical === first) return second;
    if (canonical === second) return first;
  }
  return null;
}
export const DRESS_PARTNER_MESSAGE = "Хостойгоо хоорондоо ярилцаж, хувцаслалтаа тохироод хос хувцастай ирээрэй!";

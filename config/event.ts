export const EVENT = {
  brand: "Шинэ Жил 2027",
  startISO: "2026-12-04T16:00:00+08:00", // Asia/Ulaanbaatar
  endISO: "2026-12-05T13:00:00+08:00",
  durationHours: 21,
  location: {
    name: "Бага баян амралт",
    lat: 48.1487182, lng: 106.8885863,
    mapUrl: "https://www.google.com/maps/place/Бага+баян+амралт/@48.1487182,106.8885863,652m/data=!3m2!1e3!4b1!4m6!3m5!1s0x5d965f23d4edff1f:0x9ee2eb286ed0958f!8m2!3d48.1487182!4d106.8885863!16s%2Fg%2F11t_j9k5tw",
    facebookUrl: "https://www.facebook.com/share/p/1EJy2rKRgE/",
  },
  money: { perPerson: 130000, rent: 1300000, deposit: 300000, participants: 20 },
};
export const PARTICIPANT_GENDERS: Record<string, "woman" | "man"> = {
  Дэлгэрмаа: "woman",
  Энхжин: "woman",
  Марла: "woman",
  Оюундарь: "woman",
  Шинээ: "woman",
  Жагаанаа: "woman",
  Хүслэн: "woman",
  Одмаа: "woman",
  Дүмээ: "woman",
  Чинболд: "man",
  Сэцэн: "man",
  Тэнгис: "man",
  Дөк: "man",
  Санчир: "man",
  Оргил: "man",
  Оюунбат: "man",
  Тэмүүлэн: "man",
  Цэрэнням: "man",
  "Бат-Оргил": "man",
  Чинхүслэн: "man",
};
export const fmtMoney = (n: number) => n.toLocaleString("en-US") + "₮";
export const calendarUrl = () =>
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=MONITA+2027&dates=20261204T080000Z/20261205T050000Z&location=" +
  encodeURIComponent(EVENT.location.name);

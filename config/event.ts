export const EVENT = {
  brand: "Шинэ Жил 2027",
  startISO: "2026-12-04T16:00:00+08:00", // Asia/Ulaanbaatar
  endISO: "2026-12-05T13:00:00+08:00",
  durationHours: 21,
  location: {
    name: "Шинэ жилийн баярын байршил",
    lat: 47.8155310, lng: 107.3135170,
    mapUrl: "https://maps.app.goo.gl/9uGTZHLiXhERxitG7?g_st=ic",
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
  encodeURIComponent(`${EVENT.location.lat},${EVENT.location.lng}`);

/** O'yin versiyasi — bitta manba. Versiyani faqat shu yerda o'zgartiring. */
/** Shu versiyaning "Yangiliklar" oynasi ko'rsatilganmi (localStorage) */
export const SEEN_VERSION_KEY = "pixel-rpg-seen-version";
export const GAME_VERSION = "3.25.0";

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "3.25.0",
    date: "2026-12-04",
    notes:
      "Yangi dushman — Miko-shifokor. Sakura bog'ida u yaqin yarali dushmanlarga 2 jon qaytaradi, o'zini va boshqa Mikoni davolamaydi. Kritik zarba endi oltin halqa, chaqnash va ancha aniq silkinish bilan ko'rinadi. Har bir superning zarba bosqichida qahramon atrofida rangli puls paydo bo'ladi. Effektlarni kamaytirish sozlamasi yoqilganda qo'shimcha chaqnash va silkinish ishlamaydi.",
  },
  {
    version: "3.24.0",
    date: "2026-12-02",
    notes:
      "Yangi 10-qahramon — Oy kohini. Hilol snaryadlari va kuchli Oy nuri bilan uzoqdan jang qiladi. Oy soyasi teleport qiladi, Oy doirasi ichida jon tiklaydi. To'lin oy superi barcha dushmanlarga kumush nurlar bilan uradi va yaqin do'stlarni davolaydi. Oy kohini uchun uch yangi skin qo'shildi. Onlayn olamda ham uning barcha kuchlari ishlaydi.",
  },
  {
    version: "3.23.3",
    date: "2026-12-03",
    notes:
      "Eski qahramonlar yangi uslubda: Ritsar, Sehrgar va Ovchi effektlari yangilandi. Qilich kesimi, sehrli shar va o'qlar endi yangi qahramonlar darajasida chiroyliroq. Eski xarakter va ranglar saqlangan.",
  },
  {
    version: "1.0.0",
    date: "2026-10-08",
    notes: "Birinchi to'liq versiya",
  },
];

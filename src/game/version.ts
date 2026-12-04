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
    version: "3.23.2",
    date: "2026-12-03",
    notes: "Versiya tuzatish va yangilanish.",
  },
  {
    version: "3.23.1",
    date: "2026-11-26",
    notes:
      "Xatolar tuzatildi. Telefonda kuch kartasi tanlangandan keyin joystik va tugmalar yo'qolib qolmaydi.",
  },
  {
    version: "3.23.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Bo'ri-qiz varvar: panja zarbalari, bo'ri sakrashi va g'azab; superi — Bo'ri uvlashi, ruhiy bo'rilar har bir dushmanni tishlab o'tadi. O'yinning yangi ikonkasi — tosh arka ichidagi qorong'i portal. Rohibaning kaft zarbalari endi o'ziga xos: oltin kaft izi, lotos chaqnashi va qo'ng'iroq ovozi. Super portretlari tanlangan skin rangida chiqadi, Ninja portreti yangidan chizildi. Samuray superidagi qotish tuzatildi. Telefonda kuch kartasi tanlanayotganda tugmalar endi kartalarni yopmaydi.",
  },
  {
    version: "3.22.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Rohiba. Kaft zarbalari bilan oltin nur to'lqinlarini otadi va jang paytida o'zini davolaydi. Muqaddas qadami ortida davolovchi nur izi qoladi. Superi — Oltin lotos: ulkan gul ochilib, barcha dushmanlarni nur bilan uradi va jonni tiklaydi.",
  },
  {
    version: "3.21.0",
    date: "2026-11-24",
    notes:
      "O'yin endi uch tilda: o'zbek, rus va ingliz. Til birinchi ochilishda telefon yoki Telegram tiliga qarab o'zi tanlanadi. Istalgan payt Sozlamalarda almashtirish mumkin. Onlayn olam topshiriqlari va dialoglari ham tarjima qilindi.",
  },
  {
    version: "3.20.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Ninja: ikki katana, shurikenlar va tutun bombasi bilan ko'rinmas bo'lib qoladi. Ninjaning superi — Soya bo'roni: soya-nusxalari har bir dushmanni kesib o'tadi. O'yin yangi effektlar bilan jonlandi: zarba uchqunlari, dushmanlarning parchalanib yoki ruh bo'lib yo'qolishi, tanga, sandiq va bosslar effektlari. Do'stingizni chaqiring — ikkalangiz ham 100 oltin olasiz, besh do'st chaqirganlarga maxsus skin. O'rmon Shohi jangi telefonda silliqroq ishlaydi.",
  },
  {
    version: "1.0.0",
    date: "2026-10-08",
    notes: "Birinchi to'liq versiya",
  },
];

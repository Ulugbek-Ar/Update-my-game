/** O'yin versiyasi — bitta manba. Versiyani faqat shu yerda o'zgartiring. */
/** Shu versiyaning "Yangiliklar" oynasi ko'rsatilganmi (localStorage) */
export const SEEN_VERSION_KEY = "pixel-rpg-seen-version";
export const GAME_VERSION = "3.27.1";

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "3.27.1",
    date: "2026-12-23",
    notes:
      "Nekromant to'liq o'yinga ulandi. Sprite, hujum, dash, super, kuch kartalari, onlayn moslik va barcha tizimlar bilan ishlaydi. Boshqa qahramonlar o'zgarmagan.",
  },
  {
    version: "3.27.0",
    date: "2026-12-09",
    notes:
      "Yangi qahramon — Nekromant. Kapalyonli, yashil olovli, bosh suyakli. Zaharli yashil sehr otadi va ruh chaqiradi. Asosiy tizimga qo'shildi (to'liq integratsiya davom etmoqda).",
  },
  {
    version: "3.26.1",
    date: "2026-12-09",
    notes:
      "Ritsar qilich kesimi yangi uslubda sinov: yorqinroq yoy, oq chet va qo'shimcha uchqunlar. Eski rang va xarakter saqlangan.",
  },
  {
    version: "3.26.0",
    date: "2026-12-05",
    notes:
      "Kunlik sinovga har kuni almashinuvchi qo'shimcha vazifa qo'shildi. 10 kombo qiling, 12 dushmanni yenging yoki dastlabki ikki to'lqinni jarohatsiz o'ting. Kunlik vazifa uchun 20 oltin, sinovda g'alaba qilgani uchun 30 oltin beriladi. Vazifa jarayoni o'yin ekranida ko'rinadi va olingan mukofot kunlik natijada saqlanadi.",
  },
];

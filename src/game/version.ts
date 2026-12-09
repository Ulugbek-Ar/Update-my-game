/** O'yin versiyasi — bitta manba. Versiyani faqat shu yerda o'zgartiring. */
/** Shu versiyaning "Yangiliklar" oynasi ko'rsatilganmi (localStorage) */
export const SEEN_VERSION_KEY = "pixel-rpg-seen-version";
export const GAME_VERSION = "3.26.0";

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "3.26.0",
    date: "2026-12-05",
    notes:
      "Kunlik sinovga har kuni almashinuvchi qo'shimcha vazifa qo'shildi. 10 kombo qiling, 12 dushmanni yenging yoki dastlabki ikki to'lqinni jarohatsiz o'ting. Kunlik vazifa uchun 20 oltin, sinovda g'alaba qilgani uchun 30 oltin beriladi. Vazifa jarayoni o'yin ekranida ko'rinadi va olingan mukofot kunlik natijada saqlanadi. Ritsar qilich kesimi yangi uslubda sinovda.",
  },
];

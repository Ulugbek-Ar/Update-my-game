/** OY KOHINI portreti — TO‘LIN OY cut-in kartasi uchun 96x96, olddan va simmetrik piksel-art. */
import { Pixels } from "./sprites";
import { domeNormal, inPolygon, overlay, put, shade, sym, type Pt } from "./portraitKit";

export const MOON_PORTRAIT_GRID = 96;
export const MOON_PORTRAIT_FRAMES = 3;
export const MOON_PORTRAIT_COLORS = [
  "#070a16", "#101a38", "#1d2c59", "#34477c", "#6075aa",
  "#4c5e88", "#8798c8", "#b8c9ec", "#eef4ff", "#ffffff",
  "#17203e", "#334774", "#a9c8ff", "#d9e8ff",
  "#a96f62", "#d6a18e", "#efc4b2",
  "#20243a", "#4e5b7c", "#7889ad", "#15182a", "#b86f78",
] as const;

const ROBE = [2, 3, 4, 5] as const;
const HAIR = [6, 7, 8, 9] as const;
const MOON = [11, 12, 13, 14] as const;
const SKIN = [15, 16, 17] as const;
const DARK = [18, 19, 20] as const;
const SHOULDERS: Pt[] = sym([[40, 60], [28, 66], [16, 74], [10, 95]]);
const PALMS: Pt[] = sym([[47, 66], [44, 70], [43, 80], [44, 88]]);
const SLEEVES: Pt[] = sym([[44, 86], [34, 88], [30, 95]]);

export function moonPortraitPixels(frame = 0): Uint8Array {
  const n = MOON_PORTRAIT_GRID;
  const p = new Pixels(n);
  const f = Math.max(0, Math.min(MOON_PORTRAIT_FRAMES - 1, frame));
  const mx = 48, my = 36;
  // Orqa fonda katta to‘lin oy; ikkinchi kadrdan nur halqasi kengayadi.
  shade(p, (x, y) => Math.hypot(x - mx, y - my) < 31, [10, 0, 86, 75], domeNormal(mx, my, 31, 31), MOON, { rim: 14, lift: 0.1 });
  if (f >= 1) {
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r = 33 + (i % 3);
      put(p, i % 2 ? 13 : 14, Math.round(mx + Math.cos(a) * r), Math.round(my + Math.sin(a) * r));
    }
  }
  // Yopiq to‘q-ko‘k libos va kumush hoshiyalar.
  shade(p, inPolygon(SHOULDERS), [0, 58, 95, 95], (x, y) => [(x - 48) / 40, (y - 72) / 50 - 0.3], ROBE, { lift: 0.08 });
  for (let y = 62; y < 95; y++) {
    const k = (y - 62) * 0.5;
    put(p, 7, Math.round(40 - k), y); put(p, 7, Math.round(56 + k), y);
    put(p, 13, Math.round(41 - k), y); put(p, 13, Math.round(55 + k), y);
    if (y > 70) { put(p, 5, Math.round(26 - k * 0.3), y); put(p, 5, Math.round(70 + k * 0.3), y); }
  }
  shade(p, (x, y) => Math.abs(x - 48) < 6 && y > 52 && y < 64, [40, 50, 56, 64], () => [0, 0.4], SKIN);
  shade(p, inPolygon(SLEEVES), [20, 84, 76, 95], domeNormal(48, 92, 20, 10), ROBE);
  shade(p, inPolygon(PALMS), [40, 64, 56, 90], domeNormal(48, 78, 6, 14), SKIN, { lift: 0.1 });
  for (let y = 67; y < 86; y++) put(p, 15, 48, y);
  for (const y of [71, 74, 77]) { put(p, 15, 45, y); put(p, 15, 51, y); }
  for (let x = 41; x <= 55; x++) { put(p, 7, x, 86); put(p, 13, x, 87); }

  // Yuz.
  shade(p, (x, y) => ((x - 48) / 13) ** 2 + ((y - 42) / 16) ** 2 < 1, [34, 26, 62, 58], domeNormal(48, 40, 13, 16), SKIN, { lift: 0.15 });
  // Uzun oppoq soch: tepadan yonlarga va yelkagacha tushadi.
  const hair = (x: number, y: number) => {
    const top = ((x - 48) / 16) ** 2 + ((y - 35) / 15) ** 2 < 1 && y < 34 + Math.abs(x - 48) * 0.42;
    const side = Math.abs(x - 48) > 11 && Math.abs(x - 48) < 18 && y > 29 && y < 70;
    return top || side;
  };
  shade(p, hair, [27, 18, 69, 72], domeNormal(48, 34, 16, 15), HAIR, { lift: 0.08 });
  for (let y = 23; y < 33; y++) put(p, 9, 48, y);
  // To‘q kapalak qanotlari va oq gulli toj.
  for (const s of [-1, 1]) {
    shade(p, (x, y) => s * (x - 48) > 11 && s * (x - 48) < 24 && y > 15 && y < 29 - s * (x - 48) * 0.25, [22, 12, 74, 32], domeNormal(48 + s * 17, 21, 7, 7), DARK);
    for (const [dx, dy] of [[7, 23], [0, 20], [-7, 23]] as const) {
      put(p, 9, 48 + s * dx, dy); put(p, 14, 48 + s * dx + 1, dy); put(p, 7, 48 + s * dx, dy + 1);
    }
  }
  // Qosh, ko‘z, burun, lab, peshonadagi hilol va yuz bo‘yoqlari.
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 6; k++) put(p, 21, 48 + s * (3 + k), 37 - (k > 1 && k < 5 ? 1 : 0));
    const ex = 48 + s * 6;
    if (f < 2) for (let k = -3; k <= 3; k++) put(p, 21, ex + k, 42 + (Math.abs(k) < 2 ? 1 : 0));
    else { for (let k = -3; k <= 3; k++) put(p, 21, ex + k, 41); put(p, 1, ex, 42); put(p, 14, ex - s, 42); }
    put(p, 14, 48 + s * 9, 46); put(p, 14, 48 + s * 10, 47); put(p, 14, 48 + s * 9, 48);
  }
  put(p, 15, 48, 46); put(p, 16, 47, 48); put(p, 16, 49, 48);
  for (let x = 45; x <= 51; x++) put(p, 22, x, 52);
  // Hilol: ikki qavsli kichik oq belgi.
  for (const [x, y] of [[47, 31], [47, 32], [48, 33], [49, 33], [50, 32]] as const) put(p, 14, x, y);

  const out = p.outlined();
  const o = overlay(out, n);
  if (f >= 1) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const len = f === 2 ? 8 : 5;
    for (let r = 34; r < 34 + len; r++) o(Math.round(mx + Math.cos(a) * r), Math.round(my + Math.sin(a) * r), r % 2 ? 13 : 14, true);
  }
  if (f === 2) for (let y = 56; y < 67; y++) o(48, y, y < 60 ? 10 : 14, true);
  return out;
}

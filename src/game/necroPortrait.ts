/**
 * Nekromant portreti: kapalyonli, yashil olovli, bosh suyakli.
 * Pixel-art uslubida.
 */
import { px } from "./animation";

export function drawNecroPortrait(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
) {
  const s = scale;
  // Kapalyon
  px(c, "#2a1a3a", x - 8 * s, y - 14 * s, 16 * s, 8 * s);
  px(c, "#1a0f28", x - 6 * s, y - 16 * s, 12 * s, 4 * s);
  // Yuz
  px(c, "#f0d0c0", x - 4 * s, y - 8 * s, 8 * s, 6 * s);
  // Ko'zlar
  px(c, "#39ff88", x - 3 * s, y - 6 * s, 2 * s, 2 * s);
  px(c, "#39ff88", x + 1 * s, y - 6 * s, 2 * s, 2 * s);
  // Soch
  px(c, "#d0d0e0", x - 5 * s, y - 10 * s, 10 * s, 3 * s);
  // Bosh suyak yelkasida
  px(c, "#e0e0e0", x + 6 * s, y - 4 * s, 4 * s, 4 * s);
  px(c, "#1a1a1a", x + 7 * s, y - 3 * s, 1 * s, 1 * s);
  px(c, "#1a1a1a", x + 9 * s, y - 3 * s, 1 * s, 1 * s);
  // Yashil olov qo'lda
  px(c, "#39ff88", x - 10 * s, y - 2 * s, 3 * s, 5 * s);
  px(c, "#a0ffc8", x - 9 * s, y - 4 * s, 1 * s, 2 * s);
}


export const NECRO_PORTRAIT_GRID = 96;
export const NECRO_PORTRAIT_COLORS = ["#0a0810", "#2a1a3a", "#39ff88", "#e0e0e0", "#f0d0c0"] as const;

/** 96x96 portret piksellari (0 bo'sh, 1.. rang indeksi). */
export function necroPortraitPixels(_variant = 0): Uint8Array {
  const n = NECRO_PORTRAIT_GRID;
  const data = new Uint8Array(n * n);
  // Oddiy kapalyonli siluet (markazda)
  for (let y = 20; y < 76; y++)
    for (let x = 28; x < 68; x++) {
      const i = y * n + x;
      if (y < 36) data[i] = 2; // kapalyon
      else if (y < 48 && x > 36 && x < 60) data[i] = 5; // yuz
      else data[i] = 2; // tana
    }
  // Yashil ko'zlar
  data[40 * n + 40] = 3;
  data[40 * n + 52] = 3;
  return data;
}

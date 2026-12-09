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

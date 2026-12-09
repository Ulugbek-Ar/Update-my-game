/**
 * Nekromant sprite freymlari: yurish, hujum, super.
 * Oddiy pixel-art.
 */
import { px } from "./animation";

export const NECRO_FRAME = {
  idle: 0,
  walk: 1,
  attack: 2,
  super: 3,
} as const;

export function drawNecro(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  dir: number,
) {
  const flip = dir < 0;
  c.save();
  if (flip) {
    c.translate(x, 0);
    c.scale(-1, 1);
    c.translate(-x, 0);
  }

  // Tana
  px(c, "#3a2a4a", x - 6, y - 10, 12, 14);
  // Kapalyon
  px(c, "#2a1a3a", x - 7, y - 16, 14, 8);
  // Yuz
  px(c, "#f0d0c0", x - 3, y - 8, 6, 5);
  // Ko'zlar
  px(c, "#39ff88", x - 2, y - 6, 1, 1);
  px(c, "#39ff88", x + 1, y - 6, 1, 1);

  if (frame === NECRO_FRAME.attack) {
    // Yashil olov qo'lda
    px(c, "#39ff88", x + 6, y - 4, 3, 6);
    px(c, "#a0ffc8", x + 7, y - 6, 1, 2);
  }

  if (frame === NECRO_FRAME.super) {
    // Atrofda yashil halqa
    c.strokeStyle = "rgba(57,255,136,0.7)";
    c.beginPath();
    c.arc(x, y, 18, 0, Math.PI * 2);
    c.stroke();
  }

  c.restore();
}

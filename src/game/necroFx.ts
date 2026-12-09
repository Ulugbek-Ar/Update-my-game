/**
 * Nekromant effektlari: zaharli yashil olov va ruh zarrachalari.
 * Oddiy hujum va super uchun.
 */
import { px } from "./animation";
import { withAlpha } from "./hero";

export const NECRO_GREEN = "#39ff88";
export const NECRO_DARK = "#0a4d2e";
export const NECRO_GLOW = "#a0ffc8";

/** Yashil olov zarrachasi */
export function drawGreenFlame(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  size = 4,
) {
  const pulse = 0.7 + 0.3 * Math.sin(t * 12);
  c.fillStyle = withAlpha(NECRO_GREEN, 0.85 * pulse);
  px(c, NECRO_GREEN, Math.round(x - size / 2), Math.round(y - size), size, size + 2);
  c.fillStyle = withAlpha(NECRO_GLOW, 0.6 * pulse);
  px(c, NECRO_GLOW, Math.round(x - 1), Math.round(y - size - 1), 2, 2);
}

/** Ruh chaqirish halqasi */
export function drawSoulRing(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  c.strokeStyle = withAlpha(NECRO_GREEN, alpha);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = withAlpha(NECRO_GLOW, alpha * 0.5);
  c.beginPath();
  c.arc(x, y, r + 3, 0, Math.PI * 2);
  c.stroke();
}

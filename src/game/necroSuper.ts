/**
 * Nekromant superi: O'liklar chaqiruvi.
 * Yashil olov ichida ruhlar chaqiriladi, atrofdagi dushmanlarga zarar beradi.
 */
import { px } from "./animation";
import { withAlpha } from "./hero";
import { NECRO_GREEN, NECRO_GLOW } from "./necroFx";

export const SOUL_CALL_TIME = 1.8;
export const SOUL_CALL_R = 70;
export const SOUL_CALL_DMG_MUL = 3.2;

export class NecroSuper {
  t = 0;
  active = false;
  x = 0;
  y = 0;
  hit: object[] = [];

  start(x: number, y: number) {
    this.active = true;
    this.t = 0;
    this.x = x;
    this.y = y;
    this.hit = [];
  }

  update(dt: number) {
    if (!this.active) return;
    this.t += dt;
    if (this.t >= SOUL_CALL_TIME) this.active = false;
  }

  render(c: CanvasRenderingContext2D) {
    if (!this.active) return;
    const k = this.t / SOUL_CALL_TIME;
    const r = SOUL_CALL_R * Math.min(1, k * 1.4);
    const a = 1 - k * 0.7;

    // Markaziy yashil olov
    c.fillStyle = withAlpha(NECRO_GREEN, 0.9 * a);
    c.beginPath();
    c.arc(this.x, this.y, 12 + Math.sin(this.t * 20) * 4, 0, Math.PI * 2);
    c.fill();

    // Kengayuvchi ruh halqasi
    c.strokeStyle = withAlpha(NECRO_GLOW, a);
    c.lineWidth = 3;
    c.beginPath();
    c.arc(this.x, this.y, r, 0, Math.PI * 2);
    c.stroke();

    // Kichik ruh uchqunlari
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + this.t * 3;
      const px_ = this.x + Math.cos(ang) * r * 0.7;
      const py_ = this.y + Math.sin(ang) * r * 0.7;
      px(c, NECRO_GREEN, Math.round(px_ - 1), Math.round(py_ - 1), 3, 3);
    }
  }
}

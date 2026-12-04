/** Oy kohinining hilol snaryadi va davolovchi OY DOIRASI — faqat chizish. */
import { px } from "./animation";
import { withAlpha } from "./hero";
import type { Bolt, MoonWell } from "./player";
import { DEFAULT_THEME, type SkinTheme } from "./skinFx";

const MOON = DEFAULT_THEME.moon;

export function renderMoonBolt(
  c: CanvasRenderingContext2D,
  b: Pick<Bolt, "x" | "y" | "vx" | "vy" | "size" | "power">,
  time: number,
  T: SkinTheme = MOON,
) {
  const a = Math.atan2(b.vy, b.vx);
  const strong = (b.power ?? 1) > 1;
  const s = b.size / 6;
  c.save();
  c.translate(Math.round(b.x), Math.round(b.y));
  c.rotate(a + Math.sin(time * 8) * 0.12);
  c.scale(s, s);
  // Oq-kumush hilol: tashqi yoy va ichini kesib oluvchi to‘q yarim halqa.
  c.strokeStyle = withAlpha(T.glow, 0.95);
  c.lineWidth = strong ? 3 : 2;
  c.beginPath();
  c.arc(0, 0, strong ? 6 : 4, -1.15, 1.15);
  c.stroke();
  c.strokeStyle = withAlpha(T.accent, 0.85);
  c.lineWidth = 1;
  c.beginPath();
  c.arc(1.5, 0, strong ? 4 : 2.5, -1.1, 1.1);
  c.stroke();
  px(c, T.glint, -1, -1, 2, 2);
  c.restore();
}

/** Davolash doirasi: kumush halqa, hilol runalari va yuporiga ko‘tariluvchi nur nuqtalari. */
export function renderMoonWells(
  c: CanvasRenderingContext2D,
  wells: readonly MoonWell[],
  time: number,
  T: SkinTheme = MOON,
  reduced = false,
) {
  for (const w of wells) {
    if (w.life <= 0) continue;
    const k = Math.min(1, w.life, w.maxLife - w.life + 0.2);
    const r = w.r;
    c.fillStyle = withAlpha(T.accent, 0.1 * k);
    c.beginPath();
    c.ellipse(w.x, w.y, r, r * 0.55, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = withAlpha(T.glow, 0.75 * k);
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(w.x, w.y, r - 1, (r - 1) * 0.55, 0, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = withAlpha(T.accent, 0.5 * k);
    c.beginPath();
    c.ellipse(w.x, w.y, r * 0.72, r * 0.4, 0, 0, Math.PI * 2);
    c.stroke();
    const n = reduced ? 3 : 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + time * 0.35;
      const x = w.x + Math.cos(a) * r * 0.82;
      const y = w.y + Math.sin(a) * r * 0.45;
      px(c, withAlpha(i % 2 ? T.glow : T.glint, k), x, y, i % 3 === 0 ? 2 : 1, 1);
    }
    if (!reduced) {
      for (let i = 0; i < 4; i++) {
        const yy = (time * 9 + i * 5) % 15;
        px(c, withAlpha(T.glow, 0.65 * k), w.x - 9 + i * 6, w.y - yy, 1, 2);
      }
    }
  }
}

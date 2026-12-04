/**
 * OY KOHINI (qahramon, id "moon") — kod bilan chizilgan 48x48 pikselli kadrlar.
 * Oppoqlangan kumush soch, peshonada hilol, yuzdagi oq chiziqlar, to‘q kapalak va oq gulli toj,
 * kumush/to‘q-ko‘k YOPIQ libos va hilolli tayoq. Bolalar uchun munosib, anime emas.
 * 5 rang: 1 siyoh, 2 to‘q-ko‘k libos/kapalak, 3 kumush soch/burmalar, 4 oy nuri/gullar, 5 teri.
 */
import type { AnimState } from "./animation";
import type { Pixels } from "./sprites";

type Point = readonly [number, number];
export const MOON_GRID = 48;
const OFF = (MOON_GRID - 32) / 2;

export const MOON_FRAME = { left: 3, aim: 6, beam: 7, dash: 8 } as const;
export const MOON_SUPER_FRAME = { pray: 9, rise: 10, float: 11 } as const;

interface Pose {
  bob: number;
  lean: number;
  low?: number;
  lift?: number;
  hem: number;
  lf: number;
  rf: number;
  hand: Point;
  off: Point;
  glow?: "r" | "l";
  orb?: Point;
  closed?: boolean;
  lying?: boolean;
}

// prettier-ignore
const IDLE: readonly Pose[] = [
  { bob: 0, lean: 0, hem: 0, lf: 12, rf: 18, hand: [20, 18], off: [14, 19] },
  { bob: 1, lean: 0, hem: 0, lf: 12, rf: 18, hand: [20, 19], off: [14, 20] },
  { bob: 1, lean: 0, hem: 1, lf: 12, rf: 18, hand: [20, 19], off: [14, 20] },
  { bob: 0, lean: 0, hem: 1, lf: 12, rf: 18, hand: [20, 18], off: [14, 19] },
];
// prettier-ignore
const WALK: readonly Pose[] = [
  { bob: 0, lean: 1, hem: 1, lf: 10, rf: 20, hand: [22, 19], off: [11, 19] },
  { bob: 1, lean: 1, hem: 0, lf: 12, rf: 18, hand: [21, 20], off: [12, 20] },
  { bob: 0, lean: 1, hem: -1, lf: 14, rf: 16, hand: [20, 20], off: [13, 21] },
  { bob: 0, lean: 1, hem: 1, lf: 20, rf: 10, hand: [20, 18], off: [13, 21] },
  { bob: 1, lean: 1, hem: 0, lf: 18, rf: 12, hand: [21, 19], off: [12, 21] },
  { bob: 0, lean: 1, hem: -1, lf: 16, rf: 14, hand: [22, 20], off: [11, 20] },
];
// prettier-ignore
const ATTACK: readonly Pose[] = [
  { bob: 0, lean: -1, hem: 0, lf: 12, rf: 19, hand: [18, 15], off: [14, 19] },
  { bob: 1, lean: 2, low: 1, hem: -1, lf: 11, rf: 20, hand: [29, 14], off: [13, 19], glow: "r", orb: [31, 12] },
  { bob: 1, lean: 1, hem: 0, lf: 11, rf: 20, hand: [24, 16], off: [13, 19] },
  { bob: 0, lean: -1, hem: 0, lf: 12, rf: 19, hand: [20, 19], off: [16, 14] },
  { bob: 1, lean: 2, low: 1, hem: -1, lf: 11, rf: 20, hand: [19, 19], off: [29, 14], glow: "l", orb: [31, 12] },
  { bob: 1, lean: 1, hem: 0, lf: 11, rf: 20, hand: [19, 19], off: [24, 16] },
  { bob: 1, lean: -1, low: 1, hem: 0, lf: 11, rf: 19, hand: [21, 15], off: [20, 18], orb: [23, 13] },
  { bob: 0, lean: 2, hem: -1, lf: 11, rf: 21, hand: [27, 14], off: [26, 17], orb: [31, 12], glow: "r" },
  { bob: 1, lean: 3, low: 1, hem: -3, lf: 9, rf: 20, hand: [22, 20], off: [10, 20] },
  { bob: 0, lean: 0, hem: 0, lf: 12, rf: 18, hand: [18, 15], off: [17, 15], closed: true },
  { bob: 0, lean: 0, lift: 3, hem: 1, lf: 13, rf: 17, hand: [18, 15], off: [17, 15], closed: true },
  { bob: 0, lean: 0, lift: 6, hem: -1, lf: 13, rf: 17, hand: [18, 15], off: [17, 15], closed: true, orb: [17, 7] },
];
// prettier-ignore
const HURT: readonly Pose[] = [
  { bob: 1, lean: -3, hem: 2, lf: 12, rf: 20, hand: [22, 14], off: [9, 15] },
];
// prettier-ignore
const DEATH: readonly Pose[] = [
  { bob: 2, lean: 1, low: 3, hem: 0, lf: 11, rf: 19, hand: [19, 21], off: [15, 21], closed: true },
  { bob: 0, lean: 0, hem: 0, lf: 0, rf: 0, hand: [0, 0], off: [0, 0], lying: true },
  { bob: 0, lean: 0, hem: 1, lf: 0, rf: 0, hand: [0, 0], off: [0, 0], lying: true },
];

const FRAMES: Record<AnimState, readonly Pose[]> = { idle: IDLE, walk: WALK, attack: ATTACK, hurt: HURT, death: DEATH };
export const MOON_FRAMES: Record<AnimState, number> = {
  idle: IDLE.length,
  walk: WALK.length,
  attack: ATTACK.length,
  hurt: HURT.length,
  death: DEATH.length,
};

function sleeve(p: Pixels, from: Point, hand: Point, glow: boolean) {
  const [hx, hy] = hand;
  const dx = hx - from[0], dy = hy - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  p.line(2, from, [Math.round(hx - ux * 2), Math.round(hy - uy * 2)], 3);
  p.rect(3, Math.round(hx - ux * 2) - 1, Math.round(hy - uy * 2) - 1, 2, 2);
  p.rect(5, hx - 1, hy - 1, 2, 2);
  if (glow) {
    p.rect(4, hx, hy - 3, 1, 2);
    p.rect(4, hx + 1, hy - 4, 1, 1);
  }
}

function lyingBody(p: Pixels, f: Pose) {
  p.rect(2, 5, 24, 18, 4);
  p.rect(3, 8, 25, 12, 1);
  p.rect(4, 13, 24, 1, 4);
  p.rect(4, 5 + f.hem, 27, 2, 1);
  p.ellipse(5, 26, 25, 3, 2.5);
  p.ellipse(3, 28, 22, 5, 3);
  p.rect(1, 27, 23, 3, 4);
  p.rect(4, 22, 21, 1, 7);
}

function moonPriestess(p: Pixels, f: Pose, back: boolean) {
  if (f.lying) return lyingBody(p, f);
  const lift = f.lift ?? 0;
  const b = f.bob + (f.low ?? 0) - lift;
  const l = f.lean;
  const hx = 16 + l, hy = 8 + b;
  const top = 13 + b;
  const foot = 28 - lift;

  // Uzun oppoq soch: libosdan oldin orqa qatlam, ikki yon va belgacha.
  p.ellipse(3, hx, hy + 3, 5.5, 7);
  p.rect(3, hx - 5, hy + 1, 2, 12 - lift);
  p.rect(3, hx + 4, hy + 1, 2, 12 - lift);
  p.rect(4, hx - 5, hy + 4, 1, 5);
  p.rect(4, hx + 5, hy + 4, 1, 5);

  const offFront = f.off[0] >= 20 || f.glow === "l";
  if (!offFront) sleeve(p, [13 + l, top + 1], f.off, false);
  if (!lift) {
    p.rect(1, f.lf, foot, 3, 1);
    p.rect(1, f.rf, foot, 3, 1);
  }
  // Yopiq libos, kumush burmalar va oy nuri hoshiyasi.
  p.polygon(2, [[12 + l, top], [21 + l, top], [23 + f.hem, foot], [9 + f.hem, foot]]);
  p.line(3, [15 + l, top + 7], [13 + f.hem, foot - 2], 1);
  p.line(3, [19 + l, top + 7], [20 + f.hem, foot - 2], 1);
  p.line(4, [10 + f.hem, foot - 1], [22 + f.hem, foot - 1], 1);
  p.rect(3, 12 + Math.round(l / 2), top + 6, 10, 2);
  p.rect(4, 16 + Math.round(l / 2), top + 7, 1, 3);
  if (!back) {
    p.line(4, [15 + l, top], [17 + l, top + 3], 1);
    p.line(4, [19 + l, top], [17 + l, top + 3], 1);
  } else p.rect(3, 16 + l, top + 1, 1, 5);

  // Yuz, oppoq soch va peshonadagi hilol.
  if (back) {
    p.ellipse(3, hx + 0.5, hy, 4.8, 4.8);
    p.rect(4, hx - 3, hy - 4, 7, 2);
  } else {
    p.ellipse(5, hx + 0.5, hy + 0.5, 4.2, 4.5);
    p.ellipse(3, hx + 0.5, hy - 2.2, 4.8, 3.1, hy - 2);
    p.rect(3, hx - 4, hy - 2, 3, 4);
    p.rect(4, hx + 2, hy - 4, 3, 1);
    if (f.closed) {
      p.rect(1, hx + 1, hy + 1, 2, 1);
      p.rect(1, hx + 4, hy + 1, 1, 1);
    } else {
      p.rect(1, hx + 1, hy, 1, 2);
      p.rect(1, hx + 4, hy, 1, 2);
    }
    // Peshonada kichik hilol va yuzdagi ikki oq bo‘yoq chizig‘i.
    p.rect(4, hx + 2, hy - 3, 2, 1);
    p.rect(4, hx + 2, hy - 2, 1, 1);
    p.rect(4, hx, hy + 2, 2, 1);
    p.rect(4, hx + 4, hy + 2, 2, 1);
  }
  // To‘q kapalak va oq gulli toj.
  p.rect(2, hx - 5, hy - 6, 2, 2);
  p.rect(2, hx + 4, hy - 6, 2, 2);
  for (const fx of [-3, 0, 3]) {
    p.rect(4, hx + fx, hy - 6 - (fx === 0 ? 1 : 0), 1, 1);
    p.rect(3, hx + fx + 1, hy - 5, 1, 1);
  }

  if (offFront) sleeve(p, [14 + l, top + 1], f.off, f.glow === "l");
  sleeve(p, [20 + l, top + 1], f.hand, f.glow === "r");
  // Hilolli tayoq: old qo‘ldan yuqoriga, uchida ochiq yarim oy.
  const sx = f.hand[0] + 2, sy = f.hand[1] - 10;
  p.line(3, [f.hand[0] + 1, f.hand[1] + 4], [sx, sy], 1);
  p.rect(4, sx - 1, sy - 2, 1, 4);
  p.rect(4, sx, sy - 3, 2, 1);
  p.rect(4, sx, sy + 2, 2, 1);
  p.rect(4, sx + 2, sy - 2, 1, 1);
  if (f.orb) {
    p.rect(4, f.orb[0] - 1, f.orb[1] - 1, 3, 3);
    p.rect(3, f.orb[0], f.orb[1], 1, 1);
  }
}

export function drawMoon(p: Pixels, state: AnimState, frame: number, back: boolean) {
  p.ox = p.oy = OFF;
  const list = FRAMES[state];
  moonPriestess(p, list[frame] ?? list[0]!, back && state !== "death");
}

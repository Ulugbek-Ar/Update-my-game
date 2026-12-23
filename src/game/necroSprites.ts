/**
 * NEKROMANT (qahramon, id "necro") — kod bilan chizilgan 48x48 pikselli kadrlar.
 * Kapalyonli yashil libos, bosh suyagi, yashil olov va ruh. Bolalar uchun munosib.
 * 5 rang: 1 siyoh, 2 kapalyon/libos, 3 yashil sehr/olov, 4 bosh suyak/oq, 5 teri.
 * Moon/Wolf uslubida: to'liq pozalar (idle, walk, attack, super, hurt, death).
 */
import type { AnimState } from "./animation";
import type { Pixels } from "./sprites";

type Point = readonly [number, number];
export const NECRO_GRID = 48;
const OFF = (NECRO_GRID - 32) / 2;

export const NECRO_FRAME = {
  idle: 0,
  walk: 1,
  attack: 2,
  super: 3,
  hurt: 4,
  death: 5,
} as const;

interface Pose {
  bob: number;
  lean: number;
  low?: number;
  hood: number;
  lf: number;
  rf: number;
  hand: Point;
  off: Point;
  flame?: boolean;
  ring?: boolean;
  closed?: boolean;
  lying?: boolean;
}

// prettier-ignore
const IDLE: readonly Pose[] = [
  { bob: 0, lean: 0, hood: 0, lf: 12, rf: 18, hand: [20, 18], off: [13, 19] },
  { bob: 1, lean: 0, hood: 1, lf: 12, rf: 18, hand: [20, 19], off: [13, 20] },
  { bob: 1, lean: 0, hood: 1, lf: 12, rf: 18, hand: [20, 19], off: [13, 20] },
  { bob: 0, lean: 0, hood: 0, lf: 12, rf: 18, hand: [20, 18], off: [13, 19] },
];

// prettier-ignore
const WALK: readonly Pose[] = [
  { bob: 0, lean: 1, hood: 0, lf: 10, rf: 20, hand: [22, 19], off: [11, 19] },
  { bob: 1, lean: 1, hood: 1, lf: 12, rf: 18, hand: [21, 20], off: [12, 20] },
  { bob: 0, lean: 1, hood: 0, lf: 14, rf: 16, hand: [20, 20], off: [13, 21] },
  { bob: 0, lean: 1, hood: 0, lf: 18, rf: 12, hand: [20, 18], off: [13, 21] },
  { bob: 1, lean: 1, hood: 1, lf: 16, rf: 14, hand: [21, 19], off: [12, 21] },
  { bob: 0, lean: 1, hood: 0, lf: 14, rf: 16, hand: [22, 20], off: [11, 20] },
];

// prettier-ignore
const ATTACK: readonly Pose[] = [
  { bob: 0, lean: -1, hood: 0, lf: 12, rf: 19, hand: [18, 15], off: [14, 19] },
  { bob: 1, lean: 2, low: 1, hood: 0, lf: 11, rf: 20, hand: [29, 14], off: [13, 19], flame: true },
  { bob: 1, lean: 1, hood: 0, lf: 11, rf: 20, hand: [24, 16], off: [13, 19] },
  { bob: 0, lean: -1, hood: 0, lf: 12, rf: 19, hand: [20, 19], off: [16, 14] },
  { bob: 1, lean: 2, low: 1, hood: 0, lf: 11, rf: 20, hand: [19, 19], off: [29, 14], flame: true },
  { bob: 1, lean: 1, hood: 0, lf: 11, rf: 20, hand: [19, 19], off: [24, 16] },
];

// prettier-ignore
const SUPER: readonly Pose[] = [
  { bob: 0, lean: 0, hood: 0, lf: 12, rf: 18, hand: [16, 16], off: [16, 16], ring: true, closed: true },
  { bob: 1, lean: 0, hood: 1, lf: 12, rf: 18, hand: [16, 15], off: [16, 15], ring: true, closed: true },
];

// prettier-ignore
const HURT: readonly Pose[] = [
  { bob: 1, lean: -3, hood: 2, lf: 12, rf: 20, hand: [22, 14], off: [14, 16] },
];

// prettier-ignore
const DEATH: readonly Pose[] = [
  { bob: 2, lean: 1, hood: 1, lf: 11, rf: 19, hand: [19, 21], off: [13, 21], closed: true },
  { bob: 0, lean: 0, hood: 0, lf: 0, rf: 0, hand: [0, 0], off: [0, 0], lying: true },
];

const FRAMES: Record<AnimState, readonly Pose[]> = {
  idle: IDLE,
  walk: WALK,
  attack: ATTACK,
  hurt: HURT,
  death: DEATH,
};

export function necroFrameIndex(state: AnimState, frame: number, superActive = false): number {
  if (superActive && state === "attack") return NECRO_FRAME.super;
  const list = FRAMES[state] ?? IDLE;
  return Math.min(frame, list.length - 1);
}

function sleeve(p: Pixels, from: Point, hand: Point, glow: boolean) {
  const [hx, hy] = hand;
  const dx = hx - from[0], dy = hy - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  p.line(2, from, [Math.round(hx - ux * 2), Math.round(hy - uy * 2)], 3);
  p.rect(2, Math.round(hx - ux * 2) - 1, Math.round(hy - uy * 2) - 1, 2, 2);
  p.rect(5, hx - 1, hy - 1, 2, 2);
  if (glow) {
    p.rect(3, hx, hy - 3, 1, 2);
    p.rect(3, hx + 1, hy - 4, 1, 1);
  }
}

function lyingBody(p: Pixels) {
  p.rect(2, 5, 24, 18, 4);
  p.rect(4, 8, 25, 10, 2);
  p.ellipse(4, 26, 25, 3, 2.5);
  p.rect(1, 27, 23, 3, 4);
  p.rect(3, 22, 21, 1, 6);
}

function necroBody(p: Pixels, f: Pose, back: boolean) {
  if (f.lying) return lyingBody(p);
  const b = f.bob + (f.low ?? 0);
  const l = f.lean;
  const hx = 16 + l;
  const hy = 8 + b;
  const top = 13 + b;
  const foot = 28;

  // Kapalyon / soch orqa
  p.ellipse(2, hx, hy + 2, 6, 7);
  p.rect(2, hx - 5, hy + 1, 10, 8);

  const offFront = f.off[0] >= 20 || f.flame;
  if (!offFront) sleeve(p, [13 + l, top + 1], f.off, false);
  p.rect(1, f.lf, foot, 3, 1);
  p.rect(1, f.rf, foot, 3, 1);

  // Libos
  p.polygon(2, [[12 + l, top], [21 + l, top], [23, foot], [9, foot]]);
  p.line(3, [15 + l, top + 7], [13, foot - 2], 1);
  p.line(3, [19 + l, top + 7], [20, foot - 2], 1);
  p.rect(3, 12 + Math.round(l / 2), top + 6, 10, 2);

  // Yuz / bosh suyak
  if (back) {
    p.ellipse(2, hx + 0.5, hy, 4.8, 4.8);
    p.rect(1, hx - 3, hy - 4, 7, 2);
  } else {
    p.ellipse(4, hx + 0.5, hy + 0.5, 4.2, 4.5);
    p.ellipse(2, hx + 0.5, hy - 2.2, 4.8, 3.1, hy - 2);
    if (f.closed) {
      p.rect(1, hx - 2, hy + 1, 5, 1);
    } else {
      p.rect(3, hx - 2, hy, 2, 2);
      p.rect(3, hx + 1, hy, 2, 2);
    }
    // Yelka bosh suyagi
    p.rect(4, 18 + l, top + 2, 5, 5);
    p.rect(1, 19 + l, top + 3, 1, 1);
    p.rect(1, 21 + l, top + 3, 1, 1);
  }

  sleeve(p, [19 + l, top + 1], f.hand, !!f.flame);

  if (f.flame) {
    const [fx, fy] = f.hand;
    p.rect(3, fx + 1, fy - 5, 3, 5);
    p.rect(4, fx + 2, fy - 7, 1, 2);
  }

  if (f.ring) {
    p.rect(3, 4, 14, 2, 2);
    p.rect(3, 22, 14, 2, 2);
    p.rect(3, 12, 6, 2, 2);
    p.rect(3, 12, 22, 2, 2);
  }
}

export function drawNecroPixels(
  p: Pixels,
  state: AnimState,
  frame: number,
  back = false,
  superActive = false,
) {
  const list = superActive && state === "attack" ? SUPER : (FRAMES[state] ?? IDLE);
  const pose = list[frame % list.length] ?? list[0]!;
  necroBody(p, pose, back);
}

export function drawNecro(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  dir: number,
) {
  // Fallback
}

/**
 * Nekromant o'yinchi freymi yordamchisi.
 * player.ts dagi moonFrame uslubida.
 */
import type { AnimState } from "./animation";
import { NECRO_FRAME } from "./necroSprites";

export function necroFrame(
  dead: boolean,
  animState: AnimState,
  animFrame: number,
  dashing: boolean,
  spinTimer: number,
  charge: number,
  chargeTime: number,
  casting: boolean,
  superFrame: number,
): [AnimState, number] {
  const F = NECRO_FRAME;
  if (casting && superFrame >= 0 && !dead) return ["attack", F.super];
  if (dead || animState === "hurt") return [animState, animFrame];
  if (dashing) return ["attack", F.walk];
  if (spinTimer > 0) return ["attack", F.attack];
  if (charge >= Math.min(0.2, chargeTime)) return ["attack", F.attack];
  if (animState === "attack") return ["attack", F.attack];
  return [animState, animFrame];
}

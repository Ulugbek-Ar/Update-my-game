/**
 * Nekromant (id "necro"): yashil olov va ruh chaqirish.
 * 5 yurak, tezlik 94. Uzoqdan yashil olov otadi, yaqindan ruh zarbasi.
 */
export const NECRO_MAX_HP = 5;
export const NECRO_SPEED = 94;
export const NECRO_CD = 0.38;
export const NECRO_BOLT_SPEED = 180;
export const NECRO_BOLT_RANGE = 150;
export const NECRO_DASH_CD = 1.1;
export const NECRO_SOUL_CD = 3.5;
export const NECRO_SOUL_CHARGE = 0.5;
export const NECRO_SOUL_R = 40;
export const NECRO_SOUL_MUL = 2.4;

/** Yashil olov snaryadi */
export interface NecroBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hit: object[];
}

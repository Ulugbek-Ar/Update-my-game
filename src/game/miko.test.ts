import { describe, expect, it } from "vitest";
import { Enemy, MIKO_HEAL, MIKO_RANGE } from "./enemy";
import { Player } from "./player";
import { spritePixels } from "./sprites";
import { WAVES4, WORLD_KINDS } from "./waves";
import type { AnimState } from "./animation";

function tick(healer: Enemy, player: Player, allies: Enemy[], seconds: number) {
  for (let i = 0; i < Math.ceil(seconds / 0.025); i++) healer.update(0.025, player, allies);
}

describe("Miko-shifokor", () => {
  it("0.85 s tayyorgarlikdan keyin yaqin yarali ittifoqchiga 2 jon qaytaradi", () => {
    const p = new Player();
    p.x = 290;
    p.y = 210;
    const miko = new Enemy("miko", 120, 100);
    miko.spawn = 0;
    miko.aiTimer = 0.01;
    const ally = new Enemy("ninja", 100, 100);
    ally.spawn = 0;
    ally.hp = 1;
    tick(miko, p, [miko, ally], 0.03);
    expect(miko.healTarget).toBe(ally);
    expect(miko.healWindup).toBeGreaterThan(0.8);
    expect(miko.cue).toBe("healCharge");
    tick(miko, p, [miko, ally], 0.9);
    expect(ally.hp).toBe(3);
    expect(miko.cue).toBe("heal");
    expect(miko.healShow).toBeGreaterThan(0);
  });

  it("o'zini va boshqa Mikoni davolamaydi", () => {
    const p = new Player();
    const a = new Enemy("miko", 100, 100);
    const b = new Enemy("miko", 130, 100);
    a.spawn = b.spawn = 0;
    a.hp = b.hp = 1;
    a.aiTimer = b.aiTimer = 0.01;
    tick(a, p, [a, b], 2);
    tick(b, p, [a, b], 2);
    expect(a.hp).toBe(1);
    expect(b.hp).toBe(1);
    expect(a.healTarget).toBeNull();
    expect(b.healTarget).toBeNull();
  });

  it("masofadan tashqaridagi yaralini davolamaydi va ortiqcha jon bermaydi", () => {
    const p = new Player();
    const miko = new Enemy("miko", 100, 100);
    const near = new Enemy("ninja", 130, 100);
    const far = new Enemy("tengu", 100 + MIKO_RANGE + 30, 100);
    miko.spawn = near.spawn = far.spawn = 0;
    miko.aiTimer = 0.01;
    near.hp = near.maxHp - 1;
    far.hp = 1;
    tick(miko, p, [miko, near, far], 1);
    expect(near.hp).toBe(near.maxHp);
    expect(far.hp).toBe(1);
    expect(miko.healTarget).toBe(near);
  });

  it("Sakura bog'ining ikkinchi va to'rtinchi to'lqinida qatnashadi", () => {
    expect(WORLD_KINDS[4]).toContain("miko");
    expect(WAVES4[1]).toContain("miko");
    expect(WAVES4[3]).toContain("miko");
    expect(WAVES4[4]).not.toContain("miko");
    expect(MIKO_HEAL).toBe(2);
  });

  it("13 ta alohida, besh rangli piksel kadri bor", () => {
    const counts: Record<AnimState, number> = { idle: 2, walk: 4, attack: 3, hurt: 1, death: 3 };
    const all: string[] = [];
    for (const [state, count] of Object.entries(counts) as [AnimState, number][])
      for (let frame = 0; frame < count; frame++) {
        const pixels = spritePixels("miko", state, frame);
        expect(pixels.length).toBe(32 * 32);
        expect(Math.max(...pixels)).toBeLessThanOrEqual(5);
        all.push(pixels.join(","));
      }
    expect(new Set(all).size).toBe(13);
  });
});

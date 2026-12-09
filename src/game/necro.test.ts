import { describe, it, expect } from "vitest";
import { NECRO_MAX_HP, NECRO_SPEED } from "./necro";
import { SOUL_CALL_TIME, SOUL_CALL_R } from "./necroSuper";

describe("Necromancer", () => {
  it("has correct base stats", () => {
    expect(NECRO_MAX_HP).toBe(5);
    expect(NECRO_SPEED).toBe(94);
  });

  it("super has reasonable values", () => {
    expect(SOUL_CALL_TIME).toBeGreaterThan(1);
    expect(SOUL_CALL_R).toBeGreaterThan(50);
  });
});

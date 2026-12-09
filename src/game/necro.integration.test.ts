import { describe, it, expect } from "vitest";
import { HEROES } from "./hero";
import { NECRO_MAX_HP } from "./necro";

describe("Necromancer integration", () => {
  it("is in the hero list", () => {
    expect(HEROES).toContain("necro");
  });

  it("has base HP", () => {
    expect(NECRO_MAX_HP).toBe(5);
  });
});

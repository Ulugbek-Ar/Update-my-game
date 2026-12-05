import { describe, expect, it } from "vitest";
import { Effects } from "./effects";

describe("Kritik va super zarba effektlari", () => {
  it("kritik zarba halqa, qisqa chaqnash va silkinish beradi", () => {
    const fx = new Effects();
    fx.reduced = false;
    fx.critical(80, 90);
    expect(fx.rings).toHaveLength(1);
    expect(fx.rings[0]?.color).toBe("#ffe14d");
    expect(fx.overlayAlpha).toBeGreaterThan(0);
    expect(fx.shake).toBe(0.12);
    fx.update(0.3);
    expect(fx.rings).toHaveLength(0);
    expect(fx.overlayAlpha).toBe(0);
  });

  it("super zarba bosqichida egasi atrofida rangli puls chiqadi", () => {
    const fx = new Effects();
    fx.reduced = false;
    fx.superPulse("#a9c8ff", 100, 120);
    expect(fx.rings[0]).toMatchObject({ x: 100, y: 120, r: 12, color: "#a9c8ff" });
    expect(fx.overlayAlpha).toBeCloseTo(0.16);
    expect(fx.shake).toBe(0.22);
  });

  it("effektlar kamaytirilganda qo'shimcha chaqnash va silkinish yo'q", () => {
    const fx = new Effects();
    fx.reduced = true;
    fx.critical(80, 90);
    fx.superPulse("#fff", 100, 120);
    expect(fx.rings).toHaveLength(0);
    expect(fx.overlayAlpha).toBe(0);
    expect(fx.shake).toBe(0);
  });
});

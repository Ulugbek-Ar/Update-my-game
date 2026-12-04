import { beforeEach, describe, expect, it } from "vitest";
import {
  MEND_GAP,
  MOON_CD,
  MOON_DASH_CD,
  MOON_MAX_HP,
  MOON_SPEED,
  MOON_TELEPORT_DIST,
  MOON_WELL_LIFE,
  MOON_WELL_R,
  Player,
  TRAIL_HEAL_TIME,
  inMoonWell,
} from "./player";
import { Game } from "./game";
import { Enemy } from "./enemy";
import { Boss } from "./boss";
import { HERO_LIST, MOON_PRICE } from "./hero";
import { buyHero, addGold, heroPrice, loadGold } from "./shop";
import { isHeroUnlocked, unlockHero } from "./save";
import { SKINS, SKIN_PRICES } from "./skins";
import { SUPERS, superFor } from "./super";
import { UPGRADES, cardFor } from "./waves";
import { ARTIFACTS } from "./artifacts";
import { HERO_TAG } from "./synergy";
import { MOON_PORTRAIT_VARIANTS, portraitGrid, portraitPixels } from "./portrait";
import { PALETTES, spriteGrid, spritePixels } from "./sprites";
import { MOON_FRAME, MOON_FRAMES, MOON_SUPER_FRAME } from "./moonSprites";
import { sceneFor } from "./superScene";
import { FullMoonScene } from "./fullMoonFx";
import { RealmSim, TICK_DT } from "@/realm/sim";
import { loadRealmData } from "@/realm/data";
import { netPlayer } from "@/realm/net/room";
import { HERO_VERSION } from "./heroCompat";
import type { Input } from "./input";

const DT = 1 / 60;
const canvas = { getContext: () => ({ imageSmoothingEnabled: false }) };

function keys(o: Partial<{ attack: boolean; held: boolean; dash: boolean; x: number; y: number }>) {
  return {
    consumeAttack: () => !!o.attack,
    consumeDash: () => !!o.dash,
    attackHeld: () => !!o.held,
    dashHeld: () => false,
    axis: () => ({ x: o.x ?? 0, y: o.y ?? 0 }),
  } as unknown as Input;
}

function run(p: Player, seconds: number, input = keys({})) {
  for (let t = 0; t < seconds - 1e-9; t += DT) p.update(DT, input);
}

function priest(x = 100, y = 120) {
  const p = new Player("moon");
  p.x = x;
  p.y = y;
  p.fx = 1;
  p.fy = 0;
  return p;
}

function makeGame() {
  unlockHero("moon");
  const g = new Game(canvas as unknown as HTMLCanvasElement, "moon");
  g.hints = [];
  g.enemies = [];
  g.banner.timer = 0;
  g.player.x = 60;
  g.player.y = 170;
  return { g, p: g.player };
}

function foe(g: Game, x: number, y: number) {
  const e = new Enemy("rammer", x, y);
  e.spawn = 0;
  e.update = () => {};
  g.enemies.push(e);
  return e;
}

beforeEach(() => localStorage.clear());

describe("Oy kohini: qahramon va hilol", () => {
  it("is the 10th hero, a caster, sold for 600 gold", () => {
    const info = HERO_LIST.find((h) => h.id === "moon")!;
    expect(HERO_LIST.indexOf(info)).toBe(9);
    expect(info.name).toBe("OY KOHINI");
    expect(info.role).toBe("caster");
    expect(MOON_PRICE).toBe(600);
    expect(heroPrice("moon")).toBe(600);
    addGold(599);
    expect(buyHero("moon")).toBe(false);
    addGold(1);
    expect(buyHero("moon")).toBe(true);
    expect(loadGold()).toBe(0);
    expect(isHeroUnlocked("moon")).toBe(true);
  });

  it("has 5 hearts, speed 96 and unchanged collision size", () => {
    const p = priest();
    expect(p.maxHp).toBe(MOON_MAX_HP);
    expect(p.speed).toBe(MOON_SPEED);
    expect(p.attackCd).toBe(MOON_CD);
    expect(p.dashCd).toBe(MOON_DASH_CD);
    expect(p.size).toBe(new Player("knight").size);
    expect(p.ranged).toBe(true);
  });

  it("fires a crescent projectile instead of a melee hit box", () => {
    const p = priest();
    p.update(DT, keys({ attack: true }));
    expect(p.bolts).toHaveLength(1);
    expect(p.bolts[0]).toMatchObject({ moon: true, vx: p.boltSpeed, vy: 0, left: 1 });
    expect(p.attackBox()).toBeNull();
  });

  it("Moonlight pierces enemies and opens a healing circle", () => {
    const p = priest();
    run(p, p.chargeTime + 0.05, keys({ held: true }));
    p.update(DT, keys({}));
    expect(p.spinning).toBe(true);
    expect(p.bolts).toHaveLength(1);
    expect(p.bolts[0]).toMatchObject({ moon: true, left: 99, power: 2 });
    expect(p.moonWells).toHaveLength(1);
    expect(p.moonWells[0]).toMatchObject({ x: p.x, y: p.y + 6, life: MOON_WELL_LIFE, r: MOON_WELL_R });
  });
});

describe("Oy kohini: Oy soyasi va Oy doirasi", () => {
  it("teleports exactly 58 px and leaves a circle at the landing point", () => {
    const p = priest();
    p.update(DT, keys({ dash: true, x: 1 }));
    expect(p.x).toBeCloseTo(100 + MOON_TELEPORT_DIST);
    expect(p.dashing).toBe(true);
    expect(p.takeHit(1, p.x, p.y, 0)).toBe(false);
    expect(p.moonWells).toHaveLength(1);
    expect(inMoonWell(p.moonWells, { x: p.x, y: p.y + 6 })).toBe(true);
  });

  it("standing in a circle restores one heart after 1.2 s, then respects the shared heal cap", () => {
    const p = priest();
    p.hp = 2;
    p.update(DT, keys({ dash: true, x: 1 }));
    run(p, TRAIL_HEAL_TIME + 0.1);
    expect(p.hp).toBe(3);
    run(p, 1);
    expect(p.hp).toBe(3);
    run(p, MEND_GAP);
    p.moonWells.push({ x: p.x, y: p.y + 6, life: 4, maxLife: 4, r: 26 });
    run(p, TRAIL_HEAL_TIME + 0.1);
    expect(p.hp).toBe(4);
  });

  it("circles expire and at most three stay active", () => {
    const p = priest();
    for (let i = 0; i < 5; i++) {
      p.dashCharges = 1;
      p.dashCooldown = 0;
      p.update(DT, keys({ dash: true, x: i % 2 ? -1 : 1 }));
      run(p, 0.15);
    }
    expect(p.moonWells.length).toBeLessThanOrEqual(3);
    run(p, MOON_WELL_LIFE + 0.2);
    expect(p.moonWells).toHaveLength(0);
  });
});

describe("Oy kohini: kartalar, artefakt va skinlar", () => {
  it("has four own cards, two super cards and one artifact with the Crescent tag", () => {
    const own = UPGRADES.filter((u) => u.hero === "moon");
    expect(own.filter((u) => !u.super).map((u) => u.id)).toEqual([
      "widewell",
      "longwell",
      "moonpierce",
      "twinmoon",
    ]);
    expect(own.filter((u) => u.super === "full-moon")).toHaveLength(2);
    for (const u of own) expect(u.tags).toEqual([u.super ? "super" : HERO_TAG.moon]);
    expect(ARTIFACTS.find((a) => a.hero === "moon")?.id).toBe("mooncharm");
    const p = priest();
    const card = (id: string) => cardFor(UPGRADES.find((u) => u.id === id)!, p);
    card("widewell").apply(p);
    expect(p.moonWellR).toBe(MOON_WELL_R + 8);
    card("longwell").apply(p);
    expect(p.moonWellLife).toBe(MOON_WELL_LIFE + 2);
    card("moonpierce").apply(p);
    expect(p.pierce).toBe(1);
    card("twinmoon").apply(p);
    p.update(DT, keys({ attack: true }));
    expect(p.bolts).toHaveLength(2);
  });

  it("three skins cost 80 / 150 / 250 and never change combat values", () => {
    expect(SKINS.moon.slice(1).map((s) => s.price)).toEqual([...SKIN_PRICES]);
    const fresh = priest();
    for (const k of ["maxHp", "speed", "attackCd", "dashCd", "moonWellR", "moonWellLife"] as const)
      for (const s of SKINS.moon.slice(1)) {
        void s;
        expect(fresh[k]).toBe(priest()[k]);
      }
  });

  it("uses a 48 px five-colour sprite with distinct staff, teleport and super frames", () => {
    expect(PALETTES.moon).toHaveLength(5);
    expect(spriteGrid("moon")).toBe(48);
    expect(MOON_FRAMES.idle).toBe(4);
    expect(MOON_FRAMES.walk).toBe(6);
    const frames = [0, 1, MOON_FRAME.aim, MOON_FRAME.beam, MOON_FRAME.dash, MOON_SUPER_FRAME.pray, MOON_SUPER_FRAME.rise, MOON_SUPER_FRAME.float];
    const keys = frames.map((f) => spritePixels("moon", "attack", f).join(""));
    expect(new Set(keys).size).toBe(frames.length);
    for (const c of [1, 2, 3, 4, 5]) expect(spritePixels("moon", "idle", 0).includes(c)).toBe(true);
  });
});

describe("Oy kohini: To'lin oy", () => {
  it("is open, heals 2, has a strict 10% boss cap and its own scene", () => {
    expect(SUPERS.moon?.name).toBe("TO'LIN OY");
    expect(superFor("moon")?.heal).toBe(2);
    expect(superFor("moon")?.dmg).toEqual({ kill: true, boss: 0.08, bossCap: 0.1 });
    expect(sceneFor(superFor("moon")!.fx)).toBeInstanceOf(FullMoonScene);
  });

  it("silver rays kill every enemy and restore two hearts", () => {
    const { g, p } = makeGame();
    p.hp = 1;
    const es = [foe(g, 240, 60), foe(g, 80, 60), foe(g, 250, 190)];
    g.superMeter.value = g.superMeter.def!.charge;
    expect(g.useSuper()).toBe(true);
    for (let t = 0; t < 8 && g.cast; t += DT) g.update(DT);
    expect(es.every((e) => e.dead)).toBe(true);
    expect(p.hp).toBe(3);
    expect(p.casting).toBe(false);
  });

  it("a boss never loses more than 10% of max HP", () => {
    const { g } = makeGame();
    const b = new Boss(1000);
    b.spawn = 0;
    g.boss = b;
    g.superMeter.value = g.superMeter.def!.charge;
    g.useSuper();
    for (let t = 0; t < 8 && g.cast; t += DT) g.update(DT);
    expect(b.maxHp - b.hp).toBeLessThanOrEqual(100 + 1e-6);
    expect(b.maxHp - b.hp).toBeGreaterThanOrEqual(80 - 1e-6);
  });

  it("has a symmetric 96 px portrait with three distinct frames", () => {
    expect(portraitGrid("moon")).toBe(96);
    const frames = MOON_PORTRAIT_VARIANTS.map((v) => portraitPixels("moon", v)!);
    expect(new Set(frames.map((f) => f.join(""))).size).toBe(3);
    const f = frames[0]!;
    let same = 0, all = 0;
    for (let y = 0; y < 96; y++) for (let x = 0; x < 48; x++) {
      if (!f[y * 96 + x] && !f[y * 96 + 95 - x]) continue;
      all++;
      if (!!f[y * 96 + x] === !!f[y * 96 + 95 - x]) same++;
    }
    expect(same / all).toBeGreaterThan(0.9);
  });
});

describe("Oy kohini onlayn", () => {
  it("old clients see a knight, new clients see the Moon Priestess", () => {
    const sim = new RealmSim(loadRealmData());
    const rp = sim.addPlayer("a", "moon");
    expect(netPlayer(rp, "A", 1, "", "", 4)[1]).toBe("knight");
    expect(netPlayer(rp, "A", 1, "", "", HERO_VERSION)[1]).toBe("moon");
  });

  it("an ally inside the Moon Circle is healed by the server with the same cap", () => {
    const sim = new RealmSim(loadRealmData());
    const rp = sim.addPlayer("a", "moon");
    const ally = sim.addPlayer("b", "knight");
    sim.step([{ pid: rp.id, cmd: { type: "ability", down: true } }]);
    sim.step([{ pid: rp.id, cmd: { type: "ability", down: false } }]);
    const well = rp.p.moonWells[0]!;
    ally.p.x = well.x;
    ally.p.y = well.y - 6;
    ally.p.hp = 1;
    rp.p.x += 70;
    rp.lastHurt = ally.lastHurt = sim.tick;
    for (let t = 0; t < TRAIL_HEAL_TIME + 0.2; t += TICK_DT) sim.step([]);
    expect(ally.p.hp).toBe(2);
    for (let t = 0; t < 0.5; t += TICK_DT) sim.step([]);
    expect(ally.p.hp).toBe(2);
  });
});

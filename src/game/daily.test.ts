import { beforeEach, describe, expect, it } from "vitest";
import {
  DAILY_KEY,
  DAILY_QUEST_REWARD,
  DAILY_WIN_REWARD,
  dailyQuest,
  dailyQuestProgress,
  loadDaily,
  seedFrom,
  seededRandom,
  todayKey,
} from "./daily";
import { Game, BEST_KEY } from "./game";
import { BOSS_WAVE } from "./waves";

beforeEach(() => localStorage.clear());

type GI = {
  startWave(i: number): void;
  damageTarget(t: unknown, d: number): void;
  updateDailyQuest(): void;
  grantDailyWin(): void;
  saveDailyResult(won: boolean): void;
  bankGold(): void;
};

function makeGame(daily?: string, hero: "knight" | "mage" = "knight") {
  const canvas = { getContext: () => ({ imageSmoothingEnabled: false }) };
  const g = new Game(canvas as unknown as HTMLCanvasElement, hero, daily ? { daily } : {});
  return { g, gi: g as unknown as GI };
}

/** To'lqinni tozalab, kartalar ekranigacha olib boradi. */
function clear(g: Game) {
  g.enemies = [];
  g.update(0.02);
}

const spawns = (g: Game) => g.enemies.map((e) => [Math.round(e.x), Math.round(e.y), e.kind]);

describe("Seed", () => {
  it("formats the local date and is deterministic per seed", () => {
    expect(todayKey(new Date(2026, 9, 7))).toBe("2026-10-07");
    const a = seededRandom(seedFrom("2026-10-27"));
    const b = seededRandom(seedFrom("2026-10-27"));
    const c = seededRandom(seedFrom("2026-10-28"));
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect([c(), c(), c()]).not.toEqual(xs);
    for (const x of xs) expect(x >= 0 && x < 1).toBe(true);
  });
});

describe("Kunlik vazifa va mukofot", () => {
  it("har sana uchun vazifa barqaror, 10 kombo / 12 o'ldirish / 2 jarohatsiz to'lqindan biri", () => {
    expect(DAILY_QUEST_REWARD).toBe(20);
    expect(DAILY_WIN_REWARD).toBe(30);
    for (const date of ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"]) {
      const quest = dailyQuest(date);
      expect(dailyQuest(date)).toEqual(quest);
      expect(quest.target).toBe(quest.id === "combo" ? 10 : quest.id === "kills" ? 12 : 2);
    }
  });

  it("vazifa turi bo'yicha to'g'ri hisobni oladi va maqsaddan oshirmaydi", () => {
    const stats = { kills: 14, combo: 11, cleanWaves: 3 };
    expect(dailyQuestProgress({ id: "kills", target: 12, reward: 20 }, stats)).toBe(12);
    expect(dailyQuestProgress({ id: "combo", target: 10, reward: 20 }, stats)).toBe(10);
    expect(dailyQuestProgress({ id: "clean", target: 2, reward: 20 }, stats)).toBe(2);
  });
});

describe("Kunlik sinov", () => {
  it("the same date gives the same waves and the same card choices", () => {
    const runs = [makeGame("2026-10-27").g, makeGame("2026-10-27").g];
    expect(spawns(runs[1]!)).toEqual(spawns(runs[0]!));
    for (let w = 0; w < 3; w++) {
      for (const g of runs) clear(g);
      expect(runs[1]!.choices.map((u) => u.id)).toEqual(runs[0]!.choices.map((u) => u.id));
      for (const g of runs) g.update(0.7); // kartalar qulfi
      for (const g of runs) {
        g.input.pressAttack();
        g.update(0.02);
      }
      expect(runs[1]!.wave).toBe(w + 1);
      expect(spawns(runs[1]!)).toEqual(spawns(runs[0]!));
    }
  });

  it("another date gives different spawn points", () => {
    expect(spawns(makeGame("2026-10-28").g)).not.toEqual(spawns(makeGame("2026-10-27").g));
  });

  it("the single attempt is used as soon as it starts", () => {
    expect(loadDaily("2026-10-27")).toBeNull();
    makeGame("2026-10-27");
    expect(loadDaily("2026-10-27")).toMatchObject({ score: 0, wave: 1, won: false });
    expect(loadDaily("2026-10-28")).toBeNull();
  });

  it("dying ends the daily run: result saved, back to menu, no attempt or normal record", () => {
    const { g } = makeGame("2026-10-27");
    let exited = false;
    g.onExit = () => (exited = true);
    g.score = 420;
    g.player.takeHit(99, g.player.x + 5, g.player.y, 0);
    for (let i = 0; i < 200 && g.phase !== "attempt"; i++) g.update(0.02);
    expect(g.phase).toBe("attempt");
    expect(loadDaily("2026-10-27")).toMatchObject({ score: 420, wave: 1, won: false });
    expect(localStorage.getItem(BEST_KEY)).toBeNull();
    expect(localStorage.getItem("pixel-rpg-attempt")).toBeNull();
    for (let i = 0; i < 200 && !exited; i++) g.update(0.02);
    expect(exited).toBe(true);
  });

  it("winning the daily saves won=true and Enter goes back to the menu (no endless)", () => {
    const { g, gi } = makeGame("2026-10-27", "mage");
    let exited = false;
    g.onExit = () => (exited = true);
    gi.startWave(BOSS_WAVE);
    g.enemies = [];
    g.boss!.spawn = 0;
    gi.damageTarget(g.boss, 999);
    for (let i = 0; i < 200 && g.phase !== "victory"; i++) g.update(0.02);
    expect(g.phase).toBe("victory");
    expect(loadDaily("2026-10-27")).toMatchObject({ won: true, hero: "mage", wave: 5 });
    expect(JSON.parse(localStorage.getItem(DAILY_KEY)!).score).toBe(g.score);
    (g.input as unknown as { enterQueued: boolean }).enterQueued = true;
    g.update(0.02);
    expect(exited).toBe(true);
    expect(g.endless).toBe(false);
  });

  it("12 kills completes the quest once and banks exactly 20 reward gold", () => {
    const { g, gi } = makeGame("2026-12-05");
    g.dailyQuestInfo = { id: "kills", target: 12, reward: 20 };
    g.dailyKills = 12;
    gi.updateDailyQuest();
    gi.updateDailyQuest();
    expect(g.dailyQuestDone).toBe(true);
    expect(g.dailyProgress()).toBe(12);
    expect(g.dailyReward).toBe(20);
    expect(g.runGold).toBe(20);
    expect(loadDaily("2026-12-05")).toMatchObject({ questDone: true, reward: 20 });
    gi.bankGold();
    expect(JSON.parse(localStorage.getItem("pixel-rpg-gold")!)).toBe(20);
  });

  it("daily victory grants exactly 30 gold once and saves the reward", () => {
    const { g, gi } = makeGame("2026-12-05");
    gi.grantDailyWin();
    gi.grantDailyWin();
    gi.saveDailyResult(true);
    expect(g.dailyReward).toBe(30);
    expect(g.runGold).toBe(30);
    expect(loadDaily("2026-12-05")).toMatchObject({ won: true, reward: 30 });
    gi.bankGold();
    expect(JSON.parse(localStorage.getItem("pixel-rpg-gold")!)).toBe(30);
  });
});

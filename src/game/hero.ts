import { t } from "@/i18n";
/** Qahramon tanlovi: bosh menyuda tanlanadi va localStorage'da saqlanadi. */
export type Hero =
  | "knight"
  | "mage"
  | "hunter"
  | "gunner"
  | "paladin"
  | "samurai"
  | "shinobi"
  | "priestess"
  | "wolf"
  | "moon"
  | "necro";

export const HERO_KEY = "pixel-rpg-hero";

/** Qahramon rang mavzusi: qobiliyatlar, HUD va sensor tugmalari shu ranglardan olinadi. */
export interface HeroTheme {
  accent: string;
  accentDark: string;
  glow: string;
  /** Dash/sakrash izi (rgba) */
  trail: string;
  /** Sensor tugmalari va kartadagi yozuv */
  uiText: string;
  /** HUD chizig'idagi bo'sh katak */
  empty: string;
}

export const HERO_THEME: Record<Hero, HeroTheme> = {
  knight: {
    accent: "#68cde4",
    accentDark: "#287faf",
    glow: "#c5e4ec",
    trail: "rgba(104,205,228,0.8)",
    uiText: "#68cde4",
    empty: "#1d3a4a",
  },
  mage: {
    accent: "#ff4d4d",
    accentDark: "#c1121f",
    glow: "#ffb3a0",
    trail: "rgba(193,18,31,0.8)",
    uiText: "#ff4d4d",
    empty: "#3a1418",
  },
  hunter: {
    accent: "#a6f08e",
    accentDark: "#4f8a3a",
    glow: "#e8c37a",
    trail: "rgba(122,170,80,0.8)",
    uiText: "#a6f08e",
    empty: "#1f3a1c",
  },
  gunner: {
    accent: "#d9a441",
    accentDark: "#8a5a2a",
    glow: "#ffe2a0",
    trail: "rgba(150,140,124,0.8)",
    uiText: "#d9a441",
    empty: "#2e2820",
  },
  paladin: {
    accent: "#f2c14e",
    accentDark: "#a87a12",
    glow: "#fff2b0",
    trail: "rgba(255,242,176,0.8)",
    uiText: "#f2c14e",
    empty: "#3a300e",
  },
  samurai: {
    accent: "#ff8fb8",
    accentDark: "#b8456e",
    glow: "#ffd6e6",
    trail: "rgba(255,143,184,0.8)",
    uiText: "#ffe3ee",
    empty: "#3a1a28",
  },
  shinobi: {
    accent: "#ff6f91",
    accentDark: "#7a1420",
    glow: "#e6e2ea",
    trail: "rgba(90,84,104,0.8)",
    uiText: "#ff8a94",
    empty: "#2a1418",
  },
  priestess: {
    accent: "#ffd77a",
    accentDark: "#b0781e",
    glow: "#fffbe8",
    trail: "rgba(255,215,122,0.8)",
    uiText: "#ffe9a8",
    empty: "#3a2e14",
  },
  wolf: {
    accent: "#7fb0ff",
    accentDark: "#2a4a8a",
    glow: "#e4f0ff",
    trail: "rgba(127,176,255,0.8)",
    uiText: "#b8d4ff",
    empty: "#16203a",
  },
  moon: {
    accent: "#a9c8ff",
    accentDark: "#34477c",
    glow: "#eef4ff",
    trail: "rgba(169,200,255,0.8)",
    uiText: "#d9e8ff",
    empty: "#141e38",
  },
  // Nekromant: qorong'i binafsha va zaharli yashil sehr
  necro: {
    accent: "#39ff88",
    accentDark: "#0a4d2e",
    glow: "#a0ffc8",
    trail: "rgba(57,255,136,0.75)",
    uiText: "#7dffb0",
    empty: "#0d1f18",
  },
};

export type Role = "tank" | "warrior" | "caster" | "ranged";

export interface RoleInfo {
  name: string;
  color: string;
  desc: string;
}

export const ROLE_INFO: Record<Role, RoleInfo> = {
  tank: {
    get name() {
      return t("role.tank.name");
    },
    color: "#f2c14e",
    get desc() {
      return t("role.tank.desc");
    },
  },
  warrior: {
    get name() {
      return t("role.warrior.name");
    },
    color: "#68cde4",
    get desc() {
      return t("role.warrior.desc");
    },
  },
  caster: {
    get name() {
      return t("role.caster.name");
    },
    color: "#ff4d4d",
    get desc() {
      return t("role.caster.desc");
    },
  },
  ranged: {
    get name() {
      return t("role.ranged.name");
    },
    color: "#a6f08e",
    get desc() {
      return t("role.ranged.desc");
    },
  },
};

export interface HeroInfo {
  id: Hero;
  name: string;
  theme: HeroTheme;
  price: number;
  desc: string;
  role: Role;
}

export const MAX_HEROES = 12;
export const FREE_HEROES = 3;

export const GUNNER_PRICE = 300;
export const PALADIN_PRICE = 450;
export const SAMURAI_PRICE = 600;
export const SHINOBI_PRICE = 600;
export const PRIESTESS_PRICE = 600;
export const WOLF_PRICE = 600;
export const MOON_PRICE = 600;
export const NECRO_PRICE = 650;

export const HERO_LIST: readonly HeroInfo[] = [
  {
    id: "knight",
    role: "warrior",
    get name() {
      return t("hero.knight.name");
    },
    theme: HERO_THEME.knight,
    price: 0,
    get desc() {
      return t("hero.knight.desc");
    },
  },
  {
    id: "mage",
    role: "caster",
    get name() {
      return t("hero.mage.name");
    },
    theme: HERO_THEME.mage,
    price: 0,
    get desc() {
      return t("hero.mage.desc");
    },
  },
  {
    id: "hunter",
    role: "ranged",
    get name() {
      return t("hero.hunter.name");
    },
    theme: HERO_THEME.hunter,
    price: 0,
    get desc() {
      return t("hero.hunter.desc");
    },
  },
  {
    id: "gunner",
    role: "ranged",
    get name() {
      return t("hero.gunner.name");
    },
    theme: HERO_THEME.gunner,
    price: GUNNER_PRICE,
    get desc() {
      return t("hero.gunner.desc");
    },
  },
  {
    id: "paladin",
    role: "tank",
    get name() {
      return t("hero.paladin.name");
    },
    theme: HERO_THEME.paladin,
    price: PALADIN_PRICE,
    get desc() {
      return t("hero.paladin.desc");
    },
  },
  {
    id: "samurai",
    role: "warrior",
    get name() {
      return t("hero.samurai.name");
    },
    theme: HERO_THEME.samurai,
    price: SAMURAI_PRICE,
    get desc() {
      return t("hero.samurai.desc");
    },
  },
  {
    id: "shinobi",
    role: "warrior",
    get name() {
      return t("hero.shinobi.name");
    },
    theme: HERO_THEME.shinobi,
    price: SHINOBI_PRICE,
    get desc() {
      return t("hero.shinobi.desc");
    },
  },
  {
    id: "priestess",
    role: "warrior",
    get name() {
      return t("hero.priestess.name");
    },
    theme: HERO_THEME.priestess,
    price: PRIESTESS_PRICE,
    get desc() {
      return t("hero.priestess.desc");
    },
  },
  {
    id: "wolf",
    role: "warrior",
    get name() {
      return t("hero.wolf.name");
    },
    theme: HERO_THEME.wolf,
    price: WOLF_PRICE,
    get desc() {
      return t("hero.wolf.desc");
    },
  },
  {
    id: "moon",
    role: "caster",
    get name() {
      return t("hero.moon.name");
    },
    theme: HERO_THEME.moon,
    price: MOON_PRICE,
    get desc() {
      return t("hero.moon.desc");
    },
  },
  {
    id: "necro",
    role: "caster",
    get name() {
      return t("hero.necro.name");
    },
    theme: HERO_THEME.necro,
    price: NECRO_PRICE,
    get desc() {
      return t("hero.necro.desc");
    },
  },
];

export const HEROES: readonly Hero[] = HERO_LIST.map((h) => h.id);
export const HERO_ROLE = Object.fromEntries(HERO_LIST.map((h) => [h.id, h.role])) as Record<
  Hero,
  Role
>;
export const HERO_NAMES = Object.fromEntries(HERO_LIST.map((h) => [h.id, h.name])) as Record<
  Hero,
  string
>;

export function withAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function chargeRingColor(h: Hero | HeroTheme, full: boolean, time: number) {
  const t = typeof h === "string" ? HERO_THEME[h] : h;
  return full ? withAlpha(t.glow, 0.6 + 0.4 * Math.sin(time * 30)) : withAlpha(t.accent, 0.65);
}

export function hudBarColors(h: Hero | HeroTheme) {
  const t = typeof h === "string" ? HERO_THEME[h] : h;
  return { on: t.accent, off: t.accentDark, empty: t.empty };
}

export function loadHero(): Hero {
  try {
    const h = localStorage.getItem(HERO_KEY);
    return HEROES.find((x) => x === h) ?? "knight";
  } catch {
    return "knight";
  }
}

export function saveHero(h: Hero) {
  try {
    localStorage.setItem(HERO_KEY, h);
  } catch {
    /* saqlash imkonsiz */
  }
}

export function bestKeys(h: Hero) {
  return h === "knight"
    ? {
        best: "pixel-rpg-best",
        endless: "pixel-rpg-endless-best",
        ch2: "pixel-rpg-best-ch2",
        ch3: "pixel-rpg-best-ch3",
        ch4: "pixel-rpg-best-ch4",
      }
    : {
        best: `pixel-rpg-best-${h}`,
        endless: `pixel-rpg-endless-best-${h}`,
        ch2: `pixel-rpg-best-ch2-${h}`,
        ch3: `pixel-rpg-best-ch3-${h}`,
        ch4: `pixel-rpg-best-ch4-${h}`,
      };
}

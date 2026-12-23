/**
 * SKIN EFFEKTLARI — skin qahramonning butun "his"ini o'zgartiradi: qobiliyat ranglari (theme),
 * zarrachalar, iz, zarba shakli, ovoz ohangi va (afsonaviy skinda) qo'shimcha animatsiya (fx).
 *
 * QOIDA: skin KUCH BERMAYDI — bu fayl faqat chizish va ovoz uchun. O'yin mantig'i (zarar, tezlik,
 * cooldown, maydon, to'qnashuv) skinni bilmaydi (skins.test.ts tekshiradi).
 *
 * API umumiy: har qanday qahramon effekti (kelajakdagi superlar va yangi qahramonlar ham)
 * `SkinLook` dan rang (theme) va shakl (fx) oladi va heroBurst / heroTrail / heroImpact /
 * renderFlair orqali chiziladi. "default" skin — v3.6 gacha bo'lgan aynan bir xil ko'rinish.
 *
 * Xavf ranglari (danger.ts) dushmanniki: skin effekt ranglari ularga o'xshamasin (test bor).
 */
import { t } from "@/i18n";
import { px } from "./animation";
import { HERO_THEME, withAlpha, type Hero, type HeroTheme } from "./hero";
import type { Effects } from "./effects";

/**
 * Qobiliyat ranglari: HERO_THEME maydonlari + effektlar uchun 10 ta "slot". Har qahramon slotdan
 * o'z ma'nosida foydalanadi (pastdagi DEFAULT_THEME izohlari), lekin nomlar umumiy — yangi effekt
 * shu slotlardan rang oladi va har skin bilan o'zi mos keladi. Barchasi "#rrggbb".
 */
export interface SkinTheme extends HeroTheme {
  /** Zarbaning yorqin cheti (Ritsar qilich yoyi, Sehrgar halqasi, Paladin muqaddas nuri) */
  edge: string;
  /** Ichki ikkinchi chiziq / yorug'lik */
  inner: string;
  /** Zarba uchqunlari */
  spark: string;
  /** Issiq ikkinchi rang (shar tanasi, porox tutuni) */
  hot: string;
  /** Snaryad yadrosi / o'q dastasi */
  core: string;
  /** Snaryad halqasi, tuzoq temiri */
  rim: string;
  /** Kichik yaltiroq nuqta (shar yaltirog'i, o'q uchi) */
  glint: string;
  /** Eng to'q kontur (yoriq, o'q ramkasi) */
  ink: string;
  /** To'q tutun */
  shade: string;
  /** Och tutun / ikkinchi kulrang */
  mist: string;
}

export const THEME_SLOTS = [
  "accent",
  "accentDark",
  "glow",
  "uiText",
  "empty",
  "edge",
  "inner",
  "spark",
  "hot",
  "core",
  "rim",
  "glint",
  "ink",
  "shade",
  "mist",
] as const satisfies readonly (keyof SkinTheme)[];

/** Effekt ranglari (xavf ranglaridan farqi tekshiriladigan slotlar; UI maydonlari emas) */
export const FX_SLOTS = [
  "accent",
  "accentDark",
  "glow",
  "edge",
  "inner",
  "spark",
  "hot",
  "core",
  "rim",
  "glint",
] as const satisfies readonly (keyof SkinTheme)[];

/** Zarracha shakli: square — oddiy kvadrat (default) */
export type ParticleShape =
  | "square"
  | "shard"
  | "star"
  | "puff"
  | "ember"
  | "drop"
  | "streak"
  | "cross"
  | "leaf"
  | "skull"
  | "rune";
/** Harakat izi (dash, sakrash, sirpanish, hamla): square — oddiy (default) */
export type TrailKind =
  "square" | "snow" | "smoke" | "sparkle" | "ember" | "sand" | "shadow" | "leaf";
/** Afsonaviy: zarba tekkanda ekranda kichik shakl */
export type ImpactKind =
  | "crystal"
  | "flare"
  | "crescent"
  | "gust"
  | "phoenix"
  | "moon"
  | "eclipse"
  | "shuriken"
  | "lotus"
  | "fang"
  | "soulring";
/** Afsonaviy: turganda o'ziga xos harakat (ko'z porlashi, aura...) va hujumdagi "flourish" */
export type FlairKind =
  | "frost"
  | "halo"
  | "eyes"
  | "scarf"
  | "embers"
  | "moon"
  | "eclipse"
  | "wraith"
  | "nimbus"
  | "lunar"
  | "souleyes";
/** Afsonaviy: hujum ovoziga qo'shiladigan o'z ohangi (Web Audio) */
export type ToneKind =
  "chime" | "sun" | "night" | "steppe" | "flame" | "moon" | "eclipse" | "ghost" | "temple" | "howl" | "soul";

export interface SkinFx {
  particle: ParticleShape;
  trail: TrailKind;
  /** Qo'shimcha zarracha ranglari (noyob va afsonaviy): har portlashga aralashadi */
  bits: readonly string[];
  /** Qo'shimcha zarrachalar shakli (bo'lmasa — particle): Muzlagan Lich — muz bosh suyaklari */
  bitParticle?: ParticleShape;
  impact: ImpactKind | null;
  flair: FlairKind | null;
  tone: ToneKind | null;
}

export type SkinTier = "default" | "common" | "rare" | "legendary";

export const TIER_NAME: Record<Exclude<SkinTier, "default">, string> = {
  get common() {
    return t("tier.common");
  },
  get rare() {
    return t("tier.rare");
  },
  get legendary() {
    return t("tier.legendary");
  },
};

export const TIER_COLOR: Record<Exclude<SkinTier, "default">, string> = {
  common: "#c9c2d4",
  rare: "#7fd8ff",
  legendary: "#ffcc33",
};

/** Narx bo'yicha daraja: 80 — oddiy, 150 — noyob, 250 — afsonaviy */
export function tierOfPrice(price: number): SkinTier {
  return price <= 0 ? "default" : price < 150 ? "common" : price < 250 ? "rare" : "legendary";
}

/** Skinning to'liq "ko'rinishi": rang + effektlar */
export interface SkinLook {
  id: string;
  hero: Hero;
  tier: SkinTier;
  theme: SkinTheme;
  fx: SkinFx;
}

export const PLAIN_FX: SkinFx = {
  particle: "square",
  trail: "square",
  bits: [],
  impact: null,
  flair: null,
  tone: null,
};

/**
 * Default skin: v3.6 dagi qattiq yozilgan ranglar aynan shu slotlarga ko'chirilgan — hech narsa
 * o'zgarmaydi. Har qahramonda slot ma'nosi izohda.
 */
export const DEFAULT_THEME: Record<Hero, SkinTheme> = {
  // qilich yoyi oq, ichki yoy va aylana zarba uchquni — accent
  knight: {
    ...HERO_THEME.knight,
    edge: "#ffffff",
    inner: "#68cde4",
    spark: "#ffffff",
    hot: "#68cde4",
    core: "#287faf",
    rim: "#c5e4ec",
    glint: "#ffffff",
    ink: "#0b0a10",
    shade: "#1d3a4a",
    mist: "#c5e4ec",
  },
  // halqa: to'q chekka (ink), qizil to'lqin (edge), ichki (inner); shar: halo (rim), tana (hot),
  // yadro (core), yaltiroq (glint); qora tutun izi va teleport (shade, mist)
  mage: {
    ...HERO_THEME.mage,
    edge: "#d62832",
    inner: "#ff7850",
    spark: "#ff3b3b",
    hot: "#ff5a3c",
    core: "#a3192a",
    rim: "#ff6e32",
    glint: "#ffb36b",
    ink: "#140a10",
    shade: "#1a1118",
    mist: "#2b1c2e",
  },
  // o'q: pat (accentDark, edge), dasta (core; kuchli o'q — spark), uchi (glint), nur (accent);
  // tuzoq: temir (rim), yog'och (shade), tishlar (mist), kontur (ink), markaz (spark)
  hunter: {
    ...HERO_THEME.hunter,
    edge: "#7bd14f",
    inner: "#a6f08e",
    spark: "#c9a26b",
    hot: "#c9a26b",
    core: "#7a4a24",
    rim: "#9a9ea8",
    glint: "#d9d4e0",
    ink: "#1a1a20",
    shade: "#5a3e24",
    mist: "#e8e8f0",
  },
  // o'q: accent, accentDark, ink, glow; tutun bombasi: inner, rim, edge; tutun uchqunlari: core,
  // spark; porox tutuni (hot), o'q so'nishi (mist)
  gunner: {
    ...HERO_THEME.gunner,
    edge: "#d9d2c6",
    inner: "#78726a",
    spark: "#6e6860",
    hot: "#a8a298",
    core: "#b8b0a4",
    rim: "#a8a096",
    glint: "#ffe2a0",
    ink: "#0b0907",
    shade: "#8a5a2a",
    mist: "#9a948a",
  },
  // muqaddas nur: oq yadro (edge), oltin chekka (accent), porlash (glow), yoriq (ink)
  paladin: {
    ...HERO_THEME.paladin,
    edge: "#ffffff",
    inner: "#f2c14e",
    spark: "#ffffff",
    hot: "#fff2b0",
    core: "#a87a12",
    rim: "#fff2b0",
    glint: "#ffffff",
    ink: "#1e1606",
    shade: "#3a300e",
    mist: "#fff2b0",
  },
  // katana yoyi oq (edge), ichki yoy va gulbarglar — sakura pushti (inner, spark), IAI kesigi: oq
  // yadro (glint) va pushti chekka (accent); gulbarg soyasi (core), tutun (shade, mist)
  samurai: {
    ...HERO_THEME.samurai,
    edge: "#ffffff",
    inner: "#ff8fb8",
    spark: "#ffd6e6",
    hot: "#ffb3cf",
    core: "#b8456e",
    rim: "#ffd6e6",
    glint: "#ffffff",
    ink: "#1a0a14",
    shade: "#3a1a28",
    mist: "#ffe3ee",
  },
  // qilich yoyi po'lat-oq (edge), ichki yoy va uchqun — qizil marjon (inner, spark, hot), tutun —
  // ko'mir va kul (core, shade, mist), shuriken — po'lat (rim, glint)
  shinobi: {
    ...HERO_THEME.shinobi,
    edge: "#e6e2ea",
    inner: "#ff8a94",
    spark: "#ffb3c0",
    hot: "#ff8a94",
    core: "#5a5468",
    rim: "#b0a8c0",
    glint: "#ffffff",
    ink: "#0c0a10",
    shade: "#2a2634",
    mist: "#b0a8c0",
  },
  // kaft to'lqini va nur — oltin (accent) va oq-oltin yadro (glow, edge), uchqun — och oltin, iz —
  // oltin nur (core, rim), tutun/soya — iliq jigarrang (ink, shade, mist)
  priestess: {
    ...HERO_THEME.priestess,
    edge: "#fffbe8",
    inner: "#ffd77a",
    spark: "#fff2b0",
    hot: "#ffe9a8",
    core: "#f2b640",
    rim: "#ffe9a8",
    glint: "#ffffff",
    ink: "#1a120c",
    shade: "#3a2e14",
    mist: "#fff2d0",
  },
  // panja izi va ruhiy bo'rilar — ko'kish-kumush (accent) va oq-ko'k yadro (glow, edge), uchqun —
  // och ko'k, sakrash halqasi — po'lat (core, rim), yoriq/chang — tungi ko'k va mo'yna oqi (mist)
  wolf: {
    ...HERO_THEME.wolf,
    edge: "#e4f0ff",
    inner: "#7fb0ff",
    spark: "#c8e0ff",
    hot: "#b8d4ff",
    core: "#5a74a8",
    rim: "#d6dae2",
    glint: "#ffffff",
    ink: "#0e1424",
    shade: "#16203a",
    mist: "#d6dae2",
  },
  // hilol va Oy doirasi — kumush/oq-ko'k, soya — to'q tun
  moon: {
    ...HERO_THEME.moon,
    edge: "#eef4ff",
    inner: "#a9c8ff",
    spark: "#d9e8ff",
    hot: "#a9c8ff",
    core: "#34477c",
    rim: "#b8c9ec",
    glint: "#ffffff",
    ink: "#070a16",
    shade: "#141e38",
    mist: "#b8c9ec",
  },
  necro: {
    ...HERO_THEME.necro,
    edge: "#0a4d2e",
    inner: "#1a3a2a",
    spark: "#a0ffc8",
    hot: "#39ff88",
    core: "#0a4d2e",
    rim: "#2a1a3a",
    glint: "#e0e0e0",
    ink: "#0a0810",
    shade: "#1a0f28",
    mist: "#39ff88",
  },
};

const DEFAULT_LOOKS = Object.fromEntries(
  (Object.keys(DEFAULT_THEME) as Hero[]).map((h) => [
    h,
    { id: "default", hero: h, tier: "default", theme: DEFAULT_THEME[h], fx: PLAIN_FX },
  ]),
) as Record<Hero, SkinLook>;

export function defaultLook(hero: Hero): SkinLook {
  return DEFAULT_LOOKS[hero];
}

// ---------------- chizish yordamchilari ----------------

/** Qahramon effekti portlashi: skin shakli va (noyob+) qo'shimcha ranglari bilan. */
export function heroBurst(
  fx: Effects,
  look: SkinLook,
  x: number,
  y: number,
  color: string,
  n: number,
  speed = 60,
  size = 2,
) {
  fx.burst(x, y, color, n, speed, size, look.fx.particle);
  const bits = look.fx.bits;
  if (bits.length)
    fx.burst(
      x,
      y,
      bits[Math.floor(Math.random() * bits.length)]!,
      Math.ceil(n / 3),
      speed * 0.8,
      look.fx.bitParticle ? 2 : 1,
      look.fx.bitParticle ?? look.fx.particle,
    );
}

/** Harakat izi (dash/sakrash/sirpanish/hamla, snaryad izi): skin izi turi bilan. */
export function heroTrail(fx: Effects, look: SkinLook, x: number, y: number, color: string) {
  fx.trail(x, y, color, look.fx.trail, look.fx.bits[0]);
}

/** Afsonaviy skin: zarba tekkanda kichik shakl (oddiy/noyobda — hech narsa). */
export function heroImpact(fx: Effects, look: SkinLook, x: number, y: number) {
  if (look.fx.impact) fx.impact(x, y, look.fx.impact, look.theme.glow, look.theme.accent);
}

/** Qahramon kadridagi bosh balandligi (sprite markazidan, px) — ko'z va halo uchun */
const HEAD_Y: Record<Hero, number> = {
  knight: -8,
  mage: -9,
  hunter: -8,
  gunner: -9,
  paladin: -9,
  samurai: -7,
  shinobi: -7,
  priestess: -9,
  wolf: -8,
  moon: -9,
  necro: -8,
};

/** Flair chizishi uchun kerakli o'yinchi maydonlari (Player va onlayn RealmPlayer.p) */
export interface FlairBody {
  x: number;
  y: number;
  fx: number;
  dead: boolean;
  dashing: boolean;
  hidden?: boolean;
  attackTimer: number;
  spinning: boolean;
  anim: { state: string };
}

/**
 * Afsonaviy skin animatsiya qo'shimchasi: turganda 2 kadrlik o'ziga xos harakat (ko'z porlashi,
 * halo, aura, sharf hilpirashi, cho'g'lar) va hujumda qo'shimcha "flourish" kadri (qurol uchida
 * kichik yulduz). Sprite piksellari o'zgarmaydi — ustidan kod bilan chiziladi.
 */
export function renderFlair(
  c: CanvasRenderingContext2D,
  look: SkinLook,
  p: FlairBody,
  time: number,
  reduced = false,
) {
  const kind = look.fx.flair;
  if (!kind || p.dead || p.hidden || (p.dashing && look.hero === "mage")) return;
  const t = look.theme;
  const x = Math.round(p.x),
    y = Math.round(p.y);
  const hy = y + HEAD_Y[look.hero];
  const dir = p.fx < 0 ? -1 : 1;
  // 2 kadr: 0.35s da almashadi
  const f = Math.floor(time * 2.8) % 2;
  const idle = p.anim.state === "idle";
  if (kind === "frost") {
    // muz aura: oyoq ostida aylanuvchi muz zarralari, ko'zda sovuq yaltirash
    for (let i = 0; i < 4; i++) {
      const a = time * 1.6 + (i * Math.PI) / 2;
      px(c, i % 2 ? t.glow : t.accent, x + Math.cos(a) * 9, y + 11 + Math.sin(a) * 3, 1, 1);
    }
    if (idle && f) px(c, t.glow, x + dir * 2, hy, 2, 1);
  } else if (kind === "halo") {
    // quyosh haloti: bosh uzra 2 kadrda yonib-o'chadigan oltin halqa
    const w = f ? 9 : 7;
    px(c, withAlpha(t.glow, 0.85), x - Math.floor(w / 2), hy - 7, w, 1);
    px(c, withAlpha(t.accent, 0.7), x - Math.floor(w / 2) - 1, hy - 6, 1, 1);
    px(c, withAlpha(t.accent, 0.7), x + Math.ceil(w / 2), hy - 6, 1, 1);
  } else if (kind === "eclipse") {
    // tutilgan oy: bosh uzra qora disk va sekin aylanuvchi ingichka binafsha toj nuri
    const cx = x,
      cy = hy - 9;
    px(c, "#05030a", cx - 2, cy - 1, 5, 3);
    px(c, "#05030a", cx - 1, cy - 2, 3, 5);
    for (let i = 0; i < 10; i++) {
      const a = time * 0.9 + (i / 10) * Math.PI * 2;
      const bright = i === 0 || i === 5;
      px(
        c,
        withAlpha(bright ? t.glint : t.glow, bright ? 0.95 : 0.5),
        Math.round(cx + Math.cos(a) * 3.6),
        Math.round(cy + Math.sin(a) * 3.6),
        1,
        1,
      );
    }
    // turganda ko'zlar binafsha porlaydi (2 kadr)
    if (idle) {
      px(c, t.glint, x + dir * 1 - (dir < 0 ? 1 : 0), hy + 1, 1, 1);
      px(c, t.glint, x + dir * 4 - (dir < 0 ? 1 : 0), hy + 1, 1, 1);
      if (f && !reduced) {
        px(c, withAlpha(t.accent, 0.5), x + dir * 1 - 1, hy, 3, 3);
        px(c, withAlpha(t.accent, 0.5), x + dir * 4 - 1, hy, 3, 3);
      }
    }
    // atrofida suzib yuruvchi qorong'i runalar
    if (!reduced)
      for (let i = 0; i < 3; i++) {
        const a = -time * 0.7 + (i / 3) * Math.PI * 2;
        const rx = Math.round(x + Math.cos(a) * 12),
          ry = Math.round(y + 2 + Math.sin(a) * 5);
        const col = withAlpha(i % 2 ? t.accent : t.hot, 0.75);
        px(c, col, rx, ry - 1, 1, 3);
        if (i === 0) px(c, col, rx - 1, ry - 1, 3, 1);
        else if (i === 1) px(c, col, rx - 1, ry + 1, 3, 1);
        else {
          px(c, col, rx - 1, ry, 1, 1);
          px(c, col, rx + 1, ry, 1, 1);
        }
      }
  } else if (kind === "eyes") {
    // tungi ovchi: kapyushon ichida ko'zlar porlaydi (har 2.4s da qisqa chaqnash)
    const blink = time % 2.4 < 0.5;
    if (blink || !idle) {
      px(c, t.glow, x + dir * 1, hy + 1, 1, 1);
      px(c, t.glow, x + dir * 4, hy + 1, 1, 1);
      if (f && !reduced) px(c, withAlpha(t.accent, 0.5), x + dir * 1 - 1, hy, 5, 3);
    }
  } else if (kind === "scarf") {
    // dasht shamoli: bo'yinbog' uchi orqada hilpiraydi (2 kadr)
    const bx = x - dir * 5,
      by = y - 3;
    px(c, t.accent, bx - dir * (f ? 3 : 2), by + (f ? 0 : 1), 3, 1);
    px(c, t.accentDark, bx - dir * (f ? 5 : 4), by + (f ? 1 : 2), 2, 1);
  } else if (kind === "moon") {
    // qizil oy: turganda ko'zlar porlaydi (2 kadr), soch uchida uchqun hilpiraydi
    if (idle) {
      px(c, t.accent, x + dir * 1 - (dir < 0 ? 1 : 0), hy + 1, 1, 1);
      px(c, t.accent, x + dir * 4 - (dir < 0 ? 1 : 0), hy + 1, 1, 1);
      if (f && !reduced) {
        px(c, withAlpha(t.glow, 0.55), x + dir * 1 - 1, hy, 3, 3);
        px(c, withAlpha(t.glow, 0.55), x + dir * 4 - 1, hy, 3, 3);
      }
    }
    const sway = Math.round(Math.sin(time * 3.2) * 1.5);
    px(c, withAlpha(t.glow, 0.8), x - dir * (9 + (f ? 1 : 0)), hy + 6 + sway, 1, 1);
    px(c, withAlpha(t.accent, 0.6), x - dir * (11 + (f ? 0 : 1)), hy + 8 + sway, 1, 1);
  } else if (kind === "wraith") {
    // oq arvoh: oyoq ostidan ko'tariluvchi oqish tutun tolalari, uzun sharf uchi va xira ko'zlar
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.7 + i / 3) % 1;
      px(
        c,
        withAlpha(i % 2 ? t.mist : t.glow, 0.7 * (1 - k)),
        x - 5 + i * 5,
        y + 10 - k * 18,
        1,
        2,
      );
    }
    const sway = Math.round(Math.sin(time * 4) * 1.5);
    px(c, withAlpha(t.accent, 0.8), x - dir * (8 + (f ? 1 : 0)), y - 3 + sway, 3, 1);
    px(c, withAlpha(t.glow, 0.6), x - dir * (11 + (f ? 1 : 0)), y - 2 + sway, 2, 1);
    if (idle && f && !reduced) {
      px(c, withAlpha(t.glint, 0.9), x + dir * 1, hy + 1, 1, 1);
      px(c, withAlpha(t.glint, 0.9), x + dir * 4, hy + 1, 1, 1);
    }
  } else if (kind === "lunar") {
    // oy bo'risi: bosh tepasida kichik oy o'rog'i va quloq uchlarida kumush yaltirash
    const mx = x - dir * 6;
    px(c, withAlpha(t.accent, f ? 0.9 : 0.6), mx, hy - 9, 2, 1);
    px(c, withAlpha(t.accent, f ? 0.9 : 0.6), mx - 1, hy - 8, 1, 2);
    px(c, withAlpha(t.accent, f ? 0.9 : 0.6), mx, hy - 6, 2, 1);
    if (!reduced) {
      px(c, withAlpha(t.glint, 0.8), x - dir * 2, hy - 5, 1, 1);
      px(c, withAlpha(t.glint, 0.8), x + dir * 3, hy - 5, 1, 1);
    }
  } else if (kind === "nimbus") {
    // oy rohibasi: bosh atrofida aylanuvchi uchta kumush nur zarrasi va tepada sokin yorug'lik
    for (let i = 0; i < 3; i++) {
      const a = time * 1.6 + (i * Math.PI * 2) / 3;
      const front = Math.sin(a) > 0;
      px(
        c,
        withAlpha(front ? t.glint : t.mist, front ? 0.9 : 0.5),
        x + Math.cos(a) * 8,
        hy - 3 + Math.sin(a) * 2.5,
        1,
        1,
      );
    }
    if (!reduced) px(c, withAlpha(t.glow, f ? 0.7 : 0.4), x - 1, hy - 8, 3, 1);
  } else if (kind === "embers") {
    // olov aura: yelkadan ko'tariluvchi cho'g'lar
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.9 + i / 3) % 1;
      px(
        c,
        withAlpha(i % 2 ? t.glow : t.accent, 1 - k),
        x - 7 + i * 7 + Math.sin(time * 3 + i) * 1.5,
        y - 2 - k * 16,
        1,
        1,
      );
    }
  }
  // hujum flourishi: qurol uchida 4 nurli yulduz (hujumning birinchi yarmida)
  if (p.attackTimer > 0.12 || (p.spinning && f)) {
    const sx = x + dir * 13,
      sy = y - 4;
    px(c, t.glow, sx - 2, sy, 5, 1);
    px(c, t.glow, sx, sy - 2, 1, 5);
    px(c, t.edge, sx, sy, 1, 1);
  }
}

// ---------------- ovoz ----------------

/** Ohang: [chastota, davomiylik, to'lqin, kechikish] — hujum ovoziga qo'shiladi */
export const TONES: Record<ToneKind, readonly [number, number, OscillatorType, number][]> = {
  // muz qo'ng'iroqchasi
  chime: [
    [2093, 0.12, "triangle", 0],
    [2637, 0.16, "triangle", 0.05],
  ],
  // quyosh: ko'tariluvchi yorug' akkord
  sun: [
    [880, 0.1, "triangle", 0],
    [1109, 0.1, "triangle", 0.04],
    [1319, 0.14, "triangle", 0.08],
  ],
  // tun: past mayin nota va uzoq "ping"
  night: [
    [196, 0.16, "sine", 0],
    [1568, 0.12, "sine", 0.06],
  ],
  // arvoh: pasayuvchi sovuq hushtak
  ghost: [
    [1318, 0.14, "sine", 0],
    [988, 0.18, "sine", 0.07],
  ],
  soul: [
    [440, 0.18, "sine", 0],
    [880, 0.22, "sine", 0.08],
  ],
  // uzoq uvlash: ko'tariluvchi ikki nota
  howl: [
    [440, 0.22, "sine", 0],
    [660, 0.2, "sine", 0.08],
  ],
  // ibodatxona qo'ng'irog'i: past va yuqori sokin nota
  temple: [
    [392, 0.3, "sine", 0],
    [1175, 0.22, "sine", 0.04],
  ],
  // dasht: do'mbira chertishi kabi ikki nota
  steppe: [
    [392, 0.08, "square", 0],
    [587, 0.1, "triangle", 0.05],
  ],
  // olov: ko'tariluvchi "vuush" va jarang
  flame: [
    [330, 0.14, "sawtooth", 0],
    [1760, 0.1, "triangle", 0.04],
  ],
  // tutilgan oy: past qorong'i tritonus va uzoq, sovuq "ting"
  eclipse: [
    [110, 0.2, "sawtooth", 0],
    [155.6, 0.18, "triangle", 0.03],
    [1244.5, 0.2, "sine", 0.08],
  ],
  // qizil oy: past "koto" chertishi va uzoq, sovuq jarang (pentatonika)
  moon: [
    [293.7, 0.16, "triangle", 0],
    [440, 0.12, "triangle", 0.05],
    [1174.7, 0.22, "sine", 0.1],
  ],
};

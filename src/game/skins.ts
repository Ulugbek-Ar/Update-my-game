/**
 * SKINLAR — qahramonning boshqa palitrasi (yangi piksel rasm chizilmaydi). Har skin 5 rang: sprites.ts
 * dagi PALETTES bilan bir xil tartibda (1 — kontur, doim to'q; 2..5 — o'sha qahramonning qismlari).
 *
 * QOIDA: har qahramonda "default" (hozirgi palitra, bepul, doim ochiq) + 3 ta skin. Kelajakda har
 * yangi qahramon 3 ta skin bilan qo'shiladi (skins.test.ts tekshiradi). Dushmanlar o'zgarmaydi.
 *
 * Sotib olingan va tanlangan skinlar SKINS_KEY da (pixel-rpg- kaliti — ko'chirish kodi va bulutli
 * saqlanishga o'zi kiradi). Onlayn olamda skin id'si yuboriladi; server faqat mavjud id'ni oladi.
 */
import { tk } from "@/i18n";
import { HEROES as HERO_IDS, type Hero } from "./hero";
import { PALETTES } from "./sprites";
import {
  DEFAULT_THEME,
  PLAIN_FX,
  tierOfPrice,
  type SkinFx,
  type SkinLook,
  type SkinTheme,
  type SkinTier,
} from "./skinFx";

export const SKINS_KEY = "pixel-rpg-skins";
export const DEFAULT_SKIN = "default";
/** Narxlar: 1-, 2-, 3-skin */
export const SKIN_PRICES = [80, 150, 250] as const;

export interface Skin {
  /** "default" yoki "<qahramon>-<nom>" (masalan "knight-gold") */
  id: string;
  hero: Hero;
  name: string;
  price: number;
  colors: readonly string[];
  /** Daraja: narxdan (80 — oddiy, 150 — noyob, 250 — afsonaviy) */
  tier: SkinTier;
  /** Qobiliyat, HUD va tugmalar ranglari (skinFx.ts: SkinTheme) */
  theme: SkinTheme;
  /** Zarracha, iz, zarba, ovoz va animatsiya qo'shimchasi */
  fx: SkinFx;
  /**
   * Mukofot skini (sotilmaydi, kuch bermaydi): faqat server beradi. "referral" — 5 ta do'st
   * chaqirilganda (docs/referrals.md).
   */
  reward?: "referral";
}

type Def = [id: string, name: string, colors: readonly string[]];

/** Ranglar tartibi: accent, accentDark, glow, uiText, empty, edge, inner, spark, hot, core, rim, glint, ink, shade, mist */
type ThemeRow = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

function theme(r: ThemeRow): SkinTheme {
  const [
    accent,
    accentDark,
    glow,
    uiText,
    empty,
    edge,
    inner,
    spark,
    hot,
    core,
    rim,
    glint,
    ink,
    shade,
    mist,
  ] = r;
  const n = parseInt(accent.slice(1), 16);
  return {
    accent,
    accentDark,
    glow,
    trail: `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},0.8)`,
    uiText,
    empty,
    edge,
    inner,
    spark,
    hot,
    core,
    rim,
    glint,
    ink,
    shade,
    mist,
  };
}

/**
 * Skin qobiliyat ranglari (har skin nomiga mos). Xavf ranglaridan (danger.ts) uzoq: qizil/olovli
 * skinlar ham to'q qizil-qora va oltin-sariq ohangda — boss ogohlantirish doirasiga o'xshamaydi.
 */
// prettier-ignore
const THEMES: Record<string, ThemeRow> = {
  // Qora Ritsar: qora po'lat, binafsha-kumush nur
  "knight-black": ["#a99cf0", "#4e4470", "#ddd8ff", "#b9b0f5", "#24203a", "#e4e0ff", "#a99cf0", "#e4e0ff", "#a99cf0", "#4e4470", "#ddd8ff", "#ffffff", "#08070f", "#24203a", "#8c86a8"],
  // Oltin Ritsar: oltin chang va yulduzchalar
  "knight-gold": ["#f2c14e", "#b8860b", "#fff2b0", "#f2c14e", "#3a2c08", "#fff6d0", "#f2c14e", "#fff2b0", "#f2c14e", "#8a6410", "#fff2b0", "#ffffff", "#140c02", "#3a2c08", "#e8d8a0"],
  // Muz Ritsar: muz kristallari, qor izi
  "knight-ice": ["#9fe6ff", "#2f7f8f", "#eafaff", "#9fe6ff", "#16303a", "#ffffff", "#9fe6ff", "#dff6ff", "#c6ecff", "#2f7f8f", "#c6ecff", "#ffffff", "#0a1420", "#16303a", "#f4fbff"],
  // Qor Sehrgar: muzli halqa va qor shari
  // Muzlagan Lich: sovuq ko'k-oq zarba, to'q ko'k-qora tutun
  "mage-frost": ["#8fd8ff", "#2f7f9a", "#e6f6ff", "#8fd8ff", "#1c2a3a", "#c6ecff", "#e6f6ff", "#bfefff", "#8fd8ff", "#2f7f9a", "#c6ecff", "#ffffff", "#03050c", "#0e1a30", "#3a5a7a"],
  // Zahar Sehrgar: yashil zahar tomchilari va tutun
  "mage-venom": ["#7fd04a", "#3f7a1f", "#d0f0a0", "#9fe060", "#1f3a14", "#9fe060", "#c9f07a", "#b8f070", "#6fbf3a", "#2a5a14", "#8fd050", "#e8ffc0", "#050805", "#1f2a1a", "#34402a"],
  // Quyosh Sehrgar: oltin-sariq quyosh nuri
  // Tutilgan oy: qora-binafsha olov, qora yadro, binafsha toj nuri
  "mage-sun": ["#9a5cff", "#3a1a6a", "#d8b8ff", "#e0d0ff", "#120a1e", "#b07aff", "#e6d0ff", "#c8a0ff", "#7a3ad0", "#1a0a2a", "#9a5cff", "#f0e4ff", "#030205", "#0c0614", "#3a2a5a"],
  // Qish Ovchisi: oq qayin o'qi, ayozli nur
  "hunter-winter": ["#c9e8ff", "#5a7a96", "#f0f8ff", "#c9e8ff", "#24303c", "#e0f0ff", "#c9e8ff", "#dfe8f0", "#c9d4de", "#b8c4d0", "#c9d4de", "#ffffff", "#0a0d12", "#5a6372", "#f4fbff"],
  // Cho'l Ovchisi: qum va issiq shamol
  "hunter-desert": ["#e8c47a", "#9a6a30", "#fff0c8", "#e8c47a", "#3a2c14", "#f0d090", "#e8c47a", "#d9b070", "#c9a26b", "#7a5a2a", "#b89a6a", "#fff4dc", "#120c06", "#5a3a1a", "#f0e0c0"],
  // Tungi Ovchi: tun binafshasi va oy kumushi
  "hunter-night": ["#b49cff", "#5a3fa0", "#e8e0ff", "#c4b0ff", "#221a3a", "#d0c4ff", "#b49cff", "#c8b8ff", "#8a70e0", "#3a2f5a", "#9a90c0", "#ffffff", "#05040a", "#1d1a2e", "#c9c0e8"],
  // Oq Mergan: oq tutun va kumush o'q
  "gunner-white": ["#e8eef6", "#7a8aa0", "#ffffff", "#e8eef6", "#2a2e36", "#f4f0e8", "#a0a8b4", "#c8ccd4", "#e0e0e8", "#f0f0f4", "#d0d4dc", "#ffffff", "#0b0907", "#6a7080", "#b0b4bc"],
  // Qizil Mergan: to'q qizil-qora tutun va oltin cho'g'
  "gunner-red": ["#f4c24e", "#6a0e14", "#ffe08a", "#f4c24e", "#2e1414", "#ffd890", "#3a0a0e", "#7a1418", "#4a1a1a", "#2a0a0c", "#5a1a1e", "#ffe08a", "#0b0505", "#6a0e14", "#3a2a2a"],
  // Dasht Mergani: o't, bug'doy va shamol
  "gunner-steppe": ["#9ad05a", "#3a7a3a", "#f0e0a0", "#c8e080", "#2a3018", "#e0c070", "#b08a50", "#f0d890", "#c8b078", "#b08a50", "#d8c898", "#fff4c8", "#0b0907", "#5a4a30", "#a89870"],
  // Kumush Paladin: oq-kumush nur
  "paladin-silver": ["#c8d4e6", "#6a7486", "#f4f8ff", "#d8e2f0", "#2a303a", "#ffffff", "#c8d4e6", "#e8eef6", "#f4f8ff", "#6a7486", "#f4f8ff", "#ffffff", "#0a0c10", "#2a303a", "#f4f8ff"],
  // Qora Paladin: binafsha soya, tutun va cho'g'
  "paladin-shadow": ["#b07aff", "#5a2a8a", "#e6d0ff", "#c8a0ff", "#2a1a3a", "#f0e4ff", "#b07aff", "#d0a8ff", "#e6d0ff", "#5a2a8a", "#e6d0ff", "#ffffff", "#050307", "#2a1a30", "#8a6aa8"],
  // Tungi gul: binafsha tun — barcha effektlar binafsha
  "samurai-night": ["#b98cff", "#5a3a8c", "#e6d6ff", "#d9c2ff", "#241a3a", "#f0e6ff", "#b98cff", "#e0ccff", "#c9a8ff", "#5a3a8c", "#e0ccff", "#ffffff", "#0c0714", "#241a3a", "#d9c8f0"],
  // Qor lotos: oq-havorang muz, qor zarrachalari
  "samurai-lotus": ["#9fe0ff", "#2f7f8f", "#eafaff", "#bfeaff", "#16303a", "#ffffff", "#9fe0ff", "#dff6ff", "#c6ecff", "#2f7f8f", "#c6ecff", "#ffffff", "#0a1420", "#16303a", "#f4fbff"],
  // Qizil oy: och qizil-pushti oy nuri va to'q qirmizi soya (boss ogohlantirish qizilidan uzoq)
  "samurai-moon": ["#ff5c93", "#8a0a24", "#ffe0e8", "#ff9db8", "#2a0a12", "#ffffff", "#ff5c93", "#ffd0dc", "#ff9db8", "#5a0818", "#ffd0dc", "#ffffff", "#0d0406", "#2a0a12", "#ffd0dc"],
  // Kul Ninja: kul-kumush tutun va muz-ko'k sharf
  "shinobi-ash": ["#7fb8ff", "#1e3a6a", "#e4e8f0", "#b8d4ff", "#1a2230", "#f0f2f6", "#7fb8ff", "#c8d8f0", "#a8c0e0", "#5a6070", "#b8c0cc", "#ffffff", "#08090c", "#3a3e48", "#c8ccd4"],
  // Bambuk soyasi: yashil barglar va bambuk izi
  "shinobi-bamboo": ["#9ad05a", "#3a6a2a", "#e8f4d0", "#c8e890", "#1a2a14", "#e8f4d0", "#9ad05a", "#c8e890", "#b0d878", "#3a4a30", "#a8c088", "#ffffff", "#060a06", "#1a2a1a", "#c8d8b8"],
  // Oq arvoh: oq tutun, moviy sharf va oy kumushi
  "shinobi-ghost": ["#5ad0ff", "#1e6a8a", "#f4f8ff", "#bfeaff", "#14283a", "#ffffff", "#5ad0ff", "#d8f2ff", "#a8e0ff", "#7a8aa8", "#d8e2f0", "#ffffff", "#0a0c12", "#3a4458", "#e8eef8"],
  // Rohiba: Tong lotosi — pushti-oltin tong nuri; Jade rohiba — yashil nefrit nur; Oy rohibasi —
  // kumush-moviy oy nuri va oq tutun
  "priestess-dawn": ["#ffc89a", "#a8782a", "#fff0e0", "#ffd8c0", "#3a2818", "#fff6ec", "#ffc89a", "#ffe0cc", "#ffd8b0", "#a8782a", "#ffe0cc", "#ffffff", "#1a0c08", "#3a2018", "#ffe8d8"],
  "priestess-jade": ["#7ee0b0", "#2a7a5a", "#e8fff4", "#b8f0d8", "#12302a", "#f0fff8", "#7ee0b0", "#c8f8e4", "#a8ecd0", "#2a7a5a", "#c8f8e4", "#ffffff", "#06140e", "#12302a", "#d8fff0"],
  "priestess-moon": ["#a8c8ff", "#5a5a8a", "#f4f8ff", "#d0e0ff", "#141e38", "#ffffff", "#a8c8ff", "#e0ecff", "#c0d8ff", "#5a5a8a", "#e0ecff", "#ffffff", "#080c18", "#141e38", "#e8f0ff"],
  // Varvar: Kul bo'ri — kulrang-kumush; Qor bo'risi — muzli ko'k-oq; Oy bo'risi — oy oltini va tungi ko'k
  "wolf-ash": ["#c0c0c8", "#5a5a62", "#f0f0f4", "#d8d8e0", "#1a1a20", "#ffffff", "#c0c0c8", "#e0e0e8", "#d0d0d8", "#6a6a72", "#d8d8e0", "#ffffff", "#0c0c10", "#2a2a30", "#e0e0e8"],
  "wolf-frost": ["#9ad0f0", "#2f7f8f", "#f4faff", "#c8e8ff", "#14283a", "#ffffff", "#9ad0f0", "#d8f0ff", "#b8e0ff", "#2f7f8f", "#d8f0ff", "#ffffff", "#0a1420", "#14283a", "#e8f6ff"],
  "wolf-moon": ["#f4e8a0", "#8a7a3a", "#fffbe8", "#fff2c0", "#2a2410", "#ffffff", "#f4e8a0", "#fff6d0", "#ffeeb0", "#2a3a6a", "#c8d4f0", "#ffffff", "#0a0e1a", "#1a2440", "#e8eef8"],
  // Oy kohini: tun-binafsha, tutilgan oy va yulduzli kumush
  "moon-dusk": ["#b49cff", "#4a347a", "#eee4ff", "#d0b8ff", "#211638", "#f4efff", "#b49cff", "#e0d0ff", "#bfa0ff", "#4a347a", "#e0d0ff", "#ffffff", "#080512", "#211638", "#d8c8f0"],
  "moon-eclipse": ["#9a5cff", "#2a154a", "#e8d0ff", "#d0a8ff", "#180a28", "#c090ff", "#9a5cff", "#e0c0ff", "#b080ff", "#2a154a", "#e0c0ff", "#ffffff", "#050208", "#180a28", "#503070"],
  "moon-starlight": ["#d0e8ff", "#4a708a", "#ffffff", "#e8f4ff", "#14283a", "#ffffff", "#d0e8ff", "#e8f4ff", "#c0e0ff", "#4a708a", "#e8f4ff", "#ffffff", "#081018", "#14283a", "#e8f4ff"],
  // Olov Paladin: oltin-sariq alanga, oq yadro (xavf zonasining qizilidan uzoq)
  "paladin-flame": ["#ffc24a", "#b8620a", "#fff0b0", "#ffc24a", "#3a1e08", "#fffbe8", "#ffd870", "#ffe08a", "#fff0b0", "#b8620a", "#fff0b0", "#ffffff", "#170602", "#4a1a06", "#ffd870"],

  // Nekromant: qorong'i binafsha va zaharli yashil
  "necro-plague": ["#7fd04a", "#2a5a14", "#d0f0a0", "#9fe060", "#1f3a14", "#9fe060", "#c9f07a", "#b8f070", "#6fbf3a", "#2a5a14", "#8fd050", "#e8ffc0", "#050805", "#1f2a1a", "#34402a"],
  "necro-soul": ["#a99cf0", "#4e4470", "#ddd8ff", "#b9b0f5", "#24203a", "#e4e0ff", "#a99cf0", "#e4e0ff", "#a99cf0", "#4e4470", "#ddd8ff", "#ffffff", "#08070f", "#24203a", "#8c86a8"],
  "necro-lich": ["#39ff88", "#0a4d2e", "#a0ffc8", "#7dffb0", "#0d1f18", "#a0ffc8", "#39ff88", "#c8ffd8", "#39ff88", "#0a4d2e", "#a0ffc8", "#ffffff", "#050a08", "#0d1f18", "#7dffb0"],
};

const DEFS: Record<Hero, readonly Def[]> = {
  // Ritsar: kontur, zirh soyasi, zirh, yaltiroq, oqish chaqnash
  knight: [
    ["black", "QORA RITSAR", ["#050508", "#17171f", "#2e2e3a", "#5a5a6c", "#c4c4d4"]],
    ["gold", "OLTIN RITSAR", ["#140c02", "#6b4a0e", "#b8860b", "#f2c14e", "#fff2b0"]],
    ["ice", "MUZ RITSAR", ["#0a1420", "#3f6f99", "#7fb8e0", "#c6ecff", "#f4fbff"]],
  ],
  // Sehrgar: kontur, to'n, bezak (astar, kamar, kristall), soqol, teri
  mage: [
    // v4.0: yovuz sehrgarga moslandi (id o'zgarmagan — sotib olganlarda saqlanadi)
    ["frost", "MUZLAGAN LICH", ["#03050c", "#0e1a30", "#6ac8f0", "#c8d8e4", "#aab6c2"]],
    ["venom", "ZAHAR SEHRGAR", ["#050805", "#1f2a1a", "#6fbf3a", "#c9d4c0", "#e8c39e"]],
    ["sun", "TUTILGAN OY SEHRGARI", ["#020104", "#100a1a", "#7a3ad0", "#b8a8d8", "#b4acc4"]],
  ],
  // Ovchi: kontur, kapyushon ichi, plash, charm, teri
  hunter: [
    ["winter", "QISH OVCHISI", ["#0a0d12", "#5a6372", "#c9d4de", "#6b4a2a", "#e8c39e"]],
    ["desert", "CHO'L OVCHISI", ["#120c06", "#7a5a2a", "#c9a26b", "#5a3a1a", "#d9a07a"]],
    ["night", "TUNGI OVCHI", ["#05040a", "#1d1a2e", "#3a2f5a", "#4a2c18", "#c9b0a0"]],
  ],
  // Mergan: kontur, shlyapa va kamzul, plash, bo'yinbog', mis va yuz
  gunner: [
    ["white", "OQ MERGAN", ["#0b0907", "#d9d2c6", "#8a847a", "#2b6fb8", "#dba45a"]],
    ["red", "QIZIL MERGAN", ["#0b0505", "#4a1010", "#8a2a1a", "#ffcc33", "#dba45a"]],
    ["steppe", "DASHT MERGANI", ["#0b0907", "#5a4a30", "#b08a50", "#3a7a3a", "#e0b070"]],
  ],
  // Paladin: kontur, bronza soya, plastinka zirh, tig', ustki kiyim va nur
  paladin: [
    ["silver", "KUMUSH PALADIN", ["#0a0c10", "#4a5262", "#aab4c4", "#e8eef6", "#fbf8ec"]],
    ["shadow", "QORA PALADIN", ["#050307", "#2a1a30", "#4a3a5a", "#aab4c4", "#b02a2a"]],
    ["flame", "OLOV PALADIN", ["#170602", "#7a1a0a", "#d8452a", "#ffb02e", "#fff0b0"]],
  ],
  // Samuray: kontur va hakama, soch va qin, kimono va ko'zlar, obi, teri va tig'
  samurai: [
    ["night", "TUNGI GUL", ["#0c0714", "#1c1430", "#6b3fa8", "#d48aff", "#f0e4f4"]],
    ["lotus", "QOR LOTOS", ["#0a1420", "#27405e", "#bfe6ff", "#5aa9e6", "#ffffff"]],
    ["moon", "QIZIL OY", ["#0d0406", "#f4eef2", "#c41832", "#3a0c16", "#f6e2dc"]],
  ],
  // Ninja: kontur va kamar, kiyim, burmalar va bog'ichlar, sharf va ko'zlar, po'lat
  shinobi: [
    ["ash", "KUL NINJA", ["#08090c", "#4a4c56", "#8a8e9a", "#3f8fe0", "#e8ecf2"]],
    ["bamboo", "BAMBUK SOYASI", ["#060a06", "#1a2a1a", "#3e5a3a", "#9ad05a", "#dfe8d8"]],
    ["ghost", "OQ ARVOH", ["#0a0c12", "#e4e8f0", "#8a94aa", "#3ab8f0", "#ffffff"]],
  ],
  // Rohiba: kontur va soch, libos, burmalar, oltin (halo, kamar, bilaguzuk), teri
  priestess: [
    ["dawn", "TONG LOTOSI", ["#1a0e0c", "#fff0ea", "#d8a090", "#ff9a6a", "#eab896"]],
    ["jade", "NEFRIT ROHIBA", ["#08140e", "#e8f6ee", "#7aa890", "#3ec890", "#e2b48e"]],
    ["moon", "OY ROHIBASI", ["#0a0e1a", "#2a3456", "#5a6a9a", "#c8dcff", "#e8c8b0"]],
  ],
  // Varvar: kontur va soch, zirh (va ko'zlar), mo'yna, oltin taqinchoq, teri
  wolf: [
    ["ash", "KUL BO'RI", ["#0c0c10", "#6a6a72", "#c0c0c8", "#d8a02a", "#d8a07a"]],
    ["frost", "QOR BO'RISI", ["#0a1420", "#4a90c8", "#f4faff", "#c8e8ff", "#e8c8b0"]],
    ["moon", "OY BO'RISI", ["#0a0e1a", "#2a3a6a", "#c8d4f0", "#f4e8a0", "#e8c8b0"]],
  ],
  // Oy kohini: kontur, libos/kapalak, kumush soch/burmalar, oy nuri/gullar, teri
  moon: [
    ["dusk", "TUN KOHINI", ["#080512", "#30204a", "#8c78b8", "#e8d8ff", "#dfb09f"]],
    ["eclipse", "TUTILGAN OY", ["#050208", "#180a28", "#503070", "#b080ff", "#d0a098"]],
    ["starlight", "YULDUZ KOHINI", ["#081018", "#24445a", "#a0c8e0", "#ffffff", "#e8c0b0"]],
  ],

  // Nekromant: kontur, kapalyon/libos, yashil sehr, bosh suyak/bezak, teri
  necro: [
    ["plague", "VABA NEKROMANTI", ["#050805", "#1f2a1a", "#6fbf3a", "#c9d4c0", "#e8c39e"]],
    ["soul", "RUH CHAQIRUVCHI", ["#08070f", "#24203a", "#a99cf0", "#ddd8ff", "#e8c39e"]],
    ["lich", "YASHIL LICH", ["#050a08", "#0d1f18", "#39ff88", "#a0ffc8", "#d0c0b0"]],
  ],
};

/**
 * DARAJALAR: 80 — ODDIY (faqat ranglar: barcha qobiliyat effektlari skin rangida), 150 — NOYOB
 * (+ o'z zarrachalari, izi va zarba uchquni shakli), 250 — AFSONAVIY (+ turgandagi va hujumdagi
 * animatsiya qo'shimchasi, maxsus zarba shakli, o'z ovoz ohangi, menyu/do'konda porlash va onlayn
 * ism yonida belgi). Har skin effekti nomi va xarakteriga mos.
 */
const FX: Record<string, SkinFx> = {
  // NOYOB: oltin chang va yulduzchalar
  "knight-gold": {
    ...PLAIN_FX,
    particle: "star",
    trail: "sparkle",
    bits: ["#fff2b0", "#fff6d0"],
  },
  // AFSONAVIY: muz bo'laklari, qor izi, muz kristali yorilishi, muz qo'ng'iroqchasi
  "knight-ice": {
    particle: "shard",
    trail: "snow",
    bits: ["#ffffff", "#c6ecff"],
    impact: "crystal",
    flair: "frost",
    tone: "chime",
  },
  // NOYOB: zahar tomchilari va yashil tutun
  "mage-venom": {
    ...PLAIN_FX,
    particle: "drop",
    trail: "smoke",
    bits: ["#c9f07a", "#3f7a1f"],
  },
  // AFSONAVIY (Tutilgan oy): qorong'i runalar, soya izi, qora oy yorilishi, tutilgan oy halqasi
  // va porlovchi ko'zlar, qorong'i tritonus
  "mage-sun": {
    particle: "rune",
    trail: "shadow",
    bits: ["#d8b8ff", "#1a0a2a"],
    impact: "eclipse",
    flair: "eclipse",
    tone: "eclipse",
  },
  // ODDIY, lekin istisno (v4.0): Muzlagan Lich — muz bo'laklari va kichik muz bosh suyaklari
  // (afsonaviy narsalar — zarba shakli, animatsiya, ovoz — yo'q)
  "mage-frost": {
    ...PLAIN_FX,
    particle: "shard",
    trail: "snow",
    bits: ["#e6f6ff", "#8fd8ff"],
    bitParticle: "skull",
  },
  // NOYOB: qum zarralari va issiq shamol izi
  "hunter-desert": {
    ...PLAIN_FX,
    particle: "streak",
    trail: "sand",
    bits: ["#f0e0c0", "#c9a26b"],
  },
  // AFSONAVIY: tun yulduzchalari, soya izi, yarim oy o'rog'i, porlovchi ko'zlar
  "hunter-night": {
    particle: "star",
    trail: "shadow",
    bits: ["#e8e0ff", "#9a90c0"],
    impact: "crescent",
    flair: "eyes",
    tone: "night",
  },
  // NOYOB: to'q qizil-qora tutun va oltin cho'g'
  "gunner-red": {
    ...PLAIN_FX,
    particle: "ember",
    trail: "smoke",
    bits: ["#ffd890", "#3a0a0e"],
  },
  // AFSONAVIY: o't va bug'doy barglari, shamol burami, hilpiragan bo'yinbog'
  "gunner-steppe": {
    particle: "leaf",
    trail: "leaf",
    bits: ["#9ad05a", "#f0e0a0"],
    impact: "gust",
    flair: "scarf",
    tone: "steppe",
  },
  // NOYOB: binafsha tutun va cho'g'
  "paladin-shadow": {
    ...PLAIN_FX,
    particle: "ember",
    trail: "shadow",
    bits: ["#e6d0ff", "#2a1a30"],
  },
  // AFSONAVIY: oltin alanga, feniks qanotlari, yelkada cho'g'lar
  "paladin-flame": {
    particle: "ember",
    trail: "ember",
    bits: ["#fff0b0", "#ffd870"],
    impact: "phoenix",
    flair: "embers",
    tone: "flame",
  },
  // NOYOB: qor zarrachalari va muz izi (IAI kesigi — muz chizig'i: Game theme ranglaridan)
  "samurai-lotus": {
    ...PLAIN_FX,
    particle: "shard",
    trail: "snow",
    bits: ["#ffffff", "#c6ecff"],
  },
  // AFSONAVIY: qizil oy — yarim oy kesigi, porlovchi ko'zlar, qinga qaytarish kadri, koto ohangi
  "samurai-moon": {
    particle: "leaf",
    trail: "shadow",
    bits: ["#ffe0e8", "#ff9db8"],
    impact: "moon",
    flair: "moon",
    tone: "moon",
  },
  // NOYOB: bambuk barglari va barg izi
  "shinobi-bamboo": {
    ...PLAIN_FX,
    particle: "leaf",
    trail: "leaf",
    bits: ["#c8e890", "#e8f4d0"],
  },
  // NOYOB: nefrit — yashil barglar va nur izi
  "priestess-jade": {
    ...PLAIN_FX,
    particle: "leaf",
    trail: "sparkle",
    bits: ["#c8f8e4", "#7ee0b0"],
  },
  // NOYOB: qor bo'risi — qor zarralari va qor izi
  "wolf-frost": {
    ...PLAIN_FX,
    particle: "shard",
    trail: "snow",
    bits: ["#d8f0ff", "#9ad0f0"],
  },
  // AFSONAVIY: oy bo'risi — kumush yulduzchalar, soya izi, yarim oy zarbasi, porlovchi ko'zlar va
  // uzoq uvlash ohangi
  "wolf-moon": {
    particle: "star",
    trail: "shadow",
    bits: ["#ffffff", "#f4e8a0"],
    impact: "fang",
    flair: "lunar",
    tone: "howl",
  },
  // AFSONAVIY: oy rohibasi — kumush yulduzchalar, nur izi, yarim oy zarbasi, halo atrofida aylanuvchi
  // oy nurlari, sokin qo'ng'iroq ohangi
  "priestess-moon": {
    particle: "star",
    trail: "sparkle",
    bits: ["#ffffff", "#c8dcff"],
    impact: "lotus",
    flair: "nimbus",
    tone: "temple",
  },
  // AFSONAVIY: yulduz kohini — kumush yulduzlar, nur izi, hilol zarbasi va sokin qo'ng'iroq
  "moon-starlight": {
    particle: "star",
    trail: "sparkle",
    bits: ["#ffffff", "#d0e8ff"],
    impact: "flare",
    flair: "halo",
    tone: "sun",
  },
  // NOYOB: tutilgan oy — binafsha runalar va soya izi
  "moon-eclipse": {
    ...PLAIN_FX,
    particle: "rune",
    trail: "shadow",
    bits: ["#e0c0ff", "#503070"],
  },
  // AFSONAVIY: oq arvoh — oy kumushi yulduzchalari, soya izi, yarim oy kesigi, hilpiragan sharf,
  // tungi ohang
  "shinobi-ghost": {
    particle: "star",
    trail: "shadow",
    bits: ["#ffffff", "#bfeaff"],
    impact: "shuriken",
    flair: "wraith",
    tone: "ghost",
  },

  // NOYOB: ruh chaqiruvchi — binafsha runalar va soya
  "necro-soul": {
    ...PLAIN_FX,
    particle: "rune",
    trail: "shadow",
    bits: ["#ddd8ff", "#24203a"],
  },
  // AFSONAVIY: yashil lich — yashil olov, ruh izi, yashil halqa zarbasi
  "necro-lich": {
    particle: "ember",
    trail: "sparkle",
    bits: ["#a0ffc8", "#39ff88"],
    impact: "soulring",
    flair: "souleyes",
    tone: "soul",
  },
};

/** Har qahramon skinlari: birinchisi — default (bepul) */
export const SKINS: Record<Hero, readonly Skin[]> = Object.fromEntries(
  HERO_IDS.map((h) => [
    h,
    [
      {
        id: DEFAULT_SKIN,
        hero: h,
        get name() {
          return tk(`skin.${h}.default`);
        },
        price: 0,
        colors: PALETTES[h],
        tier: "default",
        theme: DEFAULT_THEME[h],
        fx: PLAIN_FX,
      },
      ...DEFS[h].map(([id, , colors], i) => {
        const price = SKIN_PRICES[i] ?? 250;
        const sid = `${h}-${id}`;
        return {
          id: sid,
          hero: h,
          get name() {
            return tk(`skin.${sid}`);
          },
          price,
          colors,
          tier: tierOfPrice(price),
          theme: theme(THEMES[sid]!),
          // ODDIY — faqat ranglar
          fx: FX[sid] ?? PLAIN_FX,
        };
      }),
    ] satisfies Skin[],
  ]),
) as unknown as Record<Hero, readonly Skin[]>;

/** "Chaqiruvchi" — 5 ta do'st chaqirgan Ritsarga (do'st chaqirish tizimi, v3.7 skin tizimida) */
export const REFERRAL_SKIN = "knight-caller";

/**
 * MUKOFOT SKINLARI: do'konda sotilmaydi (narx yo'q), SKINS ro'yxatiga kirmaydi (har qahramonda
 * default + 3 ta pullik qoidasi o'zgarmaydi), faqat server sovg'a sifatida beradi. Kuch bermaydi —
 * faqat ko'rinish (ranglar va oddiy effektlar).
 */
export const REWARD_SKINS: Partial<Record<Hero, readonly Skin[]>> = {
  knight: [
    {
      id: REFERRAL_SKIN,
      hero: "knight",
      get name() {
        return tk("skin.referral");
      },
      price: 0,
      reward: "referral",
      // kontur, zirh soyasi, zirh, yaltiroq, chaqnash: zumrad-firuza jarchi zirhi
      colors: ["#04100c", "#0f5a48", "#1fa585", "#7fe8c8", "#eafff6"],
      tier: "rare",
      theme: theme([
        "#5fe0b8",
        "#1f7a62",
        "#d8fff0",
        "#7fe8c8",
        "#10302a",
        "#eafff6",
        "#5fe0b8",
        "#d8fff0",
        "#7fe8c8",
        "#1f7a62",
        "#bff5e2",
        "#ffffff",
        "#04100c",
        "#10302a",
        "#a8e8d4",
      ]),
      fx: { ...PLAIN_FX, particle: "star", trail: "sparkle", bits: ["#d8fff0", "#5fe0b8"] },
    },
  ],
};

/** Qahramonning do'kondagi barcha skinlari: default, 3 ta pullik va mukofot skinlari */
export function heroSkins(hero: Hero): readonly Skin[] {
  return ALL_SKINS[hero];
}

const ALL_SKINS = Object.fromEntries(
  HERO_IDS.map((h) => [h, [...SKINS[h], ...(REWARD_SKINS[h] ?? [])]]),
) as unknown as Record<Hero, readonly Skin[]>;

/** Barcha mukofot skinlari id'lari */
export function rewardSkinIds(): string[] {
  return HERO_IDS.flatMap((h) => (REWARD_SKINS[h] ?? []).map((s) => s.id));
}

export function skinById(hero: Hero, id: string | null | undefined): Skin | null {
  return ALL_SKINS[hero]?.find((s) => s.id === id) ?? null;
}

/** Skin nomi id bo'yicha ("knight-gold" -> "OLTIN RITSAR") */
export function skinName(id: string) {
  for (const h of HERO_IDS) for (const s of heroSkins(h)) if (s.id === id) return s.name;
  return id;
}

/**
 * Skin ko'rinishi (rang + effektlar). id berilmasa — tanlangan skin; noma'lum id — default.
 * Onlayn olamda boshqa o'yinchining skin id'si bilan ham chaqiriladi (qo'shimcha trafiksiz).
 */
export function skinLook(hero: Hero, id?: string | null): SkinLook {
  const s = (id === undefined ? selectedSkin(hero) : skinById(hero, id)) ?? SKINS[hero][0]!;
  return s;
}

/** Onlayn: server faqat shu qahramonda mavjud skin id'sini qabul qiladi */
export function isSkinId(hero: Hero, id: unknown): id is string {
  return typeof id === "string" && !!skinById(hero, id);
}

/** Barcha pullik skin id'lari (muallif paneli "Hammasini ochish") */
export function paidSkinIds(): string[] {
  return HERO_IDS.flatMap((h) => SKINS[h].filter((s) => s.price > 0).map((s) => s.id));
}

// ---------------- saqlanish ----------------

export interface SkinSave {
  /** sotib olingan (pullik) skinlar */
  owned: string[];
  /** har qahramon uchun tanlangan skin */
  sel: Partial<Record<Hero, string>>;
}

/** Saqlangan yozuvni tekshiradi: noma'lum id'lar tashlanadi (sof funksiya — server ham ishlatadi) */
export function parseSkins(raw: string | null | undefined): SkinSave {
  const out: SkinSave = { owned: [], sel: {} };
  try {
    const v = JSON.parse(raw ?? "null") as Partial<SkinSave> | null;
    if (!v || typeof v !== "object") return out;
    const paid = new Set([...paidSkinIds(), ...rewardSkinIds()]);
    if (Array.isArray(v.owned))
      out.owned = [...new Set(v.owned.filter((x): x is string => paid.has(x as string)))];
    if (v.sel && typeof v.sel === "object")
      for (const h of HERO_IDS) {
        const id = (v.sel as Record<string, unknown>)[h];
        if (isSkinId(h, id)) out.sel[h] = id;
      }
  } catch {
    /* buzuq yozuv — hammasi default */
  }
  return out;
}

export function loadSkins(): SkinSave {
  try {
    return parseSkins(localStorage.getItem(SKINS_KEY));
  } catch {
    return { owned: [], sel: {} };
  }
}

function saveSkins(s: SkinSave) {
  try {
    localStorage.setItem(SKINS_KEY, JSON.stringify(s));
  } catch {
    /* saqlash imkonsiz */
  }
}

/** Default doim ochiq; pullik va mukofot skini — ro'yxatda bo'lsa */
export function ownsSkin(skin: Skin, save: SkinSave = loadSkins()) {
  return (skin.price <= 0 && !skin.reward) || save.owned.includes(skin.id);
}

/** Tanlangan skin (sotib olinmagan yoki noma'lum bo'lsa — default) */
export function selectedSkin(hero: Hero, save: SkinSave = loadSkins()): Skin {
  const s = skinById(hero, save.sel[hero]);
  return s && ownsSkin(s, save) ? s : SKINS[hero][0]!;
}

/** Chizish uchun palitra: default bo'lsa undefined (asl palitra va kesh) */
export function skinPalette(hero: Hero, id?: string | null) {
  const s = id === undefined ? selectedSkin(hero) : skinById(hero, id);
  return s && s.id !== DEFAULT_SKIN ? { id: s.id, colors: s.colors } : undefined;
}

/** Sotib olish: oltin yetsa — ayiriladi, skin ochiladi va tanlanadi */
export function buySkin(
  hero: Hero,
  id: string,
  gold: { get: () => number; set: (n: number) => void },
) {
  const skin = skinById(hero, id);
  const save = loadSkins();
  // mukofot skini sotilmaydi
  if (!skin || skin.reward || ownsSkin(skin, save)) return false;
  const g = gold.get();
  if (g < skin.price) return false;
  gold.set(g - skin.price);
  save.owned.push(skin.id);
  save.sel[hero] = skin.id;
  saveSkins(save);
  return true;
}

/** Tanlash: faqat ochiq skin */
export function selectSkin(hero: Hero, id: string) {
  const skin = skinById(hero, id);
  const save = loadSkins();
  if (!skin || !ownsSkin(skin, save)) return false;
  save.sel[hero] = skin.id;
  saveSkins(save);
  return true;
}

/** Progress yozuvlariga (bulut, muallif paneli, sovg'a) skin qo'shish — sof funksiya */
export function grantSkinsIn(raw: string | undefined, ids: readonly string[]) {
  const s = parseSkins(raw);
  const paid = new Set([...paidSkinIds(), ...rewardSkinIds()]);
  for (const id of ids) if (paid.has(id) && !s.owned.includes(id)) s.owned.push(id);
  return JSON.stringify(s);
}

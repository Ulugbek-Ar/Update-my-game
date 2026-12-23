import type { AnimState } from "./animation";
import { ONI_GRID, drawSakura } from "./sakuraSprites";
import { SHINOBI_GRID, drawShinobi } from "./shinobiSprites";
import { PRIESTESS_GRID, drawPriestess } from "./priestessSprites";
import { WOLF_GRID, WOLF_TUFT, drawWolf, wolfTuft } from "./wolfSprites";
import { MOON_GRID, drawMoon } from "./moonSprites";
import { NECRO_GRID, drawNecroPixels } from "./necroSprites";
import { currentSettings } from "./settings";

export type SpriteKind =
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
  | "necro"
  | "skeleton"
  | "archer"
  | "shield"
  | "demon"
  | "slime"
  | "bat"
  | "frost"
  | "golem"
  | "iceblob"
  | "icewolf"
  | "queen"
  | "spider"
  | "shroom"
  | "treant"
  | "owl"
  | "king"
  | "imp"
  | "boar"
  | "rat"
  | "sentinel"
  | "wisp"
  | "warden"
  | "elder"
  | "merchant"
  | "oldgunner"
  | "ashhound"
  | "lavaworm"
  | "obsguard"
  | "monk"
  | "ashking"
  | "ashspirit"
  | "ninja"
  | "tengu"
  | "kitsune"
  | "miko"
  | "oni";
type Point = readonly [number, number];
type Pose = {
  bob: number;
  lean: number;
  leftFoot: Point;
  rightFoot: Point;
  hand: Point;
  tip: Point;
  otherHand: Point;
};

// Every entry is a separately rasterized pose, not a shifted copy of a sprite.
const poses: Record<"idle" | "walk" | "attack" | "hurt", readonly Pose[]> = {
  idle: [
    {
      bob: 0,
      lean: 0,
      leftFoot: [12, 27],
      rightFoot: [20, 27],
      hand: [23, 19],
      tip: [27, 28],
      otherHand: [9, 19],
    },
    {
      bob: 1,
      lean: 0,
      leftFoot: [12, 27],
      rightFoot: [20, 27],
      hand: [24, 20],
      tip: [28, 28],
      otherHand: [8, 20],
    },
  ],
  walk: [
    {
      bob: 0,
      lean: 0,
      leftFoot: [10, 28],
      rightFoot: [20, 25],
      hand: [24, 18],
      tip: [28, 26],
      otherHand: [8, 21],
    },
    {
      bob: -1,
      lean: 0,
      leftFoot: [13, 26],
      rightFoot: [19, 26],
      hand: [23, 19],
      tip: [27, 28],
      otherHand: [9, 19],
    },
    {
      bob: 0,
      lean: 0,
      leftFoot: [12, 25],
      rightFoot: [22, 28],
      hand: [22, 21],
      tip: [26, 29],
      otherHand: [8, 17],
    },
    {
      bob: 1,
      lean: 0,
      leftFoot: [13, 27],
      rightFoot: [19, 27],
      hand: [24, 20],
      tip: [28, 27],
      otherHand: [9, 20],
    },
  ],
  attack: [
    {
      bob: -1,
      lean: -1,
      leftFoot: [11, 28],
      rightFoot: [21, 26],
      hand: [23, 11],
      tip: [19, 2],
      otherHand: [8, 18],
    },
    {
      bob: 1,
      lean: 2,
      leftFoot: [11, 26],
      rightFoot: [22, 28],
      hand: [24, 19],
      tip: [30, 25],
      otherHand: [11, 19],
    },
    {
      bob: 0,
      lean: 1,
      leftFoot: [12, 27],
      rightFoot: [20, 27],
      hand: [23, 21],
      tip: [27, 29],
      otherHand: [9, 20],
    },
  ],
  hurt: [
    {
      bob: 1,
      lean: -3,
      leftFoot: [12, 28],
      rightFoot: [22, 27],
      hand: [21, 21],
      tip: [29, 27],
      otherHand: [6, 16],
    },
  ],
};

/**
 * UFQ KESIMI super kadrlari (Ritsar, "attack" holatida — Player.superFrame): bir tizzaga cho'kib
 * qilichni beliga tortish (ikki kadr: tig' titraydi), keng gorizontal kesish, kesishdan keyingi
 * tig' baland, qilichni silkitish va qayta tik turish. Oddiy hujum kadrlari (0..2) o'zgarmaydi.
 */
export const KNIGHT_SUPER_FRAME = {
  kneel: 3,
  kneelGlow: 4,
  slash: 5,
  follow: 6,
  flick: 7,
  rise: 8,
} as const;

const KNIGHT_SUPER_POSES: readonly Pose[] = [
  // tizzada: orqa tizza yerda, qilich belda — tig' orqaga, pastga
  {
    bob: 3,
    lean: -1,
    leftFoot: [8, 28],
    rightFoot: [21, 27],
    hand: [11, 22],
    tip: [1, 25],
    otherHand: [14, 22],
  },
  {
    bob: 3,
    lean: -1,
    leftFoot: [8, 28],
    rightFoot: [21, 27],
    hand: [11, 23],
    tip: [1, 27],
    otherHand: [14, 23],
  },
  // keng kesish: oldinga hamla, qilich gorizontal cho'zilgan
  {
    bob: 2,
    lean: 3,
    leftFoot: [6, 28],
    rightFoot: [25, 27],
    hand: [24, 17],
    tip: [31, 15],
    otherHand: [18, 17],
  },
  // kesishdan keyin: tig' yuqorida, gavda oldinga egilgan
  {
    bob: 1,
    lean: 2,
    leftFoot: [7, 28],
    rightFoot: [24, 27],
    hand: [22, 12],
    tip: [28, 3],
    otherHand: [10, 19],
  },
  // qilichni silkitish: tig' pastga-oldinga keskin
  {
    bob: 1,
    lean: 1,
    leftFoot: [10, 28],
    rightFoot: [22, 27],
    hand: [24, 19],
    tip: [31, 25],
    otherHand: [9, 19],
  },
  // qayta tik turish
  {
    bob: 0,
    lean: 0,
    leftFoot: [12, 27],
    rightFoot: [20, 27],
    hand: [23, 19],
    tip: [27, 29],
    otherHand: [9, 19],
  },
];

// Five colors each, including the ink outline. White is only a damage effect.
export const PALETTES: Record<SpriteKind, readonly string[]> = {
  knight: ["#080e19", "#183b62", "#287faf", "#68cde4", "#c5e4ec"],
  // Sehrgar: siyoh, qora to'n, to'q qizil (astar, kamar, tasma, kristall), kumushrang soqol, teri
  mage: ["#050307", "#2b1c2e", "#a3192a", "#d9d4e0", "#e8c39e"],
  // Ovchi: siyoh, to'q yashil (shim, kapyushon ichi), yashil plash, jigarrang charm (kamon, o'qdon, etik), teri
  hunter: ["#0a0f08", "#1f4a24", "#4f8a3a", "#7a4a24", "#e8c39e"],
  // Mergan: siyoh, porox-qora (shlyapa, shim, kamzul), jigarrang plash va etik, qizil bo'yinbog',
  // mis-jez (to'pponcha, to'qa, shpora) — oftobda qoraygan yuz va qo'llar ham shu rangda
  gunner: ["#0b0907", "#2b2723", "#7a4b2a", "#b8322a", "#dba45a"],
  // Paladin: siyoh, to'q oltin-bronza (soya, kamar, qo'lqop, dasta), oltin plastinka zirh, dubulg'a,
  // quyosh belgisi va qilich dastasi, kumush tig', oq ustki kiyim (tabard) va zirhdagi muqaddas nur
  paladin: ["#170f02", "#7a5a12", "#f2c14e", "#aab4c4", "#fbf8ec"],
  // Samuray qiz: siyoh (kontur, qora hakama), qora-binafsha soch va qin, sakura pushti kimono (ko'zlar
  // ham shu rangda porlaydi), qizil kamar (obi) va soch bog'ichi, oqish teri, yoqa va katana tig'i
  samurai: ["#140a12", "#2a1e3c", "#ff8fb8", "#d8324a", "#fff0ec"],
  // Ninja (qahramon): siyoh (kontur, kamar, ko'z tirqishi), qora kiyim, ko'mir burmalar va bog'ichlar,
  // qizil sharf (dasta o'rami va porlagan ko'zlar ham), po'lat tig'lar va shuriken
  shinobi: ["#060508", "#1b1922", "#45414f", "#d8283a", "#d4d8e2"],
  // Rohiba (qahramon): siyoh (kontur, qora soch, ko'zlar), oq libos, iliq kulrang burmalar va sandal,
  // oltin (halo, kamar, bilaguzuklar, etak hoshiyasi, kaft nuri), teri
  priestess: ["#1a120c", "#f6f1e2", "#b8a47c", "#f2b640", "#e8b890"],
  // Bo'ri-qiz Varvar (qahramon): siyoh (kontur, qora soch, etik), ko'kish po'lat (zirh, qo'lqop, ko'k
  // ko'zlar), oq-kulrang mo'yna (plash, panja uchlari), oltin (bo'yin va bilak taqinchog'i), teri
  wolf: ["#120e14", "#5a74a8", "#d6dae2", "#e8b030", "#dca47c"],
  // Oy kohini: siyoh, to'q-ko'k libos/kapalak, kumush soch/burmalar, oy nuri/gullar, teri
  moon: ["#070a16", "#1d2c59", "#8798c8", "#eef4ff", "#efc4b2"],
  necro: ["#0a0810", "#2a1a3a", "#39ff88", "#e0e0e0", "#f0d0c0"],
  skeleton: ["#101015", "#747b82", "#d6d9cf", "#935331", "#bd8250"],
  // Kamonchi — "qora suyak": ko'mir suyak, binafsha polda ko'rinadigan yaltiroq, to'q yog'och, qizil ko'z
  archer: ["#050507", "#1d1c26", "#8a88a3", "#4a2c18", "#ff3b3b"],
  // Muz qalqonli skelet (2-dunyo): ko'kish suyak soyasi, ayozli oq suyak, muz qoplagan qalqon, sovuq gardish va tig'
  shield: ["#0d1b2a", "#6f8fab", "#e8f4fb", "#5b9fd6", "#c6ecff"],
  demon: ["#170b11", "#681e2b", "#b23238", "#f4cb45", "#a7a3a0"],
  slime: ["#0b1a10", "#2c7a3c", "#5bc85b", "#a6f08e", "#f2fbe4"],
  bat: ["#120a1a", "#4a2470", "#8a4fc0", "#c99ae8", "#ffe14d"],
  // 2-dunyo. Muz ruhi: ko'k-oq arvoh, ko'zlarida sovuq yorug'lik
  frost: ["#0d1b2a", "#5d8fb8", "#9fd0ef", "#e6f6ff", "#7fe9ff"],
  // Qor odam (kind "golem"): ko'mir, qor soyasi, qor, sabzi, yog'och chelak va shox qo'llar
  golem: ["#141821", "#9db7cc", "#f4f9ff", "#ff8a2a", "#5a3a22"],
  // Muz slime: to'q muz, och ko'k shaffof tana, yaltiroq, ichidagi kristall
  iceblob: ["#0b1a2e", "#3f86c2", "#a3dcf7", "#eefaff", "#2fc6f0"],
  // Qor bo'risi: to'q kulrang yag'ir, kulrang, oq ko'krak, muz ko'k ko'z
  icewolf: ["#13161d", "#5a6372", "#a7b0bd", "#eef2f6", "#5fe3ff"],
  // Qor Malikasi: siyoh, to'q ko'k soch va burmalar, oqish-ko'k ko'ylak, oq teri va mo'yna, muz toj
  queen: ["#0e1626", "#4a6fa5", "#a9cdee", "#eef7ff", "#7fe9ff"],
  // 3-dunyo. O'rmon o'rgimchagi: siyoh, to'q binafsha-qora, tana, och tukchalar, qizil ko'zlar
  spider: ["#07060a", "#231a2a", "#4b3a58", "#9a86a8", "#ff3b3b"],
  // Zaharli qo'ziqorin: siyoh, to'q binafsha soya, binafsha qalpoq, oqish oyoq, zaharli yashil dog'lar
  shroom: ["#0b0710", "#3a1650", "#7a2fa0", "#e8dcc0", "#a6f08e"],
  // Daraxt odam: siyoh, to'q po'stloq, po'stloq, barglar, sariq ko'zlar
  treant: ["#0d0905", "#3a2614", "#6b4a2a", "#3f7a34", "#ffe14d"],
  // Tungi boyo'g'li: siyoh, to'q pat, kulrang-binafsha pat, och ko'krak, sariq ko'zlar
  owl: ["#0a0810", "#3a2f4a", "#7a6a8a", "#c9b8a0", "#ffcc33"],
  // O'rmon Shohi: siyoh, to'q po'stloq, po'stloq, mox va barglar, yashil-sariq nur (ko'z va toj)
  king: ["#0a0805", "#2e1d10", "#5e3e22", "#4f8a3a", "#d8ff7a"],
  // Olov imp (Iblis chaqiradi): siyoh, to'q qizil qanot va shox, olovrang tana, alanga, oqish o'zak
  imp: ["#170809", "#6e1a12", "#d8452a", "#ffb02e", "#fff0b0"],
  // Abadiyat olami. Yovvoyi to'ng'iz: siyoh, to'q yol, jigarrang tana, fil suyagi qoziq, qizg'ish tumshuq
  boar: ["#120c08", "#3e2416", "#7a4a2a", "#efe2c4", "#e07a5a"],
  // Botqoq kalamushi: siyoh, to'q botqoq yungi, kulrang-yashil yung, pushti dum va quloq, sariq ko'z
  rat: ["#0b0d08", "#2f3326", "#6b6a55", "#d98b8b", "#ffd84a"],
  // Xaroba qo'riqchisi: siyoh, to'q tosh, tosh, och tosh, runa nuri
  // moxli tosh: Sardorning kulrang-bronza zirhidan aniq farq qiladi
  sentinel: ["#0c0f0c", "#34463a", "#62806a", "#a2b89a", "#5fe0c8"],
  // Sarson ruh: siyoh, to'q ko'k, moviy olov, oqish o'zak, chaqnash
  wisp: ["#081022", "#1d3f7a", "#45b8e0", "#c4f3ff", "#fff6c8"],
  // Xaroba Sardori: siyoh, to'q temir, tosh-temir zirh, bronza hoshiya, cho'g' ko'zlar
  warden: ["#0b0a0e", "#3a3442", "#7a7084", "#c9a25a", "#ff7a2a"],
  // Oqsoqol: siyoh, to'q to'n va tayoq, jigarrang to'n, oq soqol va salla, teri
  elder: ["#0d0907", "#4a3020", "#86603e", "#e8e2d6", "#e8c39e"],
  // Savdogar: siyoh (soqol, etik), to'q ko'k salla, qizil to'n, oltin kamar, teri
  merchant: ["#0d0907", "#25305a", "#b8482a", "#f0c050", "#d9a878"],
  // Qari Mergan: siyoh, eski jigarrang (shlyapa, etik, miltiq qo'ndog'i), rangi o'chgan plash,
  // oq soqol-mo'ylov va qosh, yuz va miltiqning mis halqalari
  oldgunner: ["#0d0b09", "#4a3020", "#7a7564", "#e8e2d6", "#d8a46a"],
  // Kul tog'i. Kul iti: siyoh, ko'mir-qora yol, kul rang tana, cho'g' (ko'z, yoriqlar), qizigan uchqun
  ashhound: ["#0b0807", "#2a2422", "#8e8680", "#ff5a1a", "#ffc85a"],
  // Lava qurti: siyoh, to'q qobiq, qobiq, lava choklari, oq-sariq qaynoq o'zak
  lavaworm: ["#120604", "#3a1810", "#6a2c1a", "#ff5a1a", "#ffd36a"],
  // Obsidian qo'riqchi: siyoh, to'q obsidian, obsidian, binafsha yaltiroq, magma (ko'z va yoriq)
  obsguard: ["#07060a", "#221a30", "#463a66", "#9a8ac8", "#ff6a2a"],
  // Surgun qilingan rohib: siyoh, to'q kapyushon va hassa, kul rang to'n, qizil belbog' va tasbeh, teri
  monk: ["#0d0907", "#3a3436", "#7a7272", "#9a2a22", "#e0b88a"],
  // Kul qiroli: siyoh, to'q qobiq, qora-qizil tosh qobiq, lava, oq-sariq qaynoq o'zak
  ashking: ["#120403", "#261c1a", "#4c3e3a", "#ff6a1a", "#ffe08a"],
  // Kul ruhi: siyoh, to'q tutun, kul tutun, cho'g', qizigan uchqun
  ashspirit: ["#0b0807", "#2e2a2c", "#6e6862", "#ff5a1a", "#ffd36a"],
  // Sakura bog'i. Ninja-soya: siyoh, to'q ko'k libos, och ko'k (qat va tutun), qizil sharf va ko'z, po'lat
  ninja: ["#08060c", "#2a2748", "#4d4a80", "#c8324a", "#e8e4f0"],
  // Tengu-qush: siyoh, qora qanot, oq yol va to'n, qizil yuz va burun, oltin ko'z va tirnoq
  tengu: ["#0c0808", "#2e2838", "#e4e0ea", "#c8362e", "#f2c24a"],
  // Kitsune-olov: siyoh, soya junlari, oq jun, qizil belgilar, ko'k olov va ko'z
  kitsune: ["#0c0a10", "#8a8698", "#f0ecf6", "#e0562a", "#5ab8ff"],
  // Miko-shifokor: siyoh, to'q soch, oq libos/teri, qizil hakama, oltin shifo nuri
  miko: ["#0c0a10", "#2a2038", "#f0ecf6", "#d04858", "#f2c24a"],
  // Oni: siyoh, to'q qizil soya, qizil teri, temir (gurzi, yol, kamar), suyak (shox, tish, ko'z)
  oni: ["#100608", "#6a1418", "#d03a30", "#3c3a4a", "#f2e4c4"],
};

/**
 * Integer-only rasterizer: no paths, antialiasing, images, or sprite sheets.
 * n — to'r o'lchami (odatda 32; Paladin ulkan qilichi uchun kattaroq), ox/oy — chizish siljishi:
 * tana 32x32 koordinatalarda chiziladi, katta to'rning o'rtasiga tushadi.
 */
export class Pixels {
  data: Uint8Array;
  ox = 0;
  oy = 0;
  constructor(public n = 32) {
    this.data = new Uint8Array(n * n);
  }

  rect(color: number, x: number, y: number, w: number, h: number) {
    const n = this.n;
    x += this.ox;
    y += this.oy;
    for (let py = Math.round(y); py < Math.round(y + h); py++)
      for (let px = Math.round(x); px < Math.round(x + w); px++)
        if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) this.data[py * n + px] = color;
  }

  line(color: number, start: Point, end: Point, width: number) {
    const steps = Math.max(Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]), 1);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.rect(
        color,
        Math.round(start[0] + (end[0] - start[0]) * t) - Math.floor(width / 2),
        Math.round(start[1] + (end[1] - start[1]) * t) - Math.floor(width / 2),
        width,
        width,
      );
    }
  }

  polygon(color: number, points: readonly Point[]) {
    const n = this.n;
    const pts =
      this.ox || this.oy ? points.map(([x, y]) => [x + this.ox, y + this.oy] as const) : points;
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i],
            b = pts[j];
          if (!a || !b) continue;
          if (
            a[1] > y + 0.5 !== b[1] > y + 0.5 &&
            x + 0.5 < ((b[0] - a[0]) * (y + 0.5 - a[1])) / (b[1] - a[1]) + a[0]
          )
            inside = !inside;
        }
        if (inside) this.data[y * n + x] = color;
      }
    }
  }

  ellipse(color: number, cx: number, cy: number, rx: number, ry: number, flatBelow = 99) {
    const n = this.n;
    cx += this.ox;
    cy += this.oy;
    flatBelow += this.oy;
    for (let y = 1; y < n - 1; y++)
      for (let x = 1; x < n - 1; x++) {
        const dx = (x + 0.5 - cx) / rx,
          dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1 && y < flatBelow) this.data[y * n + x] = color;
      }
  }

  outlined() {
    const n = this.n;
    const result = this.data.slice();
    for (let y = 1; y < n - 1; y++)
      for (let x = 1; x < n - 1; x++) {
        if (!this.data[y * n + x]) continue;
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ] as const) {
          const index = (y + dy) * n + x + dx;
          if (!this.data[index]) result[index] = 1;
        }
      }
    return result;
  }
}

// ---------------- vizual oraliq kadrlar va ikkilamchi harakat (v3.8) ----------------

/**
 * Oraliq kadrli qahramonlar: idle va walk'da har Animator kadrining ikkinchi yarmida joriy va keyingi
 * poza O'RTASI chiziladi (sub = 1). Kadrlar soni ikki baravar ko'rinadi, lekin Animator kadrlari,
 * ularning davomiyligi va hujum (zarba) kadrlari aynan o'sha — faqat ko'rinish. Samuray o'z
 * kadrlariga ega.
 */
const SUBFRAME_HEROES: readonly SpriteKind[] = ["knight", "mage", "hunter", "gunner", "paladin"];

/** Ko'rinadigan kadrlar soni (Animator kadrlari `frames` ta bo'lganda) */
export function visualFrames(kind: SpriteKind, state: AnimState, frames: number) {
  return SUBFRAME_HEROES.includes(kind) && (state === "idle" || state === "walk")
    ? frames * 2
    : frames;
}

const midPoint = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function midPose(a: Pose, b: Pose): Pose {
  return {
    bob: (a.bob + b.bob) / 2,
    lean: (a.lean + b.lean) / 2,
    leftFoot: midPoint(a.leftFoot, b.leftFoot),
    rightFoot: midPoint(a.rightFoot, b.rightFoot),
    hand: midPoint(a.hand, b.hand),
    tip: midPoint(a.tip, b.tip),
    otherHand: midPoint(a.otherHand, b.otherHand),
  };
}

/** Qahramon pozasi: sub = 1 bo'lsa (idle/walk) — joriy va keyingi kadr o'rtasi. */
function heroPose(
  table: Record<"idle" | "walk" | "attack" | "hurt", readonly Pose[]>,
  state: Exclude<AnimState, "death">,
  frame: number,
  sub: number,
): Pose {
  const list = table[state];
  const a = list[frame] ?? list[0]!;
  if (!sub || (state !== "idle" && state !== "walk")) return a;
  return midPose(a, list[(frame + 1) % list.length]!);
}

/** Jadvaldagi qiymat (soqol, plash): oraliq kadrda — joriy va keyingisining o'rtasi. */
function midValue(list: readonly number[], frame: number, sub: number) {
  const a = list[frame] ?? list[0] ?? 0;
  return sub ? Math.round((a + (list[(frame + 1) % list.length] ?? a)) / 2) : a;
}

/**
 * Ikkilamchi harakat (kamar uchi, etak, plash): tanadan chorak davr KECHIKIB tebranadi (px).
 * Chizish paytida spritePixels o'rnatadi; boshqa personajlarda 0.
 */
let SWAY = 0;

function swayAt(state: AnimState, frame: number, sub: number, frames: number) {
  if (state !== "idle" && state !== "walk") return 0;
  const v = frame * 2 + sub,
    n = frames * 2;
  return Math.round(Math.sin(((v - 1) / n) * Math.PI * 2) * (state === "walk" ? 1.4 : 1));
}

function sword(p: Pixels, pose: Pose, skeleton: boolean) {
  const [hx, hy] = pose.hand,
    [tx, ty] = pose.tip;
  const dx = tx - hx,
    dy = ty - hy;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length,
    ny = dx / length;
  p.line(1, [hx, hy], [tx, ty], 4);
  p.line(skeleton ? 4 : 5, [hx + dx * 0.18, hy + dy * 0.18], [tx, ty], 2);
  p.line(
    skeleton ? 5 : 3,
    [hx - nx * 3 + dx * 0.15, hy - ny * 3 + dy * 0.15],
    [hx + nx * 3 + dx * 0.15, hy + ny * 3 + dy * 0.15],
    2,
  );
  p.rect(skeleton ? 3 : 4, hx - 1, hy - 1, 3, 3);
}

function knight(p: Pixels, pose: Pose, back: boolean) {
  const { bob: b, lean: l } = pose;
  p.line(2, [13, 20 + b], pose.leftFoot, 4);
  p.line(2, [19, 20 + b], pose.rightFoot, 4);
  p.rect(3, pose.leftFoot[0] - 2, pose.leftFoot[1] - 1, 5, 2);
  p.rect(3, pose.rightFoot[0] - 2, pose.rightFoot[1] - 1, 5, 2);
  p.polygon(2, [
    [10 + l, 13 + b],
    [21 + l, 13 + b],
    [21, 22 + b],
    [11, 22 + b],
  ]);
  p.rect(3, 12 + l, 14 + b, 7, 6);
  p.rect(4, 13 + l, 14 + b, 2, 5);
  p.rect(2, 10, 21 + b, 12, 2);
  p.rect(5, 15, 21 + b, 2, 2);
  // kamar uchi: sonda osilib turadi, nafas olganda va yurganda tebranadi
  p.rect(5, 10 + SWAY, 23 + b, 1, 2);
  p.line(2, [11 + l, 14 + b], pose.otherHand, 4);
  p.line(3, [21 + l, 14 + b], pose.hand, 4);
  p.rect(4, 8 + l, 13 + b, 5, 3);
  p.rect(4, 19 + l, 13 + b, 5, 3);
  p.polygon(3, [
    [12 + l, 5 + b],
    [18 + l, 4 + b],
    [21 + l, 8 + b],
    [20 + l, 13 + b],
    [11 + l, 13 + b],
    [10 + l, 8 + b],
  ]);
  p.rect(4, 13 + l, 5 + b, 3, 3);
  p.rect(5, 14 + l, 4 + b, 2, 2);
  p.rect(2, 11 + l, 9 + b, 9, 2);
  if (!back) {
    p.rect(1, 12 + l, 9 + b, 7, 1);
    p.rect(4, 13 + l, 9 + b, 2, 1);
    p.rect(2, 15 + l, 11 + b, 1, 2);
    p.rect(2, 18 + l, 11 + b, 1, 2);
  }
  sword(p, pose, false);
}

/** Sehrgar tayog'ining uchi (sehrli tosh) qo'lga nisbatan: har kadr alohida. */
const staffTops: Record<"idle" | "walk" | "attack" | "hurt", readonly Point[]> = {
  idle: [
    [1, -11],
    [1, -10],
  ],
  walk: [
    [2, -11],
    [1, -11],
    [0, -11],
    [1, -10],
  ],
  attack: [
    [-1, -9],
    [6, -4],
    [3, -10],
  ],
  hurt: [[4, -9]],
};

/**
 * OSMON TOSHI super kadrlari (Sehrgar, "attack" holatida — Player.superFrame): tayoqni osmonga
 * ko'tarish (ikki kadr: kristall yonib-o'chadi), meteorit urilgach tayoq bilan nishonga ishora va
 * qayta turish. Oddiy hujum kadrlari (0..2) o'zgarmaydi.
 */
export const MAGE_SUPER_FRAME = {
  raise: 3,
  raiseGlow: 4,
  point: 5,
  rest: 6,
} as const;

const MAGE_SUPER_POSES: readonly { pose: Pose; top: Point; glow: boolean }[] = [
  // tayoq osmonga: qo'l bosh tepasida, gavda biroz orqaga
  {
    pose: {
      bob: 0,
      lean: -1,
      leftFoot: [11, 27],
      rightFoot: [21, 27],
      hand: [21, 11],
      tip: [25, 28],
      otherHand: [8, 17],
    },
    top: [1, -10],
    glow: false,
  },
  {
    pose: {
      bob: -1,
      lean: -1,
      leftFoot: [11, 27],
      rightFoot: [21, 27],
      hand: [22, 9],
      tip: [25, 28],
      otherHand: [7, 16],
    },
    top: [1, -9],
    glow: true,
  },
  // urilishdan keyin: tayoq oldinga-pastga, nishonga ishora
  {
    pose: {
      bob: 1,
      lean: 1,
      leftFoot: [10, 28],
      rightFoot: [22, 27],
      hand: [24, 16],
      tip: [28, 26],
      otherHand: [9, 19],
    },
    top: [6, -5],
    glow: true,
  },
  // qayta tik turish
  {
    pose: {
      bob: 0,
      lean: 0,
      leftFoot: [12, 27],
      rightFoot: [20, 27],
      hand: [23, 18],
      tip: [27, 28],
      otherHand: [9, 19],
    },
    top: [2, -10],
    glow: false,
  },
];

/** Soqol uchining chayqalishi (px): yurish va hujumda kadrdan kadrga o'zgaradi. */
export const BEARD_SWAY: Record<"idle" | "walk" | "attack" | "hurt", readonly number[]> = {
  idle: [0, 0],
  walk: [0, 1, 0, -1],
  attack: [-1, 1, 0],
  hurt: [-1],
};

/** Uchli qora qalpoq: qizil tasma, kumush bezak, uchi orqaga egilgan. (x, y) — hoshiya chap-yuqorisi. */
function wizardHat(p: Pixels, x: number, y: number) {
  p.rect(2, x, y, 14, 2);
  p.polygon(2, [
    [x + 2, y],
    [x + 12, y],
    [x + 9, y - 4],
    [x + 6, y - 6],
    [x + 1, y - 7],
    [x + 4, y - 4],
  ]);
  p.rect(3, x + 2, y - 1, 10, 1);
  p.rect(4, x + 7, y - 3, 1, 1);
  p.rect(4, x + 1, y + 1, 1, 1);
}

/**
 * Sehrgar: 2 — qora to'n, 3 — to'q qizil astar/kamar/tasma/kristall,
 * 4 — kumushrang soqol, qoshlar va bezaklar, 5 — teri.
 */
function mage(
  p: Pixels,
  pose: Pose,
  back: boolean,
  top: Point,
  glow = false,
  sway = 0,
  hat = true,
) {
  const { bob: b, lean: l } = pose;
  // oyoqlar to'n ostidan ko'rinadi
  p.rect(2, pose.leftFoot[0] - 2, pose.leftFoot[1] - 1, 4, 2);
  p.rect(2, pose.rightFoot[0] - 1, pose.rightFoot[1] - 1, 4, 2);
  // qora to'n: yelkadan pastga kengayadi
  p.polygon(2, [
    [11 + l, 13 + b],
    [21 + l, 13 + b],
    [23, 26],
    [9, 26],
  ]);
  if (!back) {
    // old tomondagi qizil astar (to'n ochilgan joy)
    p.polygon(3, [
      [15 + l, 18 + b],
      [17 + l, 18 + b],
      [18, 25],
      [14, 25],
    ]);
    p.rect(2, 16, 21 + b, 1, 4);
  }
  // etak naqshi: qizil hoshiya va zigzag, ichida kumush nuqtalar
  p.rect(3, 9, 25, 14, 1);
  // zigzag etak bilan birga tebranadi
  for (let x = 10; x < 23; x += 3) p.rect(3, Math.max(10, Math.min(22, x + SWAY)), 24, 1, 1);
  p.rect(4, 11, 25, 1, 1);
  p.rect(4, 20, 25, 1, 1);
  // to'ndagi mayda kumush bezaklar
  p.rect(4, 11 + l, 22 + b, 1, 1);
  p.rect(4, 20 + l, 22 + b, 1, 1);
  // kamar va kumush to'qa
  p.rect(3, 11 + l, 20 + b, 10, 1);
  p.rect(4, 16 + l, 20 + b, 1, 1);
  // qo'llar: qora yeng, qizil yeng uchi, teri
  const sleeve = (shoulder: Point, hand: Point) => {
    p.line(2, shoulder, hand, 3);
    const cx = Math.round(shoulder[0] + (hand[0] - shoulder[0]) * 0.7),
      cy = Math.round(shoulder[1] + (hand[1] - shoulder[1]) * 0.7);
    p.rect(3, cx - 1, cy - 1, 3, 2);
    p.rect(5, hand[0] - 1, hand[1] - 1, 2, 2);
  };
  sleeve([12 + l, 15 + b], pose.otherHand);
  // tayoq: qora, kumush halqa, uchida qizil kristall
  const [hx, hy] = pose.hand;
  const tx = hx + top[0],
    ty = hy + top[1];
  p.line(2, [hx - (top[0] >> 2), hy + 7], [tx, ty], 2);
  p.rect(4, Math.round(hx + top[0] * 0.75) - 1, Math.round(hy + top[1] * 0.75), 2, 1);
  sleeve([20 + l, 15 + b], pose.hand);
  if (glow) p.rect(3, tx - 2, ty - 2, 5, 5);
  p.rect(3, tx - 1, ty - 1, 3, 3);
  // kristall yaltirashi
  p.rect(4, tx - (glow ? 1 : 0), ty - 1, 1, 1);
  if (glow) {
    p.rect(4, tx + 2, ty, 1, 1);
    p.rect(4, tx, ty + 2, 1, 1);
  }
  // bosh
  if (back) {
    // orqadan: kumushrang sochlar va soqolning chetlari
    p.ellipse(4, 16 + l, 11 + b, 3.5, 3);
    p.rect(2, 16 + l, 11 + b, 1, 3);
    p.rect(4, 12 + l, 13 + b, 1, 3);
    p.rect(4, 20 + l, 13 + b, 1, 3);
  } else {
    p.ellipse(5, 16 + l, 11 + b, 3.5, 3);
    // kumush qoshlar va qalpoq soyasidagi ko'zlar
    p.rect(4, 13 + l, 10 + b, 2, 1);
    p.rect(4, 17 + l, 10 + b, 2, 1);
    p.rect(1, 14 + l, 11 + b, 1, 1);
    p.rect(1, 17 + l, 11 + b, 1, 1);
    // uzun soqol: iyakdan ko'krakkacha, uchi ingichka va chayqaladi
    const w = sway;
    p.polygon(4, [
      [12 + l, 12 + b],
      [20 + l, 12 + b],
      [20 + l, 15 + b],
      [18 + l + w, 19 + b],
      [16 + l + w, 22 + b],
      [14 + l + w, 19 + b],
      [12 + l, 15 + b],
    ]);
    // mo'ylov va soqol tolalari
    p.rect(4, 12 + l, 13 + b, 9, 1);
    p.rect(5, 16 + l, 12 + b, 1, 1);
    p.rect(1, 15 + l, 14 + b, 3, 1);
    p.rect(2, 15 + l + w, 17 + b, 1, 2);
    p.rect(2, 17 + l + w, 16 + b, 1, 2);
  }
  if (hat) wizardHat(p, 9 + l, 8 + b);
}

/** Sehrgarning yiqilishi: qalpoq boshdan uchib ketadi, kumush soqol ko'rinib qoladi. */
function mageFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    const pose: Pose = {
      bob: 5,
      lean: -3,
      leftFoot: [12, 28],
      rightFoot: [23, 28],
      hand: [23, 25],
      tip: [29, 28],
      otherHand: [7, 23],
    };
    mage(p, pose, false, [5, -8], false, -1, false);
    // qalpoq orqaga uchib ketmoqda
    p.polygon(2, [
      [2, 10],
      [9, 7],
      [3, 2],
    ]);
    p.line(3, [3, 9], [8, 7], 1);
    p.rect(4, 4, 6, 1, 1);
    return;
  }
  if (frame === 1) {
    p.line(2, [16, 23], [25, 27], 3);
    p.line(2, [17, 25], [21, 29], 3);
    p.polygon(2, [
      [9, 17],
      [15, 18],
      [21, 24],
      [17, 28],
      [10, 24],
      [7, 21],
    ]);
    p.line(3, [11, 20], [16, 24], 1);
    p.line(3, [17, 27], [20, 24], 1);
    // boshi qalpoqsiz: teri, yumuq ko'z, kumush qosh va soqol
    p.ellipse(5, 8, 15, 3, 3);
    p.rect(4, 6, 13, 3, 1);
    p.rect(1, 6, 14, 2, 1);
    p.polygon(4, [
      [5, 16],
      [11, 16],
      [13, 21],
      [10, 22],
      [6, 19],
    ]);
    // qalpoq uchib yerga tushmoqda
    p.polygon(2, [
      [1, 11],
      [6, 7],
      [2, 3],
    ]);
    p.line(3, [2, 10], [5, 8], 1);
    // tayoq yerga
    p.line(2, [20, 18], [28, 22], 1);
    p.rect(3, 27, 21, 3, 3);
    p.rect(4, 28, 21, 1, 1);
    return;
  }
  // yerda yotibdi: to'n, qizil hoshiya, yonida qalpoq va tayoq
  p.line(2, [20, 27], [27, 27], 3);
  p.rect(2, 10, 24, 12, 5);
  p.rect(3, 10, 28, 12, 1);
  p.rect(3, 15, 24, 1, 4);
  p.ellipse(5, 7, 25, 3, 2.5);
  p.rect(4, 5, 23, 3, 1);
  p.rect(1, 5, 24, 2, 1);
  p.polygon(4, [
    [6, 26],
    [11, 25],
    [14, 27],
    [11, 29],
    [6, 29],
  ]);
  p.polygon(2, [
    [1, 21],
    [7, 21],
    [2, 15],
  ]);
  p.rect(3, 1, 20, 6, 1);
  p.line(2, [17, 30], [27, 30], 1);
  p.rect(3, 27, 28, 3, 3);
  p.rect(4, 28, 28, 1, 1);
}

/** Skelet tanasi (qurolsiz) — skelet jangchi va kamonchi uchun umumiy. */
function boneBody(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  p.line(2, [13, 21 + b], pose.leftFoot, 3);
  p.line(2, [19, 21 + b], pose.rightFoot, 3);
  p.line(3, [13, 22 + b], pose.leftFoot, 1);
  p.line(3, [19, 22 + b], pose.rightFoot, 1);
  p.rect(3, pose.leftFoot[0] - 2, pose.leftFoot[1], 4, 2);
  p.rect(3, pose.rightFoot[0] - 1, pose.rightFoot[1], 4, 2);
  p.rect(2, 11, 20 + b, 10, 3);
  p.rect(1, 14, 21 + b, 4, 1);
  p.line(2, [16 + l, 12 + b], [16, 21 + b], 3);
  for (let row = 0; row < 3; row++) {
    p.rect(3, 11 + l, 14 + b + row * 2, 10, 1);
    p.rect(2, 11 + l, 14 + b + row * 2, 1, 2);
    p.rect(2, 20 + l, 14 + b + row * 2, 1, 2);
  }
  p.line(2, [11 + l, 14 + b], pose.otherHand, 3);
  p.line(3, [11 + l, 14 + b], pose.otherHand, 1);
  p.line(2, [21 + l, 14 + b], pose.hand, 3);
  p.line(3, [21 + l, 14 + b], pose.hand, 1);
  p.polygon(2, [
    [12 + l, 4 + b],
    [19 + l, 4 + b],
    [21 + l, 7 + b],
    [20 + l, 11 + b],
    [18 + l, 13 + b],
    [13 + l, 12 + b],
    [11 + l, 8 + b],
  ]);
  p.rect(3, 13 + l, 5 + b, 6, 4);
  p.rect(1, 12 + l, 8 + b, 3, 3);
  p.rect(1, 17 + l, 8 + b, 3, 3);
  p.rect(1, 16 + l, 10 + b, 1, 2);
  p.rect(3, 13 + l, 12 + b, 6, 1);
  p.rect(1, 14 + l, 12 + b, 1, 1);
  p.rect(1, 17 + l, 12 + b, 1, 1);
}

function skeleton(p: Pixels, pose: Pose) {
  boneBody(p, pose);
  sword(p, pose, true);
}

// ---- Kamonchi skelet: 2 — qora suyak/o'q, 3 — yaltiroq, ip va pat, 4 — yog'och, 5 — qizil (ko'z, o'q uchi) ----

/** Yelka ortidagi o'qdon (tanadan oldin chiziladi, tana uni qisman yopadi). */
function quiver(p: Pixels, b: number) {
  p.line(4, [6, 21 + b], [9, 10 + b], 3);
  p.line(3, [7, 18 + b], [8, 14 + b], 1);
  // o'qlarning patlari yelka ustidan chiqib turadi
  p.rect(3, 7, 6 + b, 1, 3);
  p.rect(3, 9, 5 + b, 1, 3);
  p.rect(3, 11, 6 + b, 1, 2);
}

/** Ko'z teshiklari yorqin qizil (oddiy skeletda qora). */
function redEyes(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  p.rect(5, 12 + l, 8 + b, 3, 3);
  p.rect(5, 17 + l, 8 + b, 3, 3);
}

/**
 * Kamon: yog'och yoy top..bottom, oldinga (kamonchi qaragan tomonga) egilgan.
 * pull — ip tortilgan nuqta (null bo'lsa ip to'g'ri), arrow — ipda o'q bor,
 * twang — qo'yib yuborilgan ip titrashi.
 */
function bow(
  p: Pixels,
  top: Point,
  bottom: Point,
  bulge: number,
  pull: Point | null,
  arrow: boolean,
  twang = false,
) {
  const mx = (top[0] + bottom[0]) / 2,
    my = (top[1] + bottom[1]) / 2;
  const dx = bottom[0] - top[0],
    dy = bottom[1] - top[1];
  const len = Math.hypot(dx, dy) || 1;
  // ipga perpendikulyar, x musbat tomonga (oldinga)
  let nx = -dy / len,
    ny = dx / len;
  if (nx < 0) {
    nx = -nx;
    ny = -ny;
  }
  const cx = mx + nx * bulge * 2,
    cy = my + ny * bulge * 2;
  // ip
  if (pull) {
    p.line(3, top, pull, 1);
    p.line(3, pull, bottom, 1);
  } else if (twang) {
    const k: Point = [Math.round(mx + nx), Math.round(my + ny)];
    p.line(3, top, k, 1);
    p.line(3, k, bottom, 1);
    p.rect(3, Math.round(mx - nx * 2), Math.round(my - 3), 1, 1);
    p.rect(3, Math.round(mx - nx * 2), Math.round(my + 3), 1, 1);
  } else p.line(3, top, bottom, 1);
  // yoy (kvadratik egri)
  const steps = 8;
  let prev: Point = top;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      u = 1 - t;
    const pt: Point = [
      Math.round(u * u * top[0] + 2 * u * t * cx + t * t * bottom[0]),
      Math.round(u * u * top[1] + 2 * u * t * cy + t * t * bottom[1]),
    ];
    p.line(4, prev, pt, 2);
    prev = pt;
  }
  p.rect(3, Math.round(mx + nx * bulge) - 1, Math.round(my + ny * bulge) - 1, 2, 3);
  // o'q: ipdan oldinga, uchi kamondan chiqib turadi
  if (pull && arrow) {
    const tipX = Math.min(30, Math.round(mx + nx * (bulge + 5)));
    const tipY = pull[1];
    // qora o'q, qizil uchi
    p.line(2, pull, [tipX, tipY], 1);
    p.rect(5, tipX - 1, tipY - 1, 2, 3);
    p.rect(3, pull[0] - 1, pull[1] - 1, 1, 1);
    p.rect(3, pull[0] - 1, pull[1] + 1, 1, 1);
  }
}

/** Kamon tutgan qo'l yaqinidagi pastga tushirilgan kamon (ip to'g'ri). */
function loweredBow(p: Pixels, hand: Point) {
  bow(p, [hand[0] + 1, hand[1] - 7], [hand[0] - 2, hand[1] + 7], 3, null, false);
}

// attack: 0 — o'qni qo'yadi, 1 — to'liq tortgan, 2 — qo'yib yubordi
const archerShots: readonly {
  pose: Pose;
  top: Point;
  bottom: Point;
  pull: Point | null;
  arrow: boolean;
  twang: boolean;
}[] = [
  {
    pose: {
      bob: 0,
      lean: 0,
      leftFoot: [12, 27],
      rightFoot: [20, 27],
      hand: [24, 15],
      tip: [24, 15],
      otherHand: [20, 16],
    },
    top: [24, 7],
    bottom: [24, 23],
    pull: [21, 15],
    arrow: true,
    twang: false,
  },
  {
    pose: {
      bob: 0,
      lean: -1,
      leftFoot: [10, 28],
      rightFoot: [21, 27],
      hand: [26, 14],
      tip: [26, 14],
      otherHand: [15, 14],
    },
    top: [25, 5],
    bottom: [25, 23],
    pull: [16, 14],
    arrow: true,
    twang: false,
  },
  {
    pose: {
      bob: 1,
      lean: 0,
      leftFoot: [10, 28],
      rightFoot: [21, 27],
      hand: [26, 15],
      tip: [26, 15],
      otherHand: [8, 13],
    },
    top: [26, 7],
    bottom: [26, 24],
    pull: null,
    arrow: false,
    twang: true,
  },
];

function archer(p: Pixels, state: AnimState, frame: number) {
  if (state === "attack") {
    const shot = archerShots[frame] ?? archerShots[0]!;
    quiver(p, shot.pose.bob);
    boneBody(p, shot.pose);
    redEyes(p, shot.pose);
    // tortilgan bosqichda kamon oldinga qaraydi: yoy qattiqroq egiladi
    bow(p, shot.top, shot.bottom, frame === 1 ? 3 : 2, shot.pull, shot.arrow, shot.twang);
    return;
  }
  const pose = (
    state === "idle" || state === "walk" || state === "hurt" ? poses[state] : poses.idle
  )[frame];
  if (!pose) return;
  quiver(p, pose.bob);
  boneBody(p, pose);
  redEyes(p, pose);
  loweredBow(p, pose.hand);
}

// ---- Qalqonli skelet: 2/3 — suyak, 4 — yog'och qalqon, 5 — temir gardish va qisqa qilich ----

/** Qalqonning oldinga siljishi: hujumda (itarish) qalqon oldinga cho'ziladi. */
const shieldPush: Record<"idle" | "walk" | "attack" | "hurt", readonly number[]> = {
  idle: [0, 0],
  walk: [0, 0, 0, 0],
  attack: [1, 4, 2],
  hurt: [-2],
};

/** Katta yumaloq yog'och-temir qalqon: (cx, cy) markazida. */
function roundShield(p: Pixels, cx: number, cy: number) {
  p.ellipse(5, cx, cy, 5.5, 7);
  p.ellipse(4, cx, cy, 4, 5.5);
  // taxta choklari va markazdagi temir do'mboq
  p.rect(2, Math.round(cx) - 2, Math.round(cy) - 4, 1, 9);
  p.rect(2, Math.round(cx) + 2, Math.round(cy) - 3, 1, 7);
  p.rect(5, Math.round(cx) - 1, Math.round(cy) - 1, 3, 3);
  p.rect(3, Math.round(cx), Math.round(cy) - 1, 1, 1);
  // muz qoplami: chetida ayoz, pastida sumalaklar
  p.rect(3, Math.round(cx) - 3, Math.round(cy) - 6, 2, 1);
  p.rect(3, Math.round(cx) + 2, Math.round(cy) + 4, 1, 1);
  p.rect(5, Math.round(cx) - 2, Math.round(cy) + 7, 1, 2);
  p.rect(5, Math.round(cx) + 1, Math.round(cy) + 7, 1, 3);
}

/** Qisqa qilich orqa qo'lda, tig'i yuqoriga. */
function shortSword(p: Pixels, hand: Point) {
  const [hx, hy] = hand;
  p.line(1, [hx, hy], [hx - 2, hy - 9], 4);
  p.line(5, [hx, hy - 2], [hx - 2, hy - 9], 2);
  p.rect(4, hx - 2, hy - 1, 4, 1);
  p.rect(4, hx, hy, 1, 2);
}

function shieldBearer(p: Pixels, pose: Pose, push: number) {
  shortSword(p, pose.otherHand);
  boneBody(p, pose);
  // bosh suyagi ustida ayoz
  p.rect(5, 13 + pose.lean, 4 + pose.bob, 6, 1);
  roundShield(p, 22 + push + pose.lean, 17 + pose.bob);
}

const axePoses: readonly { hand: Point; tip: Point }[] = [
  { hand: [23, 10], tip: [20, 3] },
  { hand: [23, 17], tip: [28, 21] },
  { hand: [22, 21], tip: [25, 27] },
];

function demon(p: Pixels, pose: Pose, attackFrame: number | null) {
  const { bob: b, lean: l } = pose;
  p.line(2, [12, 21 + b], pose.leftFoot, 5);
  p.line(2, [19, 21 + b], pose.rightFoot, 5);
  p.rect(2, pose.leftFoot[0] - 3, pose.leftFoot[1], 6, 2);
  p.rect(2, pose.rightFoot[0] - 2, pose.rightFoot[1], 6, 2);
  p.rect(5, pose.leftFoot[0] - 3, pose.leftFoot[1] + 1, 2, 1);
  p.rect(5, pose.rightFoot[0] + 2, pose.rightFoot[1] + 1, 2, 1);
  p.polygon(2, [
    [8 + l, 12 + b],
    [22 + l, 12 + b],
    [22, 20 + b],
    [19, 24 + b],
    [11, 24 + b],
    [8, 19 + b],
  ]);
  p.polygon(3, [
    [10 + l, 13 + b],
    [20 + l, 13 + b],
    [19, 19 + b],
    [12, 20 + b],
  ]);
  p.rect(2, 15 + l, 14 + b, 1, 6);
  p.rect(2, 10, 21 + b, 11, 3);
  p.rect(4, 14, 21 + b, 3, 2);
  const weapon =
    attackFrame === null
      ? { hand: pose.hand, tip: [27, 26] as Point }
      : (axePoses[attackFrame] ?? axePoses[0]);
  if (!weapon) return;
  p.line(2, [9 + l, 14 + b], pose.otherHand, 5);
  p.line(2, [21 + l, 14 + b], weapon.hand, 5);
  p.rect(3, 7 + l, 13 + b, 5, 4);
  p.rect(3, 20 + l, 13 + b, 5, 4);
  p.polygon(2, [
    [11 + l, 6 + b],
    [18 + l, 6 + b],
    [21 + l, 9 + b],
    [19 + l, 13 + b],
    [12 + l, 13 + b],
    [9 + l, 9 + b],
  ]);
  p.rect(3, 12 + l, 7 + b, 6, 2);
  // Two swept horns, not the old crown.
  p.polygon(5, [
    [11 + l, 8 + b],
    [8 + l, 6 + b],
    [7 + l, 2 + b],
    [10 + l, 4 + b],
    [13 + l, 7 + b],
  ]);
  p.polygon(5, [
    [18 + l, 7 + b],
    [21 + l, 4 + b],
    [22 + l, 2 + b],
    [23 + l, 6 + b],
    [20 + l, 9 + b],
  ]);
  p.rect(1, 11 + l, 9 + b, 9, 2);
  p.rect(4, 12 + l, 9 + b, 2, 1);
  p.rect(4, 17 + l, 9 + b, 2, 1);
  p.rect(1, 14 + l, 12 + b, 4, 1);
  p.rect(5, 14 + l, 12 + b, 1, 1);
  p.rect(5, 17 + l, 12 + b, 1, 1);
  const [hx, hy] = weapon.hand,
    [tx, ty] = weapon.tip;
  const dx = tx - hx,
    dy = ty - hy,
    length = Math.hypot(dx, dy) || 1;
  const ux = dx / length,
    uy = dy / length,
    nx = -uy,
    ny = ux;
  p.line(1, [hx - ux * 2, hy - uy * 2], [tx, ty], 3);
  p.line(5, [hx - ux * 2, hy - uy * 2], [tx, ty], 1);
  // Broad double-bit axe rotates through an overhead-to-ground arc.
  const point = (along: number, across: number): Point => [
    tx + ux * along + nx * across,
    ty + uy * along + ny * across,
  ];
  p.polygon(5, [
    point(-2, -4),
    point(1, -5),
    point(2, -3),
    point(1, 0),
    point(2, 3),
    point(1, 5),
    point(-2, 4),
    point(-3, 2),
    point(-1, 0),
    point(-3, -2),
  ]);
  p.line(2, point(-2, -2), point(-2, 2), 1);
  p.rect(3, hx - 1, hy - 1, 3, 3);
}

function fallen(p: Pixels, kind: SpriteKind, frame: number) {
  if (kind === "mage") return mageFallen(p, frame);
  const skeletonBody = kind === "skeleton" || kind === "archer" || kind === "shield";
  const light = skeletonBody ? 3 : kind === "knight" ? 4 : 3;
  // Separate buckling, side-fall, and fully prone silhouettes.
  if (frame === 0) {
    const pose: Pose = {
      bob: 5,
      lean: -3,
      leftFoot: [12, 28],
      rightFoot: [23, 28],
      hand: [23, 25],
      tip: [29, 28],
      otherHand: [7, 23],
    };
    if (kind === "knight") knight(p, pose, false);
    else if (kind === "archer") {
      quiver(p, pose.bob);
      boneBody(p, pose);
      redEyes(p, pose);
      // kamon qo'ldan sirg'alib tushmoqda
      bow(p, [27, 18], [22, 29], 2, null, false);
    } else if (kind === "shield") {
      boneBody(p, pose);
      // qalqon qo'ldan tushib, yerga qiyshaymoqda
      roundShield(p, 25, 23);
    } else if (skeletonBody) skeleton(p, pose);
    else demon(p, pose, 2);
    return;
  }
  if (frame === 1) {
    p.line(2, [16, 23], [25, 27], skeletonBody ? 2 : 4);
    p.line(2, [17, 25], [21, 29], skeletonBody ? 2 : 4);
    p.polygon(2, [
      [9, 17],
      [15, 18],
      [21, 24],
      [17, 28],
      [10, 24],
      [7, 21],
    ]);
    p.line(light, [10, 19], [16, 24], skeletonBody ? 1 : 3);
    p.rect(2, 5, 13, 7, 8);
    p.rect(light, 6, 14, 4, 4);
    p.rect(1, 6, 18, 5, 1);
    p.line(light, [19, 27], [29, 28], 2);
    if (kind === "demon") {
      p.line(5, [6, 14], [3, 11], 2);
      p.line(5, [10, 14], [11, 10], 2);
      p.rect(5, 26, 25, 4, 4);
    }
    if (kind === "shield") {
      p.ellipse(5, 25, 26, 5, 3.5);
      p.ellipse(4, 25, 26, 3.5, 2.5);
      p.rect(5, 24, 25, 2, 2);
    }
    if (kind === "archer") {
      // ko'z so'nmoqda (oxirgi kadrda o'chadi), kamon yerga qulamoqda
      p.rect(5, 7, 15, 1, 1);
      bow(p, [24, 17], [29, 27], 2, null, false);
    }
    return;
  }
  p.line(2, [16, 27], [27, 27], skeletonBody ? 2 : 4);
  p.line(2, [16, 25], [25, 24], skeletonBody ? 2 : 3);
  p.rect(2, 9, 24, 10, 5);
  p.rect(light, 10, 24, 7, skeletonBody ? 1 : 2);
  p.rect(2, 3, 23, 7, 6);
  p.rect(light, 4, 24, 4, 2);
  p.rect(1, 4, 26, 5, 1);
  p.line(light, [15, 29], [29, 29], 1);
  if (skeletonBody) for (let x = 11; x < 18; x += 2) p.rect(1, x, 25, 1, 2);
  if (kind === "demon") {
    p.line(5, [4, 24], [2, 20], 2);
    p.line(5, [8, 24], [10, 21], 2);
    p.rect(5, 26, 27, 4, 3);
  }
  // qalqon yerda yotibdi
  if (kind === "shield") {
    p.ellipse(5, 25, 28, 5.5, 2.5);
    p.ellipse(4, 25, 28, 4, 1.5);
  }
  // kamon yerda yotibdi
  if (kind === "archer") bow(p, [18, 29], [30, 29], 1, null, false);
}

/** Slime: dome body that squashes/stretches per frame. */
const slimeFrames: Record<
  AnimState,
  readonly { w: number; h: number; lift: number; lean: number }[]
> = {
  idle: [
    { w: 10, h: 9, lift: 0, lean: 0 },
    { w: 11, h: 8, lift: 0, lean: 0 },
  ],
  walk: [
    { w: 12, h: 7, lift: 0, lean: 0 },
    { w: 8, h: 11, lift: 2, lean: 1 },
    { w: 9, h: 10, lift: 4, lean: 1 },
    { w: 11, h: 8, lift: 1, lean: 0 },
  ],
  attack: [
    { w: 12, h: 6, lift: 0, lean: -1 },
    { w: 8, h: 12, lift: 3, lean: 2 },
    { w: 13, h: 7, lift: 0, lean: 3 },
  ],
  hurt: [{ w: 12, h: 7, lift: 0, lean: -3 }],
  death: [
    { w: 12, h: 6, lift: 0, lean: 0 },
    { w: 13, h: 4, lift: 0, lean: 0 },
    { w: 14, h: 2, lift: 0, lean: 0 },
  ],
};

function slime(p: Pixels, state: AnimState, frame: number) {
  const f = slimeFrames[state][frame] ?? slimeFrames[state][0];
  if (!f) return;
  const base = 27 - f.lift,
    cx = 16 + f.lean;
  p.ellipse(2, cx, base, f.w, f.h * 2, base);
  p.ellipse(3, cx - 1, base - 1, f.w - 2, f.h * 2 - 3, base - 1);
  if (state !== "death" || frame === 0) {
    p.rect(4, cx - f.w + 4, base - f.h * 2 + 5, 3, 2);
    p.rect(5, cx - f.w + 4, base - f.h * 2 + 5, 1, 1);
    const ey = base - Math.max(3, Math.round(f.h * 0.9));
    const closed = state === "hurt";
    p.rect(1, cx - 4, ey, 2, closed ? 1 : 3);
    p.rect(1, cx + 2, ey, 2, closed ? 1 : 3);
    if (!closed) {
      p.rect(5, cx - 4, ey, 1, 1);
      p.rect(5, cx + 2, ey, 1, 1);
    }
    if (state === "attack") p.rect(1, cx - 2, ey + 4, 5, 2);
  } else {
    for (let i = 0; i < frame * 2; i++) p.rect(4, 6 + i * 5, 29 - (i % 2) * 2, 2, 1);
  }
  if (f.lift > 0) p.rect(2, cx - 3, base, 6, 1);
}

/** Bat: wings flap through distinct angles. */
const batWings: Record<AnimState, readonly { wing: number; bob: number; tilt: number }[]> = {
  idle: [
    { wing: 0, bob: 0, tilt: 0 },
    { wing: 1, bob: 1, tilt: 0 },
  ],
  walk: [
    { wing: -6, bob: 1, tilt: 0 },
    { wing: -1, bob: 0, tilt: 0 },
    { wing: 5, bob: -1, tilt: 0 },
    { wing: 1, bob: 0, tilt: 0 },
  ],
  attack: [
    { wing: -7, bob: -2, tilt: -1 },
    { wing: 4, bob: 2, tilt: 2 },
    { wing: 1, bob: 0, tilt: 1 },
  ],
  hurt: [{ wing: 6, bob: 2, tilt: -3 }],
  death: [
    { wing: 6, bob: 3, tilt: 2 },
    { wing: 8, bob: 6, tilt: 4 },
    { wing: 9, bob: 9, tilt: 6 },
  ],
};

function bat(p: Pixels, state: AnimState, frame: number) {
  const f = batWings[state][frame] ?? batWings[state][0];
  if (!f) return;
  const cy = 15 + f.bob,
    cx = 16 + f.tilt,
    w = f.wing;
  for (const side of [-1, 1]) {
    const sx = (x: number) => cx + side * x;
    p.polygon(2, [
      [sx(3), cy - 2],
      [sx(9), cy - 4 + w],
      [sx(14), cy - 3 + w * 1.4],
      [sx(13), cy + 2 + w],
      [sx(10), cy + 1 + w * 0.6],
      [sx(7), cy + 4 + w * 0.4],
      [sx(3), cy + 3],
    ]);
    p.line(3, [sx(4), cy - 1], [sx(12), cy - 2 + w * 1.3], 1);
    p.line(3, [sx(8), cy - 2 + w * 0.6], [sx(10), cy + 1 + w * 0.6], 1);
  }
  p.ellipse(3, cx, cy + 1, 4.5, 5);
  p.ellipse(4, cx, cy + 3, 2.5, 2.5);
  p.polygon(3, [
    [cx - 4, cy - 2],
    [cx - 4, cy - 7],
    [cx - 1, cy - 3],
  ]);
  p.polygon(3, [
    [cx + 4, cy - 2],
    [cx + 4, cy - 7],
    [cx + 1, cy - 3],
  ]);
  if (state === "death" || state === "hurt") {
    p.rect(1, cx - 3, cy - 1, 2, 1);
    p.rect(1, cx + 1, cy - 1, 2, 1);
  } else {
    p.rect(5, cx - 3, cy - 1, 2, 2);
    p.rect(5, cx + 1, cy - 1, 2, 2);
  }
  p.rect(1, cx - 1, cy + 2, 3, 1);
  p.rect(5, cx - 1, cy + 3, 1, state === "attack" ? 2 : 1);
  p.rect(5, cx + 1, cy + 3, 1, state === "attack" ? 2 : 1);
  p.rect(2, cx - 2, cy + 6, 1, 2);
  p.rect(2, cx + 1, cy + 6, 1, 2);
}

/** Olov imp: ko'rshapalak qanotlari, kichik shoxlar, dumi uchida alanga; hujumda og'zi ochilib olov yig'adi. */
function imp(p: Pixels, state: AnimState, frame: number) {
  const f = batWings[state][frame] ?? batWings[state][0];
  if (!f) return;
  const cy = 15 + f.bob,
    cx = 16 + f.tilt,
    w = f.wing;
  for (const side of [-1, 1]) {
    const sx = (x: number) => cx + side * x;
    p.polygon(2, [
      [sx(3), cy - 3],
      [sx(8), cy - 6 + w],
      [sx(12), cy - 5 + w * 1.3],
      [sx(10), cy - 1 + w],
      [sx(7), cy + 1 + w * 0.5],
      [sx(3), cy + 2],
    ]);
    p.line(3, [sx(4), cy - 2], [sx(11), cy - 4 + w * 1.2], 1);
    // shoxlar
    p.polygon(2, [
      [sx(1), cy - 5],
      [sx(4), cy - 10],
      [sx(3), cy - 5],
    ]);
  }
  // dum va uchidagi alanga
  const tail = state === "walk" ? (frame % 2 ? 1 : -1) : 0;
  p.line(2, [cx + 2, cy + 5], [cx + 6, cy + 9 + tail], 1);
  p.ellipse(4, cx + 7, cy + 10 + tail, 1.8, 2);
  p.rect(5, cx + 7, cy + 10 + tail, 1, 1);
  // tana
  p.ellipse(3, cx, cy + 1, 4, 4.5);
  p.ellipse(4, cx, cy + 3, 2, 2);
  if (state === "death" || state === "hurt") {
    p.rect(1, cx - 3, cy - 1, 2, 1);
    p.rect(1, cx + 1, cy - 1, 2, 1);
  } else {
    p.rect(5, cx - 3, cy - 1, 2, 1);
    p.rect(5, cx + 1, cy - 1, 2, 1);
  }
  // og'iz: hujumda ochiladi, oldida olov yig'iladi
  if (state === "attack") {
    p.rect(1, cx - 1, cy + 1, 3, 1 + Math.min(frame, 1));
    p.ellipse(4, cx, cy - 7 - frame, 1.5 + frame * 0.6, 1.5 + frame * 0.6);
    p.rect(5, cx, cy - 7 - frame, 1, 1);
  } else p.rect(1, cx - 1, cy + 1, 3, 1);
  // oyoqlar
  p.rect(2, cx - 2, cy + 5, 1, 2);
  p.rect(2, cx + 1, cy + 5, 1, 2);
}

// ---------------- 2-dunyo: muz mavjudotlari ----------------

/** Muz ruhi: suzuvchi arvoh, dumi to'lqinlanadi. */
const frostFrames: Record<
  AnimState,
  readonly { bob: number; tail: number; mouth: number; tilt: number }[]
> = {
  idle: [
    { bob: 0, tail: 0, mouth: 0, tilt: 0 },
    { bob: 1, tail: 2, mouth: 0, tilt: 0 },
  ],
  walk: [
    { bob: 0, tail: -3, mouth: 0, tilt: 0 },
    { bob: -1, tail: -1, mouth: 0, tilt: 0 },
    { bob: 0, tail: 3, mouth: 0, tilt: 0 },
    { bob: 1, tail: 1, mouth: 0, tilt: 0 },
  ],
  attack: [
    { bob: -1, tail: -2, mouth: 1, tilt: -1 },
    { bob: -2, tail: 2, mouth: 2, tilt: -2 },
    { bob: 1, tail: 0, mouth: 3, tilt: 2 },
  ],
  hurt: [{ bob: 1, tail: 4, mouth: 1, tilt: -3 }],
  death: [
    { bob: 2, tail: 4, mouth: 1, tilt: 0 },
    { bob: 4, tail: 0, mouth: 0, tilt: 0 },
    { bob: 7, tail: 0, mouth: 0, tilt: 0 },
  ],
};

function frostGhost(p: Pixels, state: AnimState, frame: number) {
  const f = frostFrames[state][frame] ?? frostFrames[state][0];
  if (!f) return;
  const b = f.bob,
    t = f.tail,
    l = f.tilt;
  if (state === "death" && frame > 0) {
    // tarqalib ketayotgan qor bulutchalari
    const n = frame === 1 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const x = 7 + i * (frame === 1 ? 4 : 7),
        y = 10 + b + ((i * 5) % 7);
      p.ellipse(frame === 1 ? 3 : 4, x, y, frame === 1 ? 2.5 : 1.5, frame === 1 ? 2 : 1.5);
    }
    if (frame === 1) p.rect(5, 15, 13 + b, 2, 1);
    return;
  }
  // tana: boshdan to'lqinsimon dumgacha
  p.polygon(3, [
    [9 + l, 11 + b],
    [23 + l, 11 + b],
    [23, 17 + b],
    [20 + t, 23 + b],
    [17 + Math.round(t * 1.5), 28 + b],
    [14 + t, 24 + b],
    [9, 18 + b],
  ]);
  p.ellipse(3, 16 + l, 11 + b, 7.5, 6.5);
  // ichki oqish yorug'lik va pastki soyalar
  p.ellipse(4, 14 + l, 9 + b, 3, 2.5);
  p.line(2, [12, 19 + b], [15 + t, 24 + b], 1);
  p.line(2, [20, 19 + b], [18 + t, 25 + b], 1);
  // qo'lchalar
  p.line(2, [9, 15 + b], [6 + l, 18 + b + (state === "attack" ? -3 : 0)], 2);
  p.line(2, [23, 15 + b], [26 + l, 18 + b + (state === "attack" ? -3 : 0)], 2);
  // ko'zlar: bo'shliq, ichida sovuq nur
  const closed = state === "hurt" || state === "death";
  p.rect(1, 12 + l, 10 + b, 3, closed ? 1 : 3);
  p.rect(1, 18 + l, 10 + b, 3, closed ? 1 : 3);
  if (!closed) {
    p.rect(5, 13 + l, 11 + b, 1, 1);
    p.rect(5, 19 + l, 11 + b, 1, 1);
  }
  // og'iz: nafas tayyorgarligida kattalashadi
  if (f.mouth) p.ellipse(1, 16.5 + l, 15.5 + b, f.mouth, f.mouth === 3 ? 2 : 1);
  if (f.mouth === 3) {
    // sovuq nafas puflanmoqda
    p.ellipse(5, 16.5 + l, 20 + b, 3, 2);
    p.rect(4, 15 + l, 20 + b, 3, 1);
  }
}

// ---- Qor odam (kind "golem"): 1 — ko'mir, 2 — qor soyasi, 3 — qor, 4 — sabzi, 5 — chelak va shox qo'llar ----

/** Uchta qor shar: pastki, o'rta, bosh; soyasi chap-pastda. */
function snowBall(p: Pixels, cx: number, cy: number, rx: number, ry: number) {
  p.ellipse(2, cx, cy, rx, ry);
  p.ellipse(3, cx + 0.6, cy - 0.8, rx - 1.2, ry - 1.2);
}

/** Shox qo'l: yelkadan uchigacha, uchida ikki barmoq-novda. */
function twigArm(p: Pixels, from: Point, to: Point) {
  p.line(5, from, to, 1);
  const sx = Math.sign(to[0] - from[0]) || 1;
  p.rect(5, to[0] - sx, to[1] - 2, 1, 2);
  p.rect(5, to[0] + sx, to[1] - 1, 1, 1);
}

/** Chelak qalpoq: (x, y) — chelak tagining chap uchi. */
function bucket(p: Pixels, x: number, y: number) {
  p.rect(5, x + 1, y - 3, 7, 3);
  p.rect(5, x, y, 9, 1);
  p.rect(1, x + 3, y - 2, 1, 1);
}

interface SnowFrame {
  /** butun gavda balandligi */
  dy: number;
  /** bosh va o'rta sharning yonga og'ishi */
  tilt: number;
  /** qo'l uchlari: o'ng (oldingi) va chap */
  hand: Point;
  other: Point;
  /** pastki shar ezilishi (yerga urilganda) */
  squash?: number;
  /** yerga urilganda qor parchalari */
  puff?: boolean;
  /** zarba yegan: ko'zlar qisilgan */
  hurt?: boolean;
}

const snowFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly SnowFrame[]> = {
  idle: [
    { dy: 0, tilt: 0, hand: [27, 11], other: [5, 12] },
    { dy: 1, tilt: 0, hand: [27, 12], other: [5, 11] },
  ],
  // qor ustida chayqalib sirpanadi
  walk: [
    { dy: 0, tilt: -1, hand: [27, 13], other: [5, 10] },
    { dy: -1, tilt: 0, hand: [28, 11], other: [4, 11] },
    { dy: 0, tilt: 1, hand: [27, 10], other: [5, 13] },
    { dy: 1, tilt: 0, hand: [26, 12], other: [6, 12] },
  ],
  // yerga urish: 0 — qo'llar tepada, 1 — sakradi, 2 — yerga tushdi
  attack: [
    { dy: 0, tilt: 0, hand: [26, 3], other: [6, 3] },
    { dy: -2, tilt: 0, hand: [28, 5], other: [4, 5] },
    { dy: 1, tilt: 0, hand: [29, 22], other: [3, 22], squash: 1, puff: true },
  ],
  hurt: [{ dy: 1, tilt: -2, hand: [27, 7], other: [6, 16], hurt: true }],
};

function snowman(p: Pixels, f: SnowFrame) {
  const { dy, tilt } = f;
  const mid = Math.round(tilt / 2);
  const sq = f.squash ?? 0;
  snowBall(p, 16, 24 + dy + sq, 8 + sq, 6 - sq);
  twigArm(p, [11 + mid, 15 + dy], f.other);
  twigArm(p, [21 + mid, 15 + dy], f.hand);
  snowBall(p, 16 + mid, 16 + dy, 6, 5);
  snowBall(p, 16 + tilt, 9 + dy, 4.5, 4);
  // ko'mir tugmalar
  p.rect(1, 16 + mid, 14 + dy, 1, 1);
  p.rect(1, 16 + mid, 17 + dy, 1, 1);
  p.rect(1, 16, 22 + dy + sq, 1, 1);
  // ko'mir ko'zlar (zarba yeganda qisilgan) va og'iz
  const hx = 16 + tilt,
    hy = 9 + dy;
  if (f.hurt) {
    p.rect(1, hx - 3, hy - 1, 2, 1);
    p.rect(1, hx + 1, hy - 1, 2, 1);
  } else {
    p.rect(1, hx - 2, hy - 2, 1, 2);
    p.rect(1, hx + 1, hy - 2, 1, 2);
  }
  p.rect(1, hx - 1, hy + 2, 1, 1);
  p.rect(1, hx + 1, hy + 2, 1, 1);
  // sabzi burun — oldinga
  p.rect(4, hx + 1, hy, 3, 2);
  p.rect(4, hx + 4, hy + 1, 2, 1);
  // chelak qalpoq
  bucket(p, hx - 4, hy - 4);
  if (f.puff) {
    // yerga urilganda qor parchalari sochiladi
    p.rect(3, 2, 26, 2, 2);
    p.rect(3, 28, 25, 2, 2);
    p.rect(3, 4, 22, 1, 1);
    p.rect(3, 27, 21, 1, 1);
  }
}

/** Qor odam yiqilishi: chelak tushadi, bosh qulaydi, so'ng qor uyumi qoladi. */
function snowmanFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    // bosh og'di, chelak sirg'alib tushmoqda
    snowBall(p, 16, 25, 8, 5);
    twigArm(p, [11, 17], [5, 22]);
    twigArm(p, [21, 17], [27, 21]);
    snowBall(p, 15, 18, 6, 5);
    snowBall(p, 20, 12, 4.5, 4);
    p.rect(1, 19, 10, 1, 2);
    p.rect(1, 22, 10, 1, 2);
    p.rect(4, 23, 12, 3, 2);
    bucket(p, 22, 6);
    return;
  }
  if (frame === 1) {
    // bosh yerga yumaladi, o'rta shar ezildi
    snowBall(p, 14, 26, 9, 4);
    snowBall(p, 13, 21, 6, 3.5);
    snowBall(p, 25, 26, 4, 3.5);
    p.rect(1, 24, 25, 1, 1);
    p.rect(4, 27, 26, 3, 1);
    twigArm(p, [8, 21], [3, 18]);
    bucket(p, 19, 29);
    return;
  }
  // qor uyumi: sabzi, ko'mir va chelak yerda
  p.ellipse(2, 15, 28, 12, 4, 31);
  p.ellipse(3, 15, 28, 10.5, 3, 31);
  p.rect(4, 17, 27, 3, 1);
  p.rect(1, 11, 27, 1, 1);
  p.rect(1, 14, 26, 1, 1);
  bucket(p, 22, 29);
  p.line(5, [3, 27], [7, 25], 1);
}

// ---- Muz slime: 2 — to'q muz, 3 — och ko'k tana, 4 — yaltiroq, 5 — ichidagi muz kristall ----

function iceblob(p: Pixels, state: AnimState, frame: number) {
  const f = slimeFrames[state][frame] ?? slimeFrames[state][0];
  if (!f) return;
  const base = 27 - f.lift,
    cx = 16 + f.lean;
  const top = base - f.h * 2;
  // tana: tomchi shakli — tepasida uchli muz cho'qqi
  p.ellipse(2, cx, base, f.w, f.h * 2, base);
  if (state !== "death" || frame === 0)
    p.polygon(2, [
      [cx - 2, top + 3],
      [cx + f.lean, top - 3],
      [cx + 3, top + 3],
    ]);
  p.ellipse(3, cx, base - 1, f.w - 2, f.h * 2 - 3, base - 1);
  if (state !== "death" || frame === 0) {
    // ichidagi muz kristall: tananing pastki o'rtasida katta romb va yaltirog'i
    const ky = base - 4;
    p.polygon(5, [
      [cx + 1, ky - 4],
      [cx + 5, ky],
      [cx + 1, ky + 3],
      [cx - 3, ky],
    ]);
    p.rect(4, cx, ky - 2, 1, 3);
    // yuzidagi yaltiroq uchqunlar
    p.rect(4, cx - f.w + 3, top + 6, 1, 1);
    p.rect(4, cx - f.w + 4, top + 5, 1, 3);
    // ko'zlar: kristalldan yuqorida
    const ey = Math.min(top + 5, ky - 6);
    const closed = state === "hurt";
    p.rect(1, cx - 3, ey, 2, closed ? 1 : 2);
    p.rect(1, cx + 2, ey, 2, closed ? 1 : 2);
    if (state === "attack") p.rect(1, cx - 1, ey + 3, 3, 1);
    // pastki chetida muz sumalaklari
    p.rect(4, cx - f.w + 2, base, 1, 1);
    p.rect(4, cx + f.w - 3, base, 1, 1);
  } else {
    // erib ketmoqda: ko'lmak va muz siniqlari
    for (let i = 0; i < frame * 2; i++) p.rect(5, 7 + i * 5, 29 - (i % 2) * 2, 2, 1);
  }
  if (f.lift > 0) p.rect(2, cx - 3, base, 6, 1);
}

// ---- Qor bo'risi: 2 — to'q kulrang yag'ir, 3 — kulrang, 4 — oq ko'krak va panjalar, 5 — muz ko'k ko'z ----

interface WolfFrame {
  /** gavda va boshning vertikal siljishi */
  by: number;
  hy: number;
  /** boshning gorizontal siljishi */
  hx?: number;
  /** dum uchi balandligi */
  tail: number;
  /** oyoqlar uchining x siljishi: old-o'ng, old-chap, orqa-o'ng, orqa-chap */
  legs: readonly [number, number, number, number];
  /** oyoqlar uchi qaysi balandlikda (28 — yerda) */
  feet?: readonly [number, number];
  /** og'iz ochiq va oldida bug' (hansirash) */
  pant?: boolean;
  /** ko'z yumilgan */
  blink?: boolean;
}

const wolfFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly WolfFrame[]> = {
  idle: [
    { by: 0, hy: 0, tail: 2, legs: [0, 0, 0, 0] },
    { by: 1, hy: 1, tail: 0, legs: [0, 0, 0, 0] },
  ],
  walk: [
    { by: 0, hy: 0, tail: 1, legs: [2, -2, -2, 2] },
    { by: -1, hy: -1, tail: 0, legs: [0, 0, 0, 0] },
    { by: 0, hy: 0, tail: -1, legs: [-2, 2, 2, -2] },
    { by: 1, hy: 1, tail: 0, legs: [1, -1, -1, 1] },
  ],
  // 0 — cho'kdi (ogohlantirish), 1 — sakradi (cho'zilgan), 2 — charchadi (bosh pastda, hansiraydi)
  attack: [
    { by: 3, hy: 5, hx: 1, tail: 4, legs: [-2, -1, 2, 1] },
    { by: -3, hy: -2, hx: 1, tail: -3, legs: [6, 4, -6, -5], feet: [22, 24] },
    { by: 1, hy: 5, tail: 4, legs: [0, 0, 0, 0], pant: true },
  ],
  hurt: [{ by: 0, hy: -2, hx: -1, tail: 5, legs: [-1, -1, 1, 1], blink: true }],
};

function wolf(p: Pixels, f: WolfFrame) {
  const { by, hy } = f;
  const hx = f.hx ?? 0;
  const [frontY, backY] = f.feet ?? [28, 28];
  // orqadagi (uzoq) oyoqlar to'qroq
  p.line(2, [22, 20 + by], [22 + f.legs[1], frontY], 2);
  p.line(2, [10, 20 + by], [10 + f.legs[3], backY], 2);
  // dum: yo'g'on, uchi oq
  p.line(2, [8, 16 + by], [4, 15 + by + f.tail], 3);
  p.rect(4, 2, 14 + by + f.tail, 2, 2);
  // gavda: ustki yag'ir to'q, qorni oq
  p.ellipse(2, 15, 17 + by, 9, 4.5);
  p.ellipse(3, 15, 18 + by, 8, 3.5);
  p.ellipse(4, 16, 20 + by, 5, 1.2);
  // oldingi (yaqin) oyoqlar, oq panjalar
  p.line(3, [20, 20 + by], [20 + f.legs[0], frontY], 2);
  p.line(3, [12, 20 + by], [12 + f.legs[2], backY], 2);
  p.rect(4, 20 + f.legs[0] - 1, frontY, 2, 1);
  p.rect(4, 12 + f.legs[2] - 1, backY, 2, 1);
  // bo'yin va bosh
  const x = 24 + hx,
    y = 13 + hy;
  p.line(3, [20, 16 + by], [x - 1, y + 1], 4);
  p.ellipse(3, x, y, 4, 3.5);
  p.rect(2, x - 3, y - 3, 5, 2);
  // quloq
  p.polygon(2, [
    [x - 3, y - 2],
    [x - 1, y - 7],
    [x + 1, y - 2],
  ]);
  // tumshuq, oq jag', burun
  p.rect(3, x + 2, y, 4, 2);
  p.rect(4, x + 1, y + 2, 4, 1);
  p.rect(1, x + 6, y, 1, 1);
  if (f.pant) {
    // og'iz ochiq, sovuqda bug' chiqadi
    p.rect(1, x + 2, y + 3, 3, 1);
    p.rect(4, x + 6, y + 4, 2, 1);
    p.rect(4, x + 7, y + 2, 1, 1);
  }
  // muz ko'k ko'z
  p.rect(f.blink ? 1 : 5, x, y - 1, 1, 1);
}

/** Bo'ri yiqilishi: yon tomonga cho'kadi, so'ng yonboshlab yotadi. */
function wolfFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    wolf(p, { by: 4, hy: 8, hx: 1, tail: 5, legs: [-3, -3, 3, 3], blink: true });
    return;
  }
  const y = frame === 1 ? 23 : 25;
  // yonboshlab yotibdi: oyoqlar yon tomonga cho'zilgan
  p.line(2, [9, y], [4, y + 3], 3);
  p.ellipse(2, 15, y, 9, frame === 1 ? 4 : 3);
  p.ellipse(3, 15, y + 1, 8, frame === 1 ? 3 : 2);
  p.line(3, [12, y + 2], [10, 29], 2);
  p.line(3, [19, y + 2], [22, 29], 2);
  p.ellipse(3, 25, y + 2, 4, 3);
  p.rect(2, 22, y - 1, 4, 2);
  p.rect(4, 27, y + 3, 3, 1);
  p.rect(1, 25, y + 1, 1, 1);
}

/** Qor Malikasi: oqish-ko'k ko'ylak, muz toj, qo'lida muz tayoq (uchi qo'lga nisbatan). */
function queen(p: Pixels, pose: Pose, staffTop: Point, glow: boolean) {
  const { bob: b, lean: l } = pose;
  const fl = pose.leftFoot[0] - 12,
    fr = pose.rightFoot[0] - 20;
  // muz tayoq (gavda orqasida)
  const [hx, hy] = pose.hand;
  const top: Point = [hx + staffTop[0], hy + staffTop[1]];
  p.line(4, [hx, hy + 4], top, 1);
  // keng ko'ylak, etagi oyoq bilan chayqaladi
  p.polygon(3, [
    [12 + l, 12 + b],
    [20 + l, 12 + b],
    [25 + fr, 28],
    [7 + fl, 28],
  ]);
  p.line(2, [14 + l, 16 + b], [11 + fl, 27], 1);
  p.line(2, [18 + l, 16 + b], [21 + fr, 27], 1);
  p.rect(4, 8 + fl, 27, 17 + fr - fl, 2);
  // ko'ylak yuqorisi va kamar
  p.rect(2, 13 + l, 12 + b, 6, 4);
  p.rect(5, 13 + l, 16 + b, 6, 1);
  // qo'llar
  p.line(3, [13 + l, 13 + b], pose.otherHand, 2);
  p.line(3, [19 + l, 13 + b], pose.hand, 2);
  p.rect(4, pose.otherHand[0] - 1, pose.otherHand[1] - 1, 2, 2);
  p.rect(4, hx - 1, hy - 1, 3, 3);
  // tayoq uchidagi muz kristall
  const [tx, ty] = top;
  p.polygon(5, [
    [tx, ty - 3],
    [tx + 2, ty],
    [tx, ty + 3],
    [tx - 2, ty],
  ]);
  if (glow) p.rect(4, tx - 1, ty - 1, 2, 2);
  else p.rect(4, tx, ty, 1, 1);
  // bosh: oq yuz, to'q ko'k soch, muz toj
  p.rect(2, 12 + l, 6 + b, 8, 7);
  p.ellipse(4, 16 + l, 9.5 + b, 3, 3.5);
  p.rect(1, 14 + l, 9 + b, 1, 1);
  p.rect(1, 17 + l, 9 + b, 1, 1);
  p.rect(5, 13 + l, 4 + b, 7, 2);
  p.rect(5, 13 + l, 2 + b, 1, 2);
  p.rect(5, 16 + l, 1 + b, 1, 3);
  p.rect(5, 19 + l, 2 + b, 1, 2);
}

function queenFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    // tiz cho'kdi, tayoq qo'ldan tushmoqda
    queen(p, { ...poses.hurt[0]!, bob: 4, lean: -2 }, [6, 1], false);
    return;
  }
  if (frame === 1) {
    // muzga aylanib cho'kmoqda
    p.polygon(3, [
      [10, 18],
      [20, 18],
      [27, 28],
      [4, 28],
    ]);
    p.rect(4, 5, 27, 22, 2);
    p.ellipse(4, 14, 16, 3, 3);
    p.rect(2, 11, 13, 7, 3);
    p.rect(5, 12, 11, 6, 2);
    p.line(4, [20, 24], [29, 27], 1);
    return;
  }
  // muz ko'lmak, ustida toj qolgan
  p.ellipse(3, 16, 27, 13, 3);
  p.ellipse(4, 13, 27, 5, 1.5);
  p.rect(5, 18, 23, 7, 2);
  p.rect(5, 18, 21, 1, 2);
  p.rect(5, 21, 20, 1, 3);
  p.rect(5, 24, 21, 1, 2);
  p.line(4, [4, 29], [12, 29], 1);
}

// ---------------- Ovchi ----------------

/** Ovchi kamoni: hand — ushlagan qo'l, draw — ip tortilgan nuqta (null — tortilmagan). */
function huntBow(p: Pixels, hand: Point, draw: Point | null, arrow: boolean) {
  const [hx, hy] = hand;
  const top: Point = [hx - 2, hy - 7],
    bot: Point = [hx - 2, hy + 7];
  // egilgan yog'och yelkalar
  p.line(4, top, [hx, hy - 4], 1);
  p.line(4, [hx, hy - 4], [hx + 1, hy], 1);
  p.line(4, [hx + 1, hy], [hx, hy + 4], 1);
  p.line(4, [hx, hy + 4], bot, 1);
  // ip
  if (draw) {
    p.line(5, top, draw, 1);
    p.line(5, draw, bot, 1);
  } else p.line(5, top, bot, 1);
  if (arrow) {
    // o'q: dastasi, uchi va pati
    const from = draw ?? ([hx - 3, hy] as Point);
    p.line(4, from, [hx + 5, hy], 1);
    p.rect(1, hx + 5, hy - 1, 2, 3);
    p.rect(5, from[0] - 1, from[1] - 1, 2, 1);
    p.rect(5, from[0] - 1, from[1] + 1, 2, 1);
  }
  // dasta (qo'l ushlagan joy)
  p.rect(4, hx - 1, hy - 1, 3, 3);
}

/** Ovchi kamoni osmonga qaratilgan (super): dir — o'q yo'nalishi, pull — ip qancha tortilgan (px). */
function huntBowSky(p: Pixels, hand: Point, dir: Point, pull: number, arrow: boolean) {
  const l = Math.hypot(dir[0], dir[1]) || 1;
  const ux = dir[0] / l,
    uy = dir[1] / l;
  // yelkalar o'qqa tik: uchlari biroz orqaga egilgan
  const nx = -uy,
    ny = ux;
  const P = (a: number, b: number): Point => [
    Math.round(hand[0] + nx * a - ux * b),
    Math.round(hand[1] + ny * a - uy * b),
  ];
  const top = P(7, 2),
    bot = P(-7, 2);
  p.line(4, top, P(4, 0), 1);
  p.line(4, P(4, 0), P(0, -1), 1);
  p.line(4, P(0, -1), P(-4, 0), 1);
  p.line(4, P(-4, 0), bot, 1);
  const draw = P(0, pull);
  if (pull > 0) {
    p.line(5, top, draw, 1);
    p.line(5, draw, bot, 1);
  } else p.line(5, top, bot, 1);
  if (arrow) {
    p.line(4, draw, P(0, -5), 1);
    const tip = P(0, -6);
    p.rect(1, tip[0], tip[1], 1, 1);
    p.rect(5, draw[0], draw[1], 1, 1);
  }
  p.rect(4, hand[0] - 1, hand[1] - 1, 2, 2);
}

/**
 * Ovchining hujum kadrlari: 0 — o'qni qo'ydi, 1 — to'liq tortdi, 2 — qo'yib yubordi.
 * 3..5 — O'N O'Q OVI super kadrlari (HUNTER_SUPER_FRAME): kamon osmonga qaratilgan — tortilmoqda,
 * to'liq tortilgan, qo'yib yuborilgan. Oddiy hujum kadrlari o'zgarmaydi.
 */
const hunterShots: readonly {
  hand: Point;
  draw: Point | null;
  arrow: boolean;
  other: Point;
  sky?: { dir: Point; pull: number };
}[] = [
  { hand: [25, 15], draw: [20, 15], arrow: true, other: [20, 15] },
  { hand: [26, 14], draw: [16, 14], arrow: true, other: [16, 14] },
  { hand: [26, 15], draw: null, arrow: false, other: [14, 18] },
  { hand: [22, 6], draw: null, arrow: true, other: [19, 10], sky: { dir: [1, -2], pull: 3 } },
  { hand: [22, 5], draw: null, arrow: true, other: [18, 12], sky: { dir: [1, -2], pull: 6 } },
  { hand: [22, 5], draw: null, arrow: false, other: [13, 15], sky: { dir: [1, -2], pull: 0 } },
];

/** O'N O'Q OVI super kadrlari ("attack" holatida — Player.superFrame) */
export const HUNTER_SUPER_FRAME = { aim: 3, full: 4, loose: 5 } as const;

/**
 * Ovchi: 2 — to'q yashil shim va kapyushon ichi, 3 — yashil plash va kapyushon,
 * 4 — jigarrang charm (kamon, o'qdon, kamar, etik), 5 — teri va o'q patlari.
 */
function hunter(p: Pixels, pose: Pose, back: boolean, shot: (typeof hunterShots)[number] | null) {
  const { bob: b, lean: l } = pose;
  const hand = shot ? shot.hand : pose.hand;
  const other = shot ? shot.other : pose.otherHand;
  // orqadagi o'qdon (chap yelka orqasida), patlari yelkadan chiqib turadi
  p.line(4, [10 + l, 9 + b], [13 + l, 19 + b], 3);
  p.rect(5, 8 + l, 7 + b, 2, 2);
  p.rect(5, 11 + l, 6 + b, 1, 2);
  // oyoqlar va etiklar
  p.line(2, [13, 20 + b], pose.leftFoot, 3);
  p.line(2, [19, 20 + b], pose.rightFoot, 3);
  p.rect(4, pose.leftFoot[0] - 2, pose.leftFoot[1] - 1, 5, 2);
  p.rect(4, pose.rightFoot[0] - 2, pose.rightFoot[1] - 1, 5, 2);
  // orqa qo'l (ipni tortadi)
  p.line(3, [12 + l, 14 + b], other, 2);
  // plash: yelkadan tizzagacha, etagi tishli
  p.polygon(3, [
    [11 + l, 12 + b],
    [21 + l, 12 + b],
    [23, 23 + b],
    [9, 23 + b],
  ]);
  // tishli etak yurganda tebranadi
  for (let x = 10; x < 23; x += 3) p.rect(2, Math.max(9, Math.min(21, x + SWAY)), 23 + b, 2, 1);
  if (!back) {
    // old tomonda to'q yashil kamzul va kamar
    p.polygon(2, [
      [14 + l, 13 + b],
      [18 + l, 13 + b],
      [19, 22 + b],
      [13, 22 + b],
    ]);
    p.rect(4, 12 + l, 18 + b, 9, 1);
    p.rect(5, 16 + l, 18 + b, 1, 1);
  } else {
    // orqadan: o'qdon tasmasi plash ustida
    p.line(4, [12 + l, 13 + b], [20 + l, 20 + b], 1);
  }
  // orqa qo'l kafti
  p.rect(5, other[0] - 1, other[1] - 1, 2, 2);
  // kapyushon: uchli, yelkaga tushadi
  p.polygon(3, [
    [10 + l, 13 + b],
    [11 + l, 6 + b],
    [14 + l, 3 + b],
    [18 + l, 2 + b],
    [21 + l, 5 + b],
    [22 + l, 13 + b],
  ]);
  if (!back) {
    // kapyushon ichidagi soya va yuz
    p.rect(2, 13 + l, 6 + b, 7, 6);
    p.rect(5, 14 + l, 8 + b, 5, 4);
    p.rect(1, 15 + l, 9 + b, 1, 1);
    p.rect(1, 18 + l, 9 + b, 1, 1);
    p.rect(2, 14 + l, 8 + b, 5, 1);
  } else {
    p.rect(2, 15 + l, 5 + b, 2, 7);
  }
  // old qo'l va kamon
  p.line(3, [20 + l, 14 + b], hand, 2);
  if (shot?.sky) huntBowSky(p, hand, shot.sky.dir, shot.sky.pull, shot.arrow);
  else huntBow(p, hand, shot ? shot.draw : null, shot ? shot.arrow : false);
  p.rect(5, hand[0], hand[1], 1, 1);
}

/** Ovchining yiqilishi: tiz cho'kadi, yonboshlaydi, kamoni yerda qoladi. */
function hunterFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    hunter(p, { ...poses.hurt[0]!, bob: 4, lean: -2 }, false, null);
    return;
  }
  if (frame === 1) {
    p.line(2, [15, 24], [24, 28], 3);
    p.polygon(3, [
      [8, 16],
      [16, 17],
      [21, 25],
      [16, 28],
      [8, 24],
    ]);
    p.polygon(3, [
      [4, 15],
      [6, 10],
      [11, 11],
      [12, 17],
    ]);
    p.rect(5, 7, 13, 3, 2);
    p.rect(1, 8, 13, 1, 1);
    p.line(4, [20, 16], [28, 22], 1);
    p.line(5, [21, 15], [27, 23], 1);
    return;
  }
  // yerda yotibdi: plash yoyilgan, yonida kamon
  p.rect(3, 9, 24, 14, 5);
  p.rect(2, 9, 28, 14, 1);
  p.polygon(3, [
    [3, 23],
    [6, 21],
    [10, 23],
    [9, 28],
    [3, 28],
  ]);
  p.rect(5, 5, 24, 3, 2);
  p.rect(1, 6, 24, 1, 1);
  p.line(2, [22, 27], [28, 28], 2);
  p.line(4, [11, 19], [27, 21], 1);
  p.line(5, [12, 20], [26, 22], 1);
}

// ---------------- Mergan ----------------

/**
 * Chaqmoqtoshli to'pponcha: hand — ushlagan qo'l, dir — stvol yo'nalishi (birlik vektor emas),
 * flash — o'q chiqqan kadr (og'izda uchqun), smoke — stvol ustida tutun.
 */
function flintlock(p: Pixels, hand: Point, dir: Point, flash: boolean, smoke: boolean) {
  const [hx, hy] = hand;
  const l = Math.hypot(dir[0], dir[1]) || 1;
  const ux = dir[0] / l,
    uy = dir[1] / l;
  // dasta qo'l ichida; mis-jez stvol qo'ldan oldinga chiqadi, ostida soya chizig'i
  const mx = Math.round(hx + ux * 5),
    my = Math.round(hy - 1 + uy * 5);
  p.line(1, [hx + 1, hy], [mx, my + 1], 1);
  p.line(5, [hx + 1, hy - 1], [mx, my], 1);
  // chaqmoqtosh tepkisi va tepki halqasi
  p.rect(1, hx, hy - 2, 1, 1);
  p.rect(1, hx + 1, hy + 1, 1, 1);
  if (flash) {
    // og'izdagi uchqun: mis o'zak, qizil nurlar
    p.rect(5, mx + 1, my - 1, 1, 3);
    p.rect(5, mx + 2, my, 1, 1);
    p.rect(4, mx + 3, my, 1, 1);
    p.rect(4, mx + 2, my - 2, 1, 1);
    p.rect(4, mx + 2, my + 2, 1, 1);
  }
  if (smoke) {
    // stvoldan burama bo'lib ko'tarilayotgan porox tutuni
    p.rect(2, mx + 1, my - 2, 1, 1);
    p.rect(2, mx + 2, my - 4, 1, 1);
    p.rect(2, mx + 1, my - 6, 1, 1);
  }
}

/** Keng qirrali qora shlyapa: (x, y) — qirraning chap-yuqorisi; qirra uchlari biroz qayrilgan. */
function cowboyHat(p: Pixels, x: number, y: number) {
  p.rect(2, x, y, 16, 2);
  p.rect(2, x, y - 1, 1, 1);
  p.rect(2, x + 15, y - 1, 1, 1);
  // toj: o'rtasi botiq (ikki do'nglik)
  p.rect(2, x + 4, y - 4, 8, 4);
  p.rect(2, x + 5, y - 5, 2, 1);
  p.rect(2, x + 9, y - 5, 2, 1);
  // mis to'qali tasma
  p.rect(1, x + 4, y - 1, 8, 1);
  p.rect(5, x + 7, y - 1, 2, 1);
}

/** Merganning hujum kadrlari: 0 — nishonga oldi, 1 — otdi (tepki, uchqun), 2 — qurolni qaytardi. */
const gunnerShots: readonly {
  hand: Point;
  dir: Point;
  flash: boolean;
  smoke: boolean;
  other: Point;
}[] = [
  { hand: [24, 15], dir: [1, 0], flash: false, smoke: false, other: [11, 19] },
  { hand: [23, 14], dir: [3, -1], flash: true, smoke: false, other: [11, 19] },
  { hand: [24, 17], dir: [3, 1], flash: false, smoke: true, other: [10, 19] },
  // CHEKSIZ O'Q super kadrlari (GUNNER_SUPER_FRAME): to'pponcha tepaga, ikkinchi qo'l barabanni aylantiradi
  { hand: [22, 7], dir: [1, -3], flash: false, smoke: false, other: [12, 18] },
  { hand: [22, 7], dir: [1, -3], flash: false, smoke: false, other: [20, 9] },
];

/** CHEKSIZ O'Q super kadrlari ("attack" holatida — Player.superFrame) */
export const GUNNER_SUPER_FRAME = { up: 3, spin: 4 } as const;

/** Plash etagining chayqalishi (px): yurishda kadrdan kadrga o'zgaradi. */
const COAT_SWAY: Record<"idle" | "walk" | "attack" | "hurt", readonly number[]> = {
  idle: [0, 0],
  walk: [1, 0, -1, 0],
  attack: [0, -1, 0],
  hurt: [-1],
};

/**
 * Mergan: 2 — porox-qora shlyapa, shim va kamzul, 3 — uzun jigarrang plash va etik,
 * 4 — qizil bo'yinbog', 5 — mis-jez to'pponcha, to'qa va shpora, oftobda qoraygan yuz va qo'llar.
 */
function gunner(
  p: Pixels,
  pose: Pose,
  back: boolean,
  shot: (typeof gunnerShots)[number] | null,
  sway = 0,
  hat = true,
) {
  const { bob: b, lean: l } = pose;
  const hand = shot ? shot.hand : pose.hand;
  const other = shot ? shot.other : pose.otherHand;
  // oyoqlar: qora shim, jigarrang etik, tovonda mis shpora
  p.line(2, [13, 20 + b], pose.leftFoot, 3);
  p.line(2, [19, 20 + b], pose.rightFoot, 3);
  for (const [fx, fy] of [pose.leftFoot, pose.rightFoot]) {
    p.rect(3, fx - 2, fy - 1, 5, 2);
    p.rect(5, fx - 3, fy, 1, 1);
  }
  // orqa qo'l
  p.line(3, [12 + l, 14 + b], other, 3);
  p.rect(5, other[0] - 1, other[1] - 1, 2, 2);
  // uzun plash: yelkadan tizzagacha kengayadi, etagi chayqaladi
  p.polygon(3, [
    [10 + l, 12 + b],
    [22 + l, 12 + b],
    [23 + sway, 25 + b],
    [9 + sway, 25 + b],
  ]);
  if (!back) {
    // old tomonda ochiq plash: qora kamzul, kamar va mis to'qa
    p.polygon(2, [
      [15 + l, 13 + b],
      [17 + l, 13 + b],
      [18 + sway, 25 + b],
      [14 + sway, 25 + b],
    ]);
    p.rect(1, 14 + l, 19 + b, 4, 1);
    p.rect(5, 15 + l, 19 + b, 2, 1);
    // plash yoqasidagi mis tugmalar
    p.rect(5, 13 + l, 15 + b, 1, 1);
    p.rect(5, 19 + l, 15 + b, 1, 1);
  } else {
    // orqadan: plash choki va etakdagi kesik
    p.rect(2, 16 + l, 15 + b, 1, 6);
    p.rect(2, 16 + sway, 21 + b, 1, 4);
  }
  // etak hoshiyasi
  p.rect(2, 9 + sway, 25 + b, 15, 1);
  // bo'yinbog': oldda uchburchak bo'lib ko'krakka tushadi, orqada tuguni ko'rinadi
  p.rect(4, 13 + l, 12 + b, 7, 1);
  if (!back) {
    p.rect(4, 14 + l, 13 + b, 5, 1);
    p.rect(4, 15 + l, 14 + b, 3, 1);
    p.rect(4, 16 + l, 15 + b, 1, 1);
  } else {
    p.rect(4, 15 + l, 13 + b, 3, 2);
    p.rect(4, 14 + l, 15 + b, 1, 1);
    p.rect(4, 18 + l, 15 + b, 1, 1);
  }
  // bosh: shlyapa soyasidagi qoraygan yuz, ko'zlar va mo'ylov (orqadan — qora soch va bo'yin)
  if (back) {
    p.rect(2, 13 + l, 9 + b, 6, 2);
    p.rect(5, 14 + l, 11 + b, 4, 1);
  } else {
    p.rect(5, 13 + l, 9 + b, 6, 3);
    p.rect(2, 13 + l, 9 + b, 6, 1);
    p.rect(1, 14 + l, 10 + b, 1, 1);
    p.rect(1, 17 + l, 10 + b, 1, 1);
    p.rect(2, 15 + l, 11 + b, 2, 1);
  }
  if (hat) cowboyHat(p, 8 + l, 7 + b);
  // old qo'l va to'pponcha (tinch turganda stvol oldinga-pastga qaraydi)
  p.line(3, [21 + l, 14 + b], hand, 3);
  const dir: Point = shot ? shot.dir : [3, 1];
  p.rect(5, hand[0] - 1, hand[1] - 1, 2, 2);
  flintlock(p, hand, dir, shot?.flash ?? false, shot?.smoke ?? false);
}

/** Merganning yiqilishi: tiz cho'kadi, shlyapasi uchib ketadi, yerda plashi yoyilib yotadi. */
function gunnerFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    gunner(p, { ...poses.hurt[0]!, bob: 4, lean: -2 }, false, null, -1, false);
    // shlyapa boshdan uchib ketmoqda
    p.rect(2, 2, 6, 11, 2);
    p.rect(2, 4, 3, 6, 3);
    p.rect(1, 4, 5, 6, 1);
    return;
  }
  if (frame === 1) {
    // yonboshlab qulamoqda: plash, oyoqlar va yerga tushayotgan to'pponcha
    p.line(2, [16, 24], [25, 28], 3);
    p.rect(3, 24, 27, 4, 2);
    p.polygon(3, [
      [8, 16],
      [16, 17],
      [21, 25],
      [16, 28],
      [8, 24],
    ]);
    p.rect(4, 7, 15, 4, 2);
    p.rect(5, 4, 12, 4, 3);
    p.rect(2, 4, 12, 4, 1);
    p.rect(1, 5, 13, 1, 1);
    p.rect(2, 6, 14, 2, 1);
    p.rect(2, 2, 22, 9, 2);
    p.rect(2, 4, 20, 5, 2);
    p.line(5, [22, 18], [27, 20], 1);
    p.rect(3, 21, 17, 2, 2);
    return;
  }
  // yerda yotibdi: plash yoyilgan, yonida shlyapa va to'pponcha
  p.rect(3, 9, 24, 14, 5);
  p.rect(2, 9, 28, 14, 1);
  p.line(2, [22, 27], [27, 27], 2);
  p.rect(3, 26, 26, 3, 3);
  p.rect(4, 7, 24, 3, 3);
  p.rect(5, 4, 24, 3, 3);
  p.rect(2, 3, 24, 1, 3);
  p.rect(1, 5, 25, 2, 1);
  p.rect(2, 1, 19, 10, 2);
  p.rect(2, 3, 16, 6, 3);
  p.rect(1, 3, 18, 6, 1);
  p.line(5, [14, 21], [20, 21], 1);
  p.rect(3, 12, 21, 2, 2);
}

// ---------------- Paladin: ulkan ikki qo'lli qilich, qalqonsiz ----------------

/** Paladin to'ri: 32x32 tana o'rtada, ulkan qilich chetga chiqib chiziladi (vizual — to'qnashuvdan mustaqil). */
export const PALADIN_GRID = 80;
const PALADIN_OFF = (PALADIN_GRID - 32) / 2;

/** Qilich holati: dasta (qo'l) va uchi tana koordinatalarida; glow — tig' porlaydi (zaryad/tayyorgarlik). */
interface Greatsword {
  hand: Point;
  tip: Point;
  glow?: boolean;
  /** Porlash uchqunlarining ikkinchi holati (miltillash kadri) */
  alt?: boolean;
  /** Qilich boshi uzra: old qo'l dubulg'a ortidan o'tadi (yuz to'silmaydi) */
  over?: boolean;
}

/**
 * Har kadr uchun qilich: turganda yelkada (uchi orqaga-yuqoriga), yurganda yelkada chayqaladi,
 * hujumda — boshi uzra ko'tarish, porlab turish, oldinga pastga urish (uchi ~54 px — zarba yo'lagi
 * oxiri) va qaytarish.
 */
export const PALADIN_SWORD: Record<"idle" | "walk" | "attack" | "hurt", readonly Greatsword[]> = {
  idle: [
    { hand: [21, 18], tip: [-7, 1] },
    { hand: [21, 19], tip: [-7, 3] },
  ],
  walk: [
    { hand: [21, 18], tip: [-7, -1] },
    { hand: [21, 17], tip: [-6, 3] },
    { hand: [22, 18], tip: [-7, 1] },
    { hand: [21, 19], tip: [-6, 6] },
  ],
  attack: [
    { hand: [20, 8], tip: [-4, -14], glow: true },
    { hand: [20, -1], tip: [19, -19], glow: true },
    { hand: [25, 19], tip: [52, 27] },
    { hand: [24, 21], tip: [49, 30] },
    // 4, 5 — devor yonida: qilich tik tushib yerga sanchiladi (xona/ekran chetidan chiqmaydi)
    { hand: [24, 18], tip: [37, 34] },
    { hand: [23, 20], tip: [35, 35] },
    // 6..10 — SUPER (ILOHIY HUKM): qilichni ikki qo'llab sekin osmonga ko'tarish (6, 7), boshi uzra
    // tik ushlab turish — tig' porlaydi, ikki kadr miltillaydi (8, 9) va yerga sanchish (10)
    { hand: [20, 12], tip: [34, -15] },
    { hand: [21, 0], tip: [24, -21], glow: true, over: true },
    { hand: [16, -4], tip: [16, -22], glow: true, over: true },
    { hand: [16, -4], tip: [16, -22], glow: true, alt: true, over: true },
    { hand: [22, 8], tip: [25, 31], glow: true },
  ],
  hurt: [{ hand: [20, 20], tip: [-5, 8] }],
};

/** Paladin pozalari: og'ir qadam (bob kattaroq), hujumda 4 kadr. */
const paladinPoses: Record<"idle" | "walk" | "attack" | "hurt", readonly Pose[]> = {
  idle: poses.idle,
  walk: [
    { ...poses.walk[0]!, bob: 1 },
    { ...poses.walk[1]!, bob: -1 },
    { ...poses.walk[2]!, bob: 1 },
    { ...poses.walk[3]!, bob: 2 },
  ],
  attack: [
    { ...poses.attack[0]!, bob: -1, lean: -1 },
    { ...poses.attack[0]!, bob: -2, lean: -2, leftFoot: [10, 28], rightFoot: [21, 27] },
    { ...poses.attack[1]!, bob: 2, lean: 2 },
    { ...poses.attack[2]!, bob: 1, lean: 1 },
    { ...poses.attack[1]!, bob: 2, lean: 2 },
    { ...poses.attack[2]!, bob: 1, lean: 1 },
    // SUPER: ko'tarish (oyoqlar kengayadi), boshi uzra (oyoq uchida cho'zilgan), yerga sanchish (cho'kkan)
    { ...poses.attack[0]!, bob: 0, lean: -1, leftFoot: [11, 28], rightFoot: [21, 28] },
    { ...poses.attack[0]!, bob: -1, lean: -1, leftFoot: [10, 28], rightFoot: [22, 28] },
    { ...poses.attack[0]!, bob: -2, lean: 0, leftFoot: [10, 28], rightFoot: [22, 28] },
    { ...poses.attack[0]!, bob: -2, lean: 0, leftFoot: [10, 28], rightFoot: [22, 28] },
    { ...poses.attack[1]!, bob: 3, lean: 1, leftFoot: [10, 28], rightFoot: [21, 28] },
  ],
  hurt: poses.hurt,
};

/** SUPER kadrlari ("attack" holatida): ko'tarish, boshi uzra (ikki miltillash kadri), yerga sanchish */
export const PALADIN_SUPER_FRAME = { raise1: 6, raise2: 7, up: 8, upAlt: 9, plant: 10 } as const;

/**
 * SUPER kadrlarida qilich uchining joyi — sprite markaziga nisbatan (o'ngga qaraganda; chapga
 * qaraganda x teskari). Effektlar (uchdagi quyosh, yerdagi yoriq) shu nuqtadan chiqadi.
 */
export function paladinSwordTip(frame: number): Point {
  const s = PALADIN_SWORD.attack[frame] ?? PALADIN_SWORD.attack[0]!;
  const b = paladinPoses.attack[frame]?.bob ?? 0;
  return [s.tip[0] - 16, s.tip[1] - 16 + (frame === PALADIN_SUPER_FRAME.plant ? 0 : b)];
}

/**
 * Ikki qo'lli ulkan qilich: kumush tig' (o'rtasida oq yaltiroq; porlaganda — oq nur, oltin ariqcha),
 * oltin ko'ndalang, charm dasta va oltin boldoq.
 */
function greatsword(p: Pixels, s: Greatsword) {
  const [hx, hy] = s.hand,
    [tx, ty] = s.tip;
  const dx = tx - hx,
    dy = ty - hy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len,
    uy = dy / len;
  const nx = -uy,
    ny = ux;
  // dasta qo'ldan orqaga (ikki qo'l sig'adi) va oltin boldoq
  const pommel: Point = [Math.round(hx - ux * 5), Math.round(hy - uy * 5)];
  p.line(2, s.hand, pommel, 2);
  p.rect(3, pommel[0] - 1, pommel[1] - 1, 3, 3);
  // tig': ko'ndalangdan uchigacha, qalin (3 px), uchi toraygan
  const base: Point = [Math.round(hx + ux * 3), Math.round(hy + uy * 3)];
  const near: Point = [Math.round(tx - ux * 3), Math.round(ty - uy * 3)];
  p.line(1, base, s.tip, 5);
  p.line(s.glow ? 5 : 4, base, near, 3);
  p.line(s.glow ? 5 : 4, near, s.tip, 1);
  // tig' o'rtasidagi yaltiroq qirra (kumushda oq, porlaganda oltin ariqcha)
  p.line(
    s.glow ? 3 : 5,
    [Math.round(hx + ux * 6), Math.round(hy + uy * 6)],
    [Math.round(hx + ux * 14), Math.round(hy + uy * 14)],
    1,
  );
  // keng oltin ko'ndalang
  p.line(
    3,
    [Math.round(base[0] - nx * 4), Math.round(base[1] - ny * 4)],
    [Math.round(base[0] + nx * 4), Math.round(base[1] + ny * 4)],
    2,
  );
  if (s.glow) {
    // porlash: tig' atrofida oq-oltin uchqunlar (muqaddas nur); alt — miltillashning ikkinchi kadri
    for (const [i, k] of (s.alt ? [0.2, 0.5, 0.8] : [0.35, 0.65, 0.95]).entries()) {
      const cx = Math.round(hx + dx * k),
        cy = Math.round(hy + dy * k);
      const c = i % 2 ? 3 : 5;
      p.rect(c, cx + Math.round(nx * 3), cy + Math.round(ny * 3), 1, 1);
      p.rect(c, cx - Math.round(nx * 3), cy - Math.round(ny * 3), 1, 1);
    }
  }
}

/**
 * Paladin: 2 — to'q oltin-bronza (soyalar, kamar, qo'lqop, dasta), 3 — oltin plastinka zirh, dubulg'a
 * va quyosh belgisi, 4 — kumush tig', 5 — oq ustki kiyim va zirhdagi yaltiroq (muqaddas nur).
 */
function paladin(p: Pixels, pose: Pose, back: boolean, s: Greatsword) {
  const { bob: b, lean: l } = pose;
  // og'ir zirhli oyoqlar: tizzada yaltiroq, temir etik
  p.line(3, [13, 21 + b], pose.leftFoot, 4);
  p.line(3, [19, 21 + b], pose.rightFoot, 4);
  for (const [fx, fy] of [pose.leftFoot, pose.rightFoot]) p.rect(2, fx - 3, fy - 1, 6, 2);
  p.rect(5, 12, 24 + Math.round(b / 2), 2, 1);
  p.rect(5, 18, 24 + Math.round(b / 2), 2, 1);
  // ikki qo'l bitta dastada: old qo'l ko'ndalang yonida, orqa qo'l undan 3 px boldoq tomonda
  const grip = s.hand;
  const gl = Math.hypot(s.tip[0] - grip[0], s.tip[1] - grip[1]) || 1;
  const back2: Point = [
    Math.round(grip[0] - ((s.tip[0] - grip[0]) / gl) * 3),
    Math.round(grip[1] - ((s.tip[1] - grip[1]) / gl) * 3),
  ];
  p.line(2, [10 + l, 14 + b], back2, 4);
  // keng plastinka ko'krak
  p.polygon(3, [
    [9 + l, 12 + b],
    [23 + l, 12 + b],
    [22, 23 + b],
    [10, 23 + b],
  ]);
  p.rect(5, 11 + l, 13 + b, 2, 6);
  // oq ustki kiyim (tabard) tizzagacha; oldda oltin quyosh
  p.polygon(5, [
    [12 + l, 13 + b],
    [20 + l, 13 + b],
    [21, 26 + b],
    [11, 26 + b],
  ]);
  p.rect(2, 11, 21 + b, 11, 2);
  p.rect(3, 15, 21 + b, 2, 2);
  if (!back) {
    p.ellipse(3, 16.5 + l, 17.5 + b, 2.2, 2.2);
    p.rect(3, 16 + l, 13 + b, 1, 1);
    p.rect(3, 16 + l, 20 + b, 1, 1);
    p.rect(3, 13 + l, 17 + b, 1, 1);
    p.rect(3, 19 + l, 17 + b, 1, 1);
  } else p.rect(3, 16 + l, 15 + b, 1, 6);
  // etak hoshiyasi (tabard etagi tebranadi)
  p.rect(3, 11 + SWAY, 25 + b, 11, 1);
  // orqa yelkalik
  p.ellipse(3, 9 + l, 13 + b, 3.5, 2.6);
  p.rect(5, 8 + l, 11 + b, 3, 1);
  // ulkan qilich (yelkada — tana va boshdan oldin, uchi orqada)
  greatsword(p, s);
  // boshi uzra ko'tarilganda old qo'l ham dubulg'adan oldin chiziladi — yuz ochiq qoladi
  if (s.over) p.line(3, [22 + l, 14 + b], grip, 4);
  // dubulg'a bosh o'rnida: tana bilan birga siljiydi (lean, bob), kuchli egilishda o'zi ham egiladi
  paladinHelm(p, 12 + l, 1 + b, back, l >= 2 ? 1 : l <= -2 ? -1 : 0);
  // old qo'l va ikkala qo'lqop dastada
  if (!s.over) p.line(3, [22 + l, 14 + b], grip, 4);
  p.rect(2, grip[0] - 1, grip[1] - 1, 3, 3);
  p.rect(2, back2[0] - 1, back2[1] - 1, 3, 3);
  // old yelkalik
  p.ellipse(3, 23 + l, 13 + b, 3.5, 2.6);
  p.rect(5, 22 + l, 11 + b, 3, 1);
}

/**
 * Paladin dubulg'asi — tekis tepali silindr "chelak" (great helm), BOSH o'lchamida: 9x9 (boshqa
 * qahramonlarning boshi kabi), x..x+8, y..y+8, o'rtasi x+4. Yuqorida tekis qopqoq (yorug') va
 * choki, peshonada uch tishli toj, yuzda qalin qorong'i "T" tirqish, yonoqlarda nafas teshikchalari;
 * yorug'lik chapdan, o'ng cheti soyada. Ostida ingichka bo'yin halqasi (gorjet) — dubulg'a yelka
 * zirhiga shu orqali tutashadi, yelkalar ochiq qoladi. tilt — tana egilganda dubulg'a ham egiladi:
 * yuqori yarmi 1 px oldinga (+1) yoki orqaga (−1) siljiydi. Orqadan — tirqishsiz, tik chok.
 */
function paladinHelm(p: Pixels, x: number, y: number, back: boolean, tilt = 0) {
  // r-qatorda x+a..x+b (yuqori 4 qator egilish bo'yicha siljiydi)
  const row = (c: number, a: number, b: number, r: number, h = 1) => {
    for (let i = r; i < r + h; i++) p.rect(c, x + a + (i < 4 ? tilt : 0), y + i, b - a + 1, 1);
  };
  // bo'yin halqasi (gorjet): dubulg'a ostida ingichka, yoqa bo'lib ko'krak zirhiga yoyiladi
  p.rect(2, x + 2, y + 9, 5, 1);
  p.rect(3, x + 3, y + 9, 1, 1);
  p.rect(3, x + 1, y + 10, 7, 1);
  p.rect(5, x + 2, y + 10, 2, 1);
  // silindr: tekis qopqoq (yorug'), choki, chapda yaltiroq tasma, o'ngda soya, pastda hoshiya
  row(3, 0, 8, 0, 9);
  row(5, 0, 6, 0);
  row(2, 0, 8, 1);
  row(5, 1, 1, 2, 6);
  row(2, 8, 8, 1, 7);
  row(2, 0, 8, 8);
  if (back) {
    // orqa: tirqishsiz, o'rtada parchinli tik chok
    row(2, 4, 4, 2, 6);
    row(5, 4, 4, 3);
    return;
  }
  // uch tishli toj (peshonada, tirqish ustida)
  row(5, 2, 2, 2);
  row(5, 4, 4, 2);
  row(5, 6, 6, 2);
  row(5, 2, 6, 3);
  // qalin "T" tirqish: ikki qatorli ko'z tirqishi va o'rtadan pastga 3 px kenglikdagi tirqish
  row(1, 1, 7, 4, 2);
  row(1, 3, 5, 6, 2);
  // nafas teshikchalari: ikki yonoqda
  row(2, 1, 1, 7);
  row(1, 7, 7, 7);
}

/**
 * Yiqilgan dubulg'a: yonboshlab yotgan silindr — tekis tepasi chapda (x), yuzi tomoshabinga,
 * "T" tirqish 90° burilgan (ko'z tirqishi tik, ostki tirqish o'ngga — bo'yin tomonga), o'ngida
 * bo'yin halqasi.
 */
function paladinHelmLying(p: Pixels, x: number, y: number, w: number, h: number) {
  p.rect(3, x, y, w, h);
  p.rect(5, x, y, 1, h);
  p.rect(2, x + 1, y, 1, h);
  p.rect(5, x + 2, y, w - 3, 1);
  p.rect(2, x + 2, y + h - 1, w - 2, 1);
  p.rect(2, x + w - 1, y, 1, h);
  const mid = y + Math.floor(h / 2);
  p.rect(1, x + 3, y + 1, 2, h - 2);
  p.rect(1, x + 5, mid - 1, w - 6, 3);
  // bo'yin halqasi: dubulg'a ostida (o'ngda), tanaga tutashadi
  p.rect(2, x + w, mid - 1, 1, 3);
}

/** Paladinning yiqilishi: tiz cho'kadi va qilich qo'ldan tushadi, so'ng yerda yotadi, qilich yonida. */
function paladinFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    paladin(
      p,
      { ...poses.hurt[0]!, bob: 4, lean: -2, leftFoot: [11, 28], rightFoot: [22, 28] },
      false,
      { hand: [22, 23], tip: [46, 4] },
    );
    return;
  }
  // qilich yerda: tig' tekis yotibdi
  greatsword(p, { hand: [30, 28], tip: [58, 29] });
  if (frame === 1) {
    // yonboshlab qulamoqda: zirhli tana, dubulg'a, oq tabard
    p.polygon(3, [
      [6, 15],
      [16, 16],
      [22, 25],
      [16, 28],
      [6, 24],
    ]);
    p.polygon(5, [
      [9, 18],
      [15, 18],
      [19, 25],
      [11, 26],
    ]);
    p.ellipse(3, 13.5, 21.5, 1.8, 1.8);
    p.line(3, [17, 25], [27, 28], 4);
    p.rect(2, 26, 27, 3, 2);
    // dubulg'a bo'yin halqasi va yoqa orqali yelkaga tutashgan
    p.rect(3, 11, 11, 2, 5);
    paladinHelmLying(p, 1, 7, 9, 8);
    return;
  }
  // yerda yotibdi: zirh va tabard yoyilgan, dubulg'a chetda
  p.rect(3, 8, 23, 16, 6);
  p.rect(5, 9, 23, 11, 5);
  p.ellipse(3, 14.5, 25.5, 1.8, 1.8);
  p.rect(5, 8, 23, 16, 1);
  p.rect(2, 22, 27, 4, 2);
  paladinHelmLying(p, 0, 22, 7, 7);
}

/** Paladin kadri: tana 32x32 da chiziladi, PALADIN_GRID to'rning o'rtasiga siljitiladi. */
function paladinPixels(state: AnimState, frame: number, back: boolean, sub = 0) {
  const p = new Pixels(PALADIN_GRID);
  p.ox = p.oy = PALADIN_OFF;
  if (state === "death") paladinFallen(p, Math.min(2, Math.max(0, frame)));
  else {
    const pose = heroPose(paladinPoses, state, frame, sub);
    const list = PALADIN_SWORD[state];
    let s = list[frame] ?? list[0]!;
    if (sub && (state === "idle" || state === "walk")) {
      // yelkadagi qilich ham oraliq holatda
      const next = list[(frame + 1) % list.length]!;
      s = { hand: midPoint(s.hand, next.hand), tip: midPoint(s.tip, next.tip) };
    }
    paladin(p, pose, back, s);
  }
  return p.outlined();
}

// ---------------- Samuray qiz: katana, uzun soch dumi, kimono ----------------

/**
 * Samuray to'ri: 32x32 tana o'rtada, katana va shamolda uchgan soch dumi chetga chiqib chiziladi
 * (vizual — to'qnashuvdan mustaqil). Anime ilhomidagi yagona qahramon: katta bosh, porlovchi ko'zlar.
 */
export const SAMURAI_GRID = 48;
const SAMURAI_OFF = (SAMURAI_GRID - 32) / 2;

/** Samurayning "attack" holatidagi maxsus kadrlar (Player.render tanlaydi) */
export const SAMURAI_FRAME = {
  /** 0..2 — oddiy kesish (sug'urish, kesish, qaytish); 3..5 — komboning keng 3-zarbasi */
  wide: 3,
  /** IAI zaryadi: katana qinda, qo'l dastada, oyoqlar keng */
  charge: 6,
  /** IAI kesishi: cho'zilgan hamla */
  iai: 7,
  /** katanani qinga qaytarish */
  sheathe: 8,
  /** parry: katana tik */
  parry: 9,
  /** dash: tanasi egilgan */
  dash: 10,
} as const;

/**
 * MING KESIM super kadrlari ("attack" holatida): diqqat (ko'zlar yumuq, qo'l dastada, katana qinda),
 * shamolda (soch va obi hilpiraydi), so'ng katanani SEKIN qinga qaytarish: tig' uzun → yarmi →
 * deyarli kirdi (8) → "chik" (yana diqqat kadri).
 */
export const SAMURAI_SUPER_FRAME = {
  focus: 11,
  focusWind: 12,
  sheatheLong: 13,
  sheatheHalf: 14,
  sheatheEnd: 8,
} as const;

/** Bitta kadr pozasi (tana koordinatalarida) */
interface SamuraiFrame {
  bob: number;
  lean: number;
  /** tiz bukilishi: gavda shuncha pasayadi */
  low?: number;
  lf: Point;
  rf: Point;
  /** katana qo'li va ikkinchi qo'l */
  hand: Point;
  off: Point;
  /** tig' uchi; null — katana qinda (belda) */
  blade: Point | null;
  /** soch dumi: o'rtasi va uchi (bog'ichga nisbatan) */
  tail: readonly [Point, Point];
  /** kamar (obi) uchining siljishi */
  sash: number;
  /** tig'da pushti yaltirash (kesish lahzasi, parry uchquni) */
  glint?: boolean;
  /** bosh egilgan (ko'zlar yumuq) */
  bow?: boolean;
  /** tizzada: hakama yerga yoyilgan */
  kneel?: boolean;
}

const SAM_IDLE: readonly SamuraiFrame[] = [
  {
    bob: 0,
    lean: 0,
    lf: [13, 27],
    rf: [19, 27],
    hand: [22, 20],
    off: [11, 19],
    blade: null,
    tail: [
      [-4, 4],
      [-6, 10],
    ],
    sash: 0,
  },
  {
    bob: 1,
    lean: 0,
    lf: [13, 27],
    rf: [19, 27],
    hand: [22, 21],
    off: [11, 20],
    blade: null,
    tail: [
      [-4, 5],
      [-5, 11],
    ],
    sash: 1,
  },
  {
    bob: 1,
    lean: 0,
    lf: [13, 27],
    rf: [19, 27],
    hand: [22, 21],
    off: [11, 20],
    blade: null,
    tail: [
      [-5, 4],
      [-7, 9],
    ],
    sash: 0,
  },
  {
    bob: 0,
    lean: 0,
    lf: [13, 27],
    rf: [19, 27],
    hand: [22, 20],
    off: [11, 19],
    blade: null,
    tail: [
      [-5, 3],
      [-8, 8],
    ],
    sash: -1,
  },
];

// yugurish: gavda oldinga egilgan, soch orqaga uchadi, katana qo'li orqada
const SAM_WALK: readonly SamuraiFrame[] = [
  {
    bob: 0,
    lean: 2,
    lf: [10, 27],
    rf: [22, 25],
    hand: [11, 18],
    off: [12, 20],
    blade: null,
    tail: [
      [-6, 1],
      [-11, 2],
    ],
    sash: -2,
  },
  {
    bob: -1,
    lean: 2,
    lf: [12, 27],
    rf: [20, 24],
    hand: [12, 19],
    off: [12, 19],
    blade: null,
    tail: [
      [-6, 0],
      [-11, 0],
    ],
    sash: -2,
  },
  {
    bob: 0,
    lean: 2,
    lf: [15, 26],
    rf: [18, 26],
    hand: [14, 20],
    off: [12, 20],
    blade: null,
    tail: [
      [-6, 1],
      [-10, 3],
    ],
    sash: -1,
  },
  {
    bob: 0,
    lean: 2,
    lf: [21, 25],
    rf: [11, 27],
    hand: [15, 20],
    off: [12, 20],
    blade: null,
    tail: [
      [-6, 2],
      [-11, 3],
    ],
    sash: -2,
  },
  {
    bob: -1,
    lean: 2,
    lf: [20, 24],
    rf: [13, 27],
    hand: [14, 19],
    off: [12, 19],
    blade: null,
    tail: [
      [-6, 0],
      [-11, -1],
    ],
    sash: -2,
  },
  {
    bob: 0,
    lean: 2,
    lf: [18, 26],
    rf: [15, 26],
    hand: [12, 19],
    off: [12, 20],
    blade: null,
    tail: [
      [-6, 1],
      [-10, 2],
    ],
    sash: -1,
  },
];

const SAM_ATTACK: readonly SamuraiFrame[] = [
  // 0 — sug'urish: qo'l dastada, tig'ning boshi qindan chiqdi
  {
    bob: 0,
    lean: -1,
    lf: [11, 27],
    rf: [20, 27],
    hand: [17, 18],
    off: [11, 20],
    blade: [13, 20],
    tail: [
      [-3, 5],
      [-4, 11],
    ],
    sash: 1,
  },
  // 1 — kesish: qo'l oldinga cho'zilgan, tig' yuqori-oldinga, yaltirash
  {
    bob: 1,
    lean: 2,
    lf: [10, 26],
    rf: [22, 28],
    hand: [25, 16],
    off: [12, 20],
    blade: [36, 9],
    tail: [
      [-6, 2],
      [-10, 5],
    ],
    sash: -2,
    glint: true,
  },
  // 2 — qaytish: tig' pastga-oldinga
  {
    bob: 0,
    lean: 1,
    lf: [11, 27],
    rf: [21, 27],
    hand: [24, 20],
    off: [12, 20],
    blade: [32, 26],
    tail: [
      [-5, 3],
      [-8, 8],
    ],
    sash: -1,
  },
  // 3 — keng zarba tayyorgarligi: tig' orqa yelka uzra
  {
    bob: -1,
    lean: -2,
    lf: [12, 27],
    rf: [19, 27],
    hand: [13, 13],
    off: [15, 15],
    blade: [2, 7],
    tail: [
      [-2, 6],
      [-1, 12],
    ],
    sash: 2,
  },
  // 4 — keng yoy: tig' gorizontal, gavda past
  {
    bob: 1,
    lean: 3,
    low: 1,
    lf: [9, 27],
    rf: [23, 27],
    hand: [26, 17],
    off: [13, 19],
    blade: [39, 18],
    tail: [
      [-7, 1],
      [-12, 3],
    ],
    sash: -3,
    glint: true,
  },
  // 5 — yoy oxiri
  {
    bob: 0,
    lean: 2,
    lf: [10, 27],
    rf: [22, 27],
    hand: [23, 21],
    off: [12, 20],
    blade: [30, 28],
    tail: [
      [-6, 3],
      [-9, 8],
    ],
    sash: -2,
  },
  // 6 — IAI zaryadi: past keng turish, qo'l dastada, katana qinda
  {
    bob: 0,
    lean: -1,
    low: 2,
    lf: [8, 27],
    rf: [23, 27],
    hand: [17, 19],
    off: [11, 21],
    blade: null,
    tail: [
      [-3, 5],
      [-3, 11],
    ],
    sash: 1,
  },
  // 7 — IAI kesishi: cho'zilgan hamla, soch gorizontal
  {
    bob: 0,
    lean: 4,
    low: 1,
    lf: [5, 27],
    rf: [25, 26],
    hand: [28, 15],
    off: [13, 20],
    blade: [39, 11],
    tail: [
      [-7, 0],
      [-14, 0],
    ],
    sash: -3,
    glint: true,
  },
  // 8 — qinga qaytarish: tik turadi, boshi egilgan, tig'ning oxiri ko'rinadi
  {
    bob: 0,
    lean: 0,
    lf: [13, 27],
    rf: [19, 27],
    hand: [18, 18],
    off: [11, 20],
    blade: [14, 20],
    tail: [
      [-4, 5],
      [-5, 11],
    ],
    sash: 0,
    bow: true,
  },
  // 9 — parry: katana tik, uchqun
  {
    bob: 0,
    lean: -1,
    lf: [11, 27],
    rf: [21, 27],
    hand: [22, 18],
    off: [20, 12],
    blade: [23, 2],
    tail: [
      [-4, 4],
      [-6, 9],
    ],
    sash: 1,
    glint: true,
  },
  // 10 — dash: tana oldinga egilgan, qo'llar orqada
  {
    bob: 0,
    lean: 4,
    low: 1,
    lf: [8, 26],
    rf: [17, 27],
    hand: [12, 17],
    off: [13, 20],
    blade: null,
    tail: [
      [-7, 0],
      [-13, 1],
    ],
    sash: -3,
  },
  // 11 — MING KESIM diqqati: tik, ko'zlar yumuq, qo'l katana dastasida, katana qinda
  {
    bob: 0,
    lean: 0,
    low: 1,
    lf: [11, 27],
    rf: [21, 27],
    hand: [16, 19],
    off: [12, 21],
    blade: null,
    tail: [
      [-4, 5],
      [-5, 11],
    ],
    sash: 0,
    bow: true,
  },
  // 12 — diqqat, shamolda: soch dumi va obi orqaga hilpiraydi
  {
    bob: 0,
    lean: 0,
    low: 1,
    lf: [11, 27],
    rf: [21, 27],
    hand: [16, 19],
    off: [12, 21],
    blade: null,
    tail: [
      [-6, 3],
      [-11, 6],
    ],
    sash: -2,
    bow: true,
  },
  // 13 — sekin qinga qaytarish: qo'l oldinda, tig'ning orqasi qin og'zida (uzun tig')
  {
    bob: 0,
    lean: 0,
    lf: [12, 27],
    rf: [20, 27],
    hand: [27, 17],
    off: [12, 20],
    blade: [13, 20],
    tail: [
      [-4, 5],
      [-6, 10],
    ],
    sash: 1,
  },
  // 14 — tig'ning yarmi qinga kirdi
  {
    bob: 0,
    lean: 0,
    lf: [12, 27],
    rf: [20, 27],
    hand: [22, 18],
    off: [12, 20],
    blade: [13, 20],
    tail: [
      [-4, 5],
      [-5, 11],
    ],
    sash: 0,
  },
];

const SAM_HURT: readonly SamuraiFrame[] = [
  {
    bob: 1,
    lean: -3,
    lf: [12, 28],
    rf: [21, 27],
    hand: [23, 15],
    off: [8, 16],
    blade: null,
    tail: [
      [2, 2],
      [6, 5],
    ],
    sash: 2,
  },
];

// yiqilish: tizzaga cho'kadi, katana yerga sanchiladi, boshi egiladi
const SAM_DEATH: readonly SamuraiFrame[] = [
  {
    bob: 1,
    lean: -1,
    low: 2,
    lf: [10, 27],
    rf: [21, 27],
    hand: [24, 16],
    off: [12, 20],
    blade: [26, 27],
    tail: [
      [-3, 5],
      [-3, 11],
    ],
    sash: 1,
  },
  {
    bob: 2,
    lean: 1,
    low: 4,
    kneel: true,
    lf: [10, 27],
    rf: [21, 27],
    hand: [25, 17],
    off: [24, 15],
    blade: [26, 27],
    tail: [
      [-2, 6],
      [-1, 11],
    ],
    sash: 0,
    bow: true,
  },
  {
    bob: 3,
    lean: 2,
    low: 5,
    kneel: true,
    lf: [10, 27],
    rf: [21, 27],
    hand: [25, 19],
    off: [24, 17],
    blade: [26, 27],
    tail: [
      [1, 6],
      [3, 10],
    ],
    sash: 0,
    bow: true,
  },
];

const SAM_FRAMES: Record<AnimState, readonly SamuraiFrame[]> = {
  idle: SAM_IDLE,
  walk: SAM_WALK,
  attack: SAM_ATTACK,
  hurt: SAM_HURT,
  death: SAM_DEATH,
};

/** Har holatdagi kadrlar soni (Animator va sinovlar uchun) */
export const SAMURAI_FRAMES: Record<AnimState, number> = {
  idle: SAM_IDLE.length,
  walk: SAM_WALK.length,
  attack: SAM_ATTACK.length,
  hurt: SAM_HURT.length,
  death: SAM_DEATH.length,
};

/**
 * Samuray qiz: 1 — siyoh (kontur va qora hakama), 2 — soch, qin va hakama burmalari, 3 — pushti kimono
 * va ko'zlar, 4 — qizil obi, soch bog'ichi va katana gardasi, 5 — teri, oq yoqa, paypoq va tig'.
 */
function samurai(p: Pixels, f: SamuraiFrame, back: boolean) {
  const low = f.low ?? 0;
  const b = f.bob + low;
  const l = f.lean;
  const hip = 20 + b;
  // bosh markazi: egilganda biroz oldinga va pastga
  const hx = 16 + l + (f.bow ? 1 : 0),
    hy = 9 + b + (f.bow ? 1 : 0);

  // soch dumi (orqadan qaraganda — kiyim ustida, shuning uchun keyin chiziladi)
  const tie: Point = back ? [hx, hy - 4] : [hx - 4, hy - 4];
  const mid: Point = [tie[0] + f.tail[0][0], tie[1] + f.tail[0][1]];
  const tip: Point = [tie[0] + f.tail[1][0], tie[1] + f.tail[1][1]];
  const ponytail = () => {
    p.line(2, tie, mid, 3);
    p.line(2, mid, tip, 2);
    p.rect(2, tip[0], tip[1], 1, 1);
    // qizil bog'ich
    p.rect(4, tie[0] - 1, tie[1], 2, 2);
  };
  if (!back) ponytail();

  // qin (saya) chap belda, orqaga-pastga qaragan
  const saya: Point = [12 + (back ? 6 : 0), hip - 1];
  const sayaEnd: Point = back ? [26, hip + 5] : [4, hip + 4];
  p.line(2, saya, sayaEnd, 2);
  p.rect(4, Math.round((saya[0] + sayaEnd[0]) / 2), Math.round((saya[1] + sayaEnd[1]) / 2), 1, 1);

  // hakama: keng qora shim, burmalari soch rangida; tizzada — yerga yoyilgan
  if (f.kneel) {
    p.polygon(1, [
      [10, hip],
      [22, hip],
      [26, 28],
      [7, 28],
    ]);
    p.rect(2, 13, hip + 1, 1, 27 - hip);
    p.rect(2, 19, hip + 1, 1, 27 - hip);
    p.rect(5, 6, 27, 3, 1);
  } else {
    p.line(1, [14, hip], f.lf, 5);
    p.line(1, [18, hip], f.rf, 5);
    p.rect(1, 12, hip, 9, 2);
    p.line(2, [14, hip + 1], [f.lf[0], f.lf[1] - 2], 1);
    p.line(2, [18, hip + 1], [f.rf[0], f.rf[1] - 2], 1);
    // oq paypoq (tabi)
    for (const [fx, fy] of [f.lf, f.rf]) p.rect(5, fx - 1, fy, 4, 1);
  }

  // yeng: yelkadan tirsakkacha pushti kimono, tirsakdan pastga oq ichki yeng
  const sleeve = (from: Point, to: Point) => {
    const mx = Math.round((from[0] + to[0]) / 2),
      my = Math.round((from[1] + to[1]) / 2);
    p.line(5, [mx, my], to, 3);
    p.line(3, from, [mx, my], 3);
  };
  // orqa qo'l — gavdadan oldin
  sleeve([13 + l, 14 + b], f.off);

  // kimono: pushti gavda, oq yoqa, qizil obi
  p.polygon(3, [
    [12 + l, 13 + b],
    [21 + l, 13 + b],
    [21, hip],
    [12, hip],
  ]);
  if (!back) {
    // oq ichki yoqa: keng "V"
    p.polygon(5, [
      [14 + l, 13 + b],
      [20 + l, 13 + b],
      [17 + l, 17 + b],
    ]);
    p.rect(3, 16 + l, 13 + b, 2, 1);
  } else {
    // orqadan: bo'yin va yoqa chizig'i
    p.rect(5, 15 + l, 13 + b, 3, 1);
  }
  p.rect(4, 12, hip - 2, 9, 2);
  if (back) {
    // katta bant (obi tuguni)
    p.rect(4, 13, hip - 4, 7, 4);
    p.rect(1, 16, hip - 3, 1, 2);
  }
  // obi uchi: belning orqa tomonidan osilib hilpiraydi
  const sx = (back ? 17 : 11) + (f.sash > 1 ? 1 : f.sash < -1 ? -1 : 0);
  p.rect(4, sx, hip, 1, 2);
  p.rect(4, sx + (f.sash > 0 ? 1 : f.sash < 0 ? -1 : 0), hip + 2, 1, 2);

  // qindagi katana dastasi (tig' sug'urilmagan bo'lsa)
  if (!f.blade && !back) {
    p.line(2, [13, hip - 1], [17, hip - 3], 1);
    p.rect(5, 13, hip - 1, 1, 1);
    p.rect(4, 15, hip - 2, 1, 1);
  }

  // bosh: soch massasi, yuz, kokil va ko'zlar
  if (back) {
    p.ellipse(2, hx + 0.5, hy, 5.2, 4.8);
    p.rect(2, hx - 3, hy + 3, 8, 2);
    // soch yaltirog'i
    p.rect(3, hx - 2, hy - 3, 2, 1);
  } else {
    // soch faqat tepada va yonlarda: iyak ostiga tushmaydi
    p.ellipse(2, hx + 0.5, hy, 5.2, 4.8, hy + 3);
    p.rect(5, hx - 2, hy - 1, 7, 4);
    p.rect(5, hx - 1, hy + 3, 5, 1);
    // kokil: peshonaga tushgan tutamlar
    p.rect(2, hx - 2, hy - 1, 1, 1);
    p.rect(2, hx + 1, hy - 1, 1, 1);
    p.rect(2, hx + 4, hy - 1, 2, 1);
    // yon tutam (quloq oldida) va soch yaltirog'i
    p.rect(2, hx - 3, hy + 2, 1, 3);
    p.rect(3, hx - 1, hy - 4, 2, 1);
    if (f.bow) {
      // ko'zlar yumuq
      p.rect(1, hx, hy + 1, 2, 1);
      p.rect(1, hx + 3, hy + 1, 2, 1);
    } else {
      // qat'iyatli ko'zlar: qosh (siyoh) va porlovchi pushti ko'z
      p.rect(1, hx - 1, hy, 2, 1);
      p.rect(1, hx + 3, hy, 2, 1);
      p.rect(3, hx, hy + 1, 1, 1);
      p.rect(3, hx + 3, hy + 1, 1, 1);
    }
  }
  if (back) ponytail();

  // old qo'l va katana
  sleeve([20 + l, 14 + b], f.hand);
  if (f.blade) {
    const [hx2, hy2] = f.hand;
    const dx = f.blade[0] - hx2,
      dy = f.blade[1] - hy2;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len,
      uy = dy / len;
    // dasta qo'ldan orqaga, qizil garda, oq tig'
    p.line(2, f.hand, [Math.round(hx2 - ux * 3), Math.round(hy2 - uy * 3)], 1);
    p.line(5, [Math.round(hx2 + ux * 2), Math.round(hy2 + uy * 2)], f.blade, 1);
    p.rect(4, Math.round(hx2 + ux), Math.round(hy2 + uy), 1, 1);
    if (f.glint) {
      // kesish izi: tig' bo'ylab pushti uchqunlar
      const nx = -uy,
        ny = ux;
      for (const k of [0.45, 0.75, 1]) {
        const gx = Math.round(hx2 + dx * k + nx * 2),
          gy = Math.round(hy2 + dy * k + ny * 2);
        p.rect(3, gx, gy, 1, 1);
      }
      p.rect(5, f.blade[0] + Math.round(nx * 2), f.blade[1] + Math.round(ny * 2), 1, 1);
    }
  }
  // qo'l (teri) va keng yeng uchi
  p.rect(5, f.hand[0] - 1, f.hand[1] - 1, 2, 2);
  p.rect(5, f.off[0] - 1, f.off[1] - 1, 2, 2);
}

/** Samuray kadri: tana 32x32 da chiziladi, SAMURAI_GRID to'rning o'rtasiga siljitiladi. */
function samuraiPixels(state: AnimState, frame: number, back: boolean) {
  const p = new Pixels(SAMURAI_GRID);
  p.ox = p.oy = SAMURAI_OFF;
  const list = SAM_FRAMES[state];
  samurai(p, list[frame] ?? list[0]!, back && state !== "death");
  return p.outlined();
}

// ---------------- 3-dunyo: Zulmat o'rmoni ----------------

interface SpiderFrame {
  /** tananing vertikal siljishi */
  by: number;
  /** oyoqlar chayqalishi */
  legs: number;
  /** old qismi ko'tarilgan (to'r otishga tayyorlanish) */
  rear?: number;
  /** to'r chiqdi */
  spit?: boolean;
  /** oyoqlar yig'ilgan */
  curl?: boolean;
}

const spiderFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly SpiderFrame[]> = {
  idle: [
    { by: 0, legs: 0 },
    { by: 1, legs: 1 },
  ],
  walk: [
    { by: 0, legs: 2 },
    { by: -1, legs: 0 },
    { by: 0, legs: -2 },
    { by: -1, legs: 1 },
  ],
  // 0 — old oyoqlar ko'tarildi, 1 — to'liq tik turdi, 2 — to'r otdi
  attack: [
    { by: -1, legs: 1, rear: 2 },
    { by: -2, legs: -1, rear: 4 },
    { by: 0, legs: 0, rear: 1, spit: true },
  ],
  hurt: [{ by: 1, legs: 0, curl: true }],
};

/** O'rmon o'rgimchagi: katta qorin, 8 ta bo'g'imli oyoq, qizil ko'zlar. */
function spider(p: Pixels, f: SpiderFrame) {
  const b = f.by,
    r = f.rear ?? 0;
  for (let i = 0; i < 4; i++) {
    const sw = i % 2 ? f.legs : -f.legs;
    // old oyoqlar ko'tariladi
    const lift = i === 0 ? r : i === 1 ? r >> 1 : 0;
    const hy = 16 + b + i * 2 - (i < 2 ? r >> 1 : 0);
    const knee = f.curl ? 6 : 4 - (i === 0 ? 1 : 0);
    const reach = f.curl ? 9 : 3;
    const foot = f.curl ? 21 + b + i : 18 + i * 3 + sw - lift;
    p.line(3, [13, hy], [knee, hy - 4 - lift + sw], 1);
    p.line(3, [knee, hy - 4 - lift + sw], [reach + (i === 3 ? 2 : 0), foot], 1);
    p.line(3, [19, hy], [32 - knee, hy - 4 - lift - sw], 1);
    p.line(3, [32 - knee, hy - 4 - lift - sw], [29 - reach - (i === 3 ? 2 : 0), foot - 2 * sw], 1);
  }
  // qorin: katta, ustida och naqsh
  p.ellipse(3, 16, 22 + b - (r >> 2), 6.5, 5.5);
  p.rect(4, 15, 19 + b - (r >> 2), 2, 5);
  p.rect(4, 13, 21 + b - (r >> 2), 6, 1);
  p.rect(2, 13, 25 + b - (r >> 2), 6, 1);
  // bosh-ko'krak va ko'zlar
  const hy = 14 + b - (r >> 1);
  p.ellipse(2, 16, hy, 4.5, 3.5);
  p.rect(5, 13, hy - 1, 2, 1);
  p.rect(5, 17, hy - 1, 2, 1);
  p.rect(5, 15, hy - 2, 1, 1);
  p.rect(5, 16, hy - 2, 1, 1);
  // jag'lar
  p.rect(4, 14, hy + 3, 1, 2);
  p.rect(4, 17, hy + 3, 1, 2);
  if (f.spit) {
    // to'r tolasi va to'r to'pi
    p.line(4, [16, hy + 4], [16, hy + 9], 1);
    p.rect(4, 14, 4, 5, 3);
    p.rect(4, 15, 3, 3, 5);
  }
}

function spiderFallen(p: Pixels, frame: number) {
  if (frame === 0) return spider(p, { by: 3, legs: 2, curl: true });
  // ag'darilib, oyoqlari tepaga
  const y = frame === 1 ? 20 : 24;
  for (let i = 0; i < 4; i++) {
    const h = frame === 1 ? 9 - i : 4 - (i >> 1);
    p.line(2, [12 + i, y - 2], [8 + i * 2, y - 2 - h], 1);
    p.line(2, [20 - i, y - 2], [24 - i * 2, y - 2 - h], 1);
  }
  p.ellipse(3, 16, y + 1, frame === 1 ? 6.5 : 7.5, frame === 1 ? 4.5 : 3);
  p.ellipse(2, 16, y - 1, 4, 2);
  p.rect(4, 13, y + 2, 6, 1);
}

interface ShroomFrame {
  /** qalpoq kengligi va balandligi qo'shimchasi */
  cap: number;
  ch: number;
  sway: number;
  /** zahar sochildi */
  puff?: boolean;
  squash?: boolean;
  blink?: boolean;
}

const shroomFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly ShroomFrame[]> = {
  idle: [
    { cap: 0, ch: 0, sway: 0 },
    { cap: 1, ch: 1, sway: 0, blink: true },
  ],
  walk: [
    { cap: 0, ch: 0, sway: -1 },
    { cap: 0, ch: -1, sway: 0 },
    { cap: 0, ch: 0, sway: 1 },
    { cap: 1, ch: 1, sway: 0 },
  ],
  // 0 — shishmoqda, 1 — juda shishdi, 2 — zahar sochdi (qalpoq yassilandi)
  attack: [
    { cap: 2, ch: -1, sway: 0 },
    { cap: 3, ch: -2, sway: 0 },
    { cap: -1, ch: 2, sway: 0, puff: true },
  ],
  hurt: [{ cap: 1, ch: 3, sway: 1, squash: true, blink: true }],
};

/** Zaharli qo'ziqorin: binafsha qalpoq, yashil dog'lar, oqish oyoqda jahldor ko'zlar. */
function shroom(p: Pixels, f: ShroomFrame) {
  const x = 16 + f.sway,
    top = 13 + f.ch;
  // oyoq
  p.rect(4, 12, top + 2, 8, 28 - top - 2);
  p.rect(2, 12, 27, 8, 1);
  p.rect(2, 18, top + 3, 2, 24 - top);
  // jahldor ko'zlar va og'iz
  if (f.blink) {
    p.rect(1, 13, top + 6, 2, 1);
    p.rect(1, 17, top + 6, 2, 1);
  } else {
    p.rect(1, 13, top + 5, 2, 2);
    p.rect(1, 17, top + 5, 2, 2);
    p.rect(1, 12, top + 4, 2, 1);
    p.rect(1, 18, top + 4, 2, 1);
  }
  p.rect(1, 15, top + 9, 2, 1);
  // qalpoq: gumbaz, ostida qoramtir chekka
  const rx = 10 + f.cap,
    ry = (f.squash ? 4 : 6) + (f.cap >> 1);
  p.ellipse(3, x, top + 1, rx, ry, top + 2);
  p.rect(2, x - rx + 1, top + 1, rx * 2 - 2, 2);
  // yashil zahar dog'lari
  p.rect(5, x - 6, top - 3, 3, 2);
  p.rect(5, x + 2, top - 4, 2, 2);
  p.rect(5, x - 1, top - 1, 2, 1);
  p.rect(5, x + 5, top - 1, 2, 1);
  if (f.puff) {
    // qalpoq ustidan yashil zahar uchqunlari
    for (const [dx, dy] of [
      [-9, -6],
      [-4, -9],
      [2, -10],
      [8, -7],
      [11, -3],
      [-12, -2],
    ] as const)
      p.rect(5, x + dx, top + dy, 2, 2);
  }
}

function shroomFallen(p: Pixels, frame: number) {
  if (frame === 0) return shroom(p, { cap: 2, ch: 5, sway: 2, squash: true, blink: true });
  // so'lib yerga yotdi
  const y = frame === 1 ? 23 : 26;
  p.rect(4, 8, y + 1, 12, 3);
  p.rect(2, 8, y + 3, 12, 1);
  p.ellipse(3, 21, y, frame === 1 ? 7 : 6, frame === 1 ? 4 : 2.5);
  p.rect(5, 19, y - 2, 2, 1);
  p.rect(5, 23, y - 1, 2, 1);
  p.rect(1, 11, y + 2, 2, 1);
}

interface TreantFrame {
  by: number;
  /** o'ng va chap qo'l (shox) uchlari */
  hand: Point;
  other: Point;
  /** oyoqlar (ildiz) uchining x siljishi */
  legs: readonly [number, number];
  /** barglar chayqalishi */
  leaf: number;
  glow?: boolean;
}

const treantFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly TreantFrame[]> = {
  idle: [
    { by: 0, hand: [26, 20], other: [6, 20], legs: [0, 0], leaf: 0 },
    { by: 1, hand: [26, 21], other: [6, 21], legs: [0, 0], leaf: 1 },
  ],
  walk: [
    { by: 0, hand: [27, 18], other: [6, 22], legs: [-2, 2], leaf: 0 },
    { by: -1, hand: [26, 20], other: [6, 20], legs: [0, 0], leaf: 1 },
    { by: 0, hand: [26, 22], other: [5, 18], legs: [2, -2], leaf: 0 },
    { by: -1, hand: [26, 20], other: [6, 20], legs: [1, -1], leaf: -1 },
  ],
  // 0 — shoxlar tepada, 1 — shoxlar yerga sanchildi, 2 — ildiz chiqdi (ko'zlar yonadi)
  attack: [
    { by: -1, hand: [27, 6], other: [5, 6], legs: [-1, 1], leaf: 1 },
    { by: 2, hand: [25, 29], other: [7, 29], legs: [-2, 2], leaf: -1 },
    { by: 1, hand: [28, 27], other: [4, 27], legs: [-2, 2], leaf: 0, glow: true },
  ],
  hurt: [{ by: 1, hand: [24, 13], other: [4, 23], legs: [1, 1], leaf: 2 }],
};

/** Daraxt odam: yo'g'on tana, shox qo'llar, ildiz oyoqlar, boshida barglar, sariq ko'zlar. */
function treant(p: Pixels, f: TreantFrame) {
  const b = f.by;
  // ildiz oyoqlar
  p.line(2, [13, 23 + b], [11 + f.legs[0], 29], 3);
  p.line(2, [19, 23 + b], [21 + f.legs[1], 29], 3);
  p.rect(2, 8 + f.legs[0], 28, 6, 2);
  p.rect(2, 19 + f.legs[1], 28, 6, 2);
  // shox qo'llar va barmoqlari
  const arm = (from: Point, to: Point) => {
    p.line(3, from, to, 2);
    p.line(2, to, [to[0] + (to[0] > 16 ? 2 : -2), to[1] + 2], 1);
    p.line(2, to, [to[0], to[1] + 3], 1);
  };
  arm([11, 13 + b], f.other);
  // tana: po'stloq, tik ariqchalar
  p.polygon(3, [
    [10, 9 + b],
    [22, 9 + b],
    [21, 25 + b],
    [11, 25 + b],
  ]);
  p.rect(2, 13, 12 + b, 1, 11);
  p.rect(2, 19, 14 + b, 1, 9);
  p.rect(2, 16, 19 + b, 1, 6);
  // yuz: chuqur ko'zlar va og'iz-kovak
  p.rect(1, 12, 12 + b, 3, 3);
  p.rect(1, 18, 12 + b, 3, 3);
  p.rect(5, 13, 13 + b, f.glow ? 2 : 1, f.glow ? 2 : 1);
  p.rect(5, 19, 13 + b, f.glow ? 2 : 1, f.glow ? 2 : 1);
  p.rect(1, 14, 17 + b, 4, 2);
  arm([21, 13 + b], f.hand);
  // boshidagi barglar
  const l = f.leaf;
  p.ellipse(4, 16 + l, 6 + b, 9, 4.5);
  p.ellipse(4, 9 + l, 8 + b, 3.5, 3);
  p.ellipse(4, 23 + l, 8 + b, 3.5, 3);
  p.rect(2, 11 + l, 5 + b, 2, 1);
  p.rect(2, 18 + l, 4 + b, 2, 1);
  p.rect(2, 22 + l, 7 + b, 1, 1);
}

function treantFallen(p: Pixels, frame: number) {
  if (frame === 0)
    return treant(p, {
      by: 3,
      hand: [26, 27],
      other: [5, 27],
      legs: [-3, 3],
      leaf: 3,
    });
  // yiqildi: yon tomonga yotgan to'nka
  const y = frame === 1 ? 20 : 24;
  p.rect(3, 5, y, 20, 6);
  p.rect(2, 5, y + 2, 20, 1);
  p.rect(2, 9, y + 4, 12, 1);
  p.ellipse(4, 26, y + 2, frame === 1 ? 4 : 3, frame === 1 ? 5 : 3);
  p.rect(1, 12, y + 1, 2, 2);
  p.line(3, [8, y], [6, y - 4], 1);
  if (frame === 2) p.rect(4, 15, y - 2, 2, 2);
}

interface OwlFrame {
  by: number;
  /** qanot ko'tarilishi: -1 pastda, 0 yig'iq, 2 tepada */
  wing: number;
  blink?: boolean;
  /** qanotlar yig'ilgan, oyoqlar oldinda (sho'ng'ish) */
  tuck?: boolean;
  talons?: boolean;
}

const owlFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly OwlFrame[]> = {
  idle: [
    { by: 0, wing: 0 },
    { by: 0, wing: 0, blink: true },
  ],
  // uchish: qanot qoqish
  walk: [
    { by: 0, wing: 2 },
    { by: -1, wing: 1 },
    { by: 0, wing: -1 },
    { by: 1, wing: 0 },
  ],
  // 0 — qanotlar yig'ildi, 1 — tirnoqlar oldinda, 2 — yerga qo'ndi (qanotlar yoyilgan)
  attack: [
    { by: -1, wing: 0, tuck: true },
    { by: 1, wing: 0, tuck: true, talons: true },
    { by: 2, wing: 1, talons: true },
  ],
  hurt: [{ by: 1, wing: -1, blink: true }],
};

/** Tungi boyo'g'li: quloq patlari, katta sariq ko'zlar, keng qanotlar. */
function owl(p: Pixels, f: OwlFrame) {
  const b = f.by;
  // qanotlar
  if (!f.tuck) {
    const w = f.wing;
    for (const side of [-1, 1]) {
      const sx = 16 + side * 5;
      p.polygon(2, [
        [sx, 14 + b],
        [16 + side * 15, 13 + b - w * 4],
        [16 + side * 14, 18 + b - w * 2],
        [16 + side * 9, 22 + b],
        [sx, 22 + b],
      ]);
      p.line(3, [16 + side * 8, 16 + b - w], [16 + side * 13, 15 + b - w * 3], 1);
    }
  }
  // tana va ko'krak
  p.ellipse(3, 16, 18 + b, 6, 7);
  p.ellipse(4, 16, 20 + b, 4, 4.5);
  p.rect(2, 14, 19 + b, 1, 1);
  p.rect(2, 17, 19 + b, 1, 1);
  p.rect(2, 15, 22 + b, 1, 1);
  p.rect(2, 18, 21 + b, 1, 1);
  if (f.tuck) {
    // qanotlar tanaga yopishgan
    p.rect(2, 9, 14 + b, 3, 9);
    p.rect(2, 20, 14 + b, 3, 9);
  }
  // oyoq va tirnoqlar
  const ty = f.talons ? 26 + b : 25 + b;
  p.rect(5, 13, ty, 2, f.talons ? 3 : 2);
  p.rect(5, 17, ty, 2, f.talons ? 3 : 2);
  if (f.talons) {
    p.rect(1, 12, ty + 3, 3, 1);
    p.rect(1, 17, ty + 3, 3, 1);
  }
  // bosh: quloq patlari, yuz gardishi, ko'zlar, tumshuq
  p.ellipse(3, 16, 10 + b, 6.5, 5);
  p.polygon(2, [
    [10, 8 + b],
    [11, 2 + b],
    [14, 6 + b],
  ]);
  p.polygon(2, [
    [22, 8 + b],
    [21, 2 + b],
    [18, 6 + b],
  ]);
  p.ellipse(4, 13, 10 + b, 3, 3);
  p.ellipse(4, 19, 10 + b, 3, 3);
  if (f.blink) {
    p.rect(2, 11, 10 + b, 4, 1);
    p.rect(2, 17, 10 + b, 4, 1);
  } else {
    p.rect(5, 12, 9 + b, 3, 3);
    p.rect(5, 18, 9 + b, 3, 3);
    p.rect(1, 13, 10 + b, 1, 1);
    p.rect(1, 19, 10 + b, 1, 1);
  }
  p.rect(2, 15, 12 + b, 2, 2);
}

function owlFallen(p: Pixels, frame: number) {
  if (frame === 0) return owl(p, { by: 3, wing: -1, blink: true });
  // patlar sochilib yotibdi
  const y = frame === 1 ? 21 : 25;
  p.polygon(2, [
    [4, y + 3],
    [12, y - 1],
    [20, y - 1],
    [28, y + 3],
    [16, y + 5],
  ]);
  p.ellipse(3, 16, y + 1, 5, frame === 1 ? 4 : 2.5);
  p.ellipse(3, 22, y - 1, 3.5, 3);
  p.rect(2, 21, y - 1, 3, 1);
  p.rect(4, 6, y - 5 + frame, 2, 1);
  p.rect(4, 25, y - 4 + frame, 1, 2);
}

/** O'rmon Shohi qo'llari: hujum kadrlarida alohida. */
const kingArms: readonly { hand: Point; other: Point }[] = [
  { hand: [29, 4], other: [3, 4] },
  { hand: [26, 29], other: [6, 29] },
  { hand: [30, 15], other: [2, 15] },
];

/**
 * O'rmon Shohi: keng po'stloq tana, shox toj (uchlarida nurli kurtaklar), mox soqol,
 * yashil-sariq nurli ko'zlar, ildiz oyoqlar.
 */
function forestKing(p: Pixels, pose: Pose, attackFrame: number | null) {
  const { bob: b, lean: l } = pose;
  const arms = attackFrame !== null ? kingArms[attackFrame]! : null;
  const hand = arms ? arms.hand : ([pose.hand[0] + 4, pose.hand[1]] as Point);
  const other = arms ? arms.other : ([pose.otherHand[0] - 4, pose.otherHand[1]] as Point);
  // ildiz oyoqlar
  p.line(2, [12, 22 + b], [pose.leftFoot[0] - 2, 29], 4);
  p.line(2, [20, 22 + b], [pose.rightFoot[0] + 2, 29], 4);
  p.rect(2, pose.leftFoot[0] - 7, 28, 8, 2);
  p.rect(2, pose.rightFoot[0] - 1, 28, 8, 2);
  // shox qo'llar
  const arm = (from: Point, to: Point) => {
    p.line(3, from, to, 3);
    p.line(2, to, [to[0] + (to[0] > 16 ? 2 : -2), to[1] - 2], 1);
    p.line(2, to, [to[0] + (to[0] > 16 ? 1 : -1), to[1] + 3], 1);
  };
  arm([9 + l, 13 + b], other);
  // tana
  p.polygon(3, [
    [8 + l, 9 + b],
    [24 + l, 9 + b],
    [23, 25 + b],
    [9, 25 + b],
  ]);
  p.rect(2, 11 + l, 12 + b, 1, 12);
  p.rect(2, 21 + l, 13 + b, 1, 11);
  p.rect(2, 16, 21 + b, 1, 4);
  // mox soqol
  p.polygon(4, [
    [11 + l, 15 + b],
    [21 + l, 15 + b],
    [19 + l, 21 + b],
    [16 + l, 23 + b],
    [13 + l, 21 + b],
  ]);
  p.rect(2, 14 + l, 18 + b, 1, 2);
  p.rect(2, 18 + l, 17 + b, 1, 3);
  // yuz: chuqur ko'z kosalari, nurli ko'zlar, og'iz
  p.rect(1, 11 + l, 11 + b, 4, 3);
  p.rect(1, 17 + l, 11 + b, 4, 3);
  const g = attackFrame === 2 ? 2 : 1;
  p.rect(5, 12 + l, 12 + b, g + 1, g);
  p.rect(5, 18 + l, 12 + b, g + 1, g);
  p.rect(1, 14 + l, 15 + b, 4, 1);
  arm([23 + l, 13 + b], hand);
  // shox toj: o'ng va chap shoxlar, uchlarida nurli kurtaklar
  for (const side of [-1, 1]) {
    const bx = 16 + l + side * 4;
    p.line(2, [bx, 9 + b], [bx + side * 3, 4 + b], 2);
    p.line(2, [bx + side * 3, 4 + b], [bx + side * 8, 1 + b], 1);
    p.line(2, [bx + side * 3, 4 + b], [bx + side * 2, 1 + b], 1);
    p.line(2, [bx + side * 6, 3 + b], [bx + side * 9, 5 + b], 1);
    p.rect(5, bx + side * 8, 1 + b, 1, 1);
    p.rect(5, bx + side * 2, 1 + b, 1, 1);
    p.rect(4, bx + side * 9 - 1, 5 + b, 2, 2);
  }
  // tepada barg tutami
  p.rect(4, 13 + l, 7 + b, 7, 2);
  p.rect(4, 15 + l, 6 + b, 3, 1);
}

function forestKingFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    // tiz cho'kdi, shoxlari osilib qoldi
    forestKing(p, { ...poses.hurt[0]!, bob: 4, lean: -2 }, 1);
    return;
  }
  if (frame === 1) {
    // qurib, to'nkaga aylanmoqda
    p.polygon(3, [
      [9, 16],
      [23, 16],
      [25, 29],
      [7, 29],
    ]);
    p.rect(2, 12, 18, 1, 10);
    p.rect(2, 19, 19, 1, 9);
    p.rect(1, 12, 20, 3, 2);
    p.rect(1, 18, 20, 3, 2);
    p.line(2, [10, 16], [5, 11], 1);
    p.line(2, [22, 16], [27, 10], 1);
    p.rect(4, 11, 15, 10, 2);
    return;
  }
  // to'nka, ustida nurli yangi nihol
  p.rect(3, 8, 23, 16, 7);
  p.rect(2, 8, 23, 16, 2);
  p.rect(2, 12, 26, 1, 3);
  p.rect(2, 19, 25, 1, 4);
  p.line(4, [16, 22], [16, 15], 1);
  p.rect(4, 13, 15, 3, 2);
  p.rect(4, 17, 14, 3, 2);
  p.rect(5, 16, 13, 1, 1);
}

// ---------------- Abadiyat olami: vodiy moblari, Xaroba Sardori va NPC'lar ----------------

/** To'ng'iz kadri (yon ko'rinish, o'ngga qaragan) */
interface BoarFrame {
  /** gavda va bosh balandligi */
  by: number;
  hy: number;
  hx?: number;
  /** oyoq uchlarining x siljishi: old-yaqin, old-uzoq, orqa-yaqin, orqa-uzoq */
  legs: readonly [number, number, number, number];
  /** old/orqa oyoq uchi balandligi */
  feet?: readonly [number, number];
  tail: number;
  /** jahl: qizil ko'z */
  angry?: boolean;
  blink?: boolean;
}

const boarFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly BoarFrame[]> = {
  idle: [
    { by: 0, hy: 0, legs: [0, 0, 0, 0], tail: 0 },
    { by: 1, hy: 1, legs: [0, 0, 0, 0], tail: 1 },
  ],
  walk: [
    { by: 0, hy: 0, legs: [2, -2, -2, 2], tail: 0 },
    { by: -1, hy: -1, legs: [0, 0, 0, 0], tail: 1 },
    { by: 0, hy: 0, legs: [-2, 2, 2, -2], tail: 0 },
    { by: 1, hy: 0, legs: [1, -1, -1, 1], tail: -1 },
  ],
  // 0 — tuyog'ini yerga uradi (ogohlantirish), 1 — tashlandi, 2 — sirpanib to'xtadi
  attack: [
    { by: 1, hy: 3, hx: -1, legs: [3, 0, 0, 0], feet: [24, 28], tail: 2, angry: true },
    { by: -1, hy: 1, hx: 2, legs: [5, 4, -5, -4], tail: -2, angry: true },
    { by: 0, hy: 2, hx: 1, legs: [-3, -2, 2, 1], tail: 1, angry: true },
  ],
  hurt: [{ by: 0, hy: -2, hx: -1, legs: [-1, -1, 1, 1], tail: 3, blink: true }],
};

function boar(p: Pixels, f: BoarFrame) {
  const { by, hy } = f;
  const hx = f.hx ?? 0;
  const [frontY, backY] = f.feet ?? [28, 28];
  // uzoqdagi oyoqlar to'qroq
  p.line(2, [21, 21 + by], [21 + f.legs[1], 28], 3);
  p.line(2, [10, 21 + by], [10 + f.legs[3], 28], 3);
  // ingichka buralgan dum
  p.line(2, [5, 16 + by], [3, 14 + by + f.tail], 1);
  p.rect(2, 2, 13 + by + f.tail, 2, 1);
  // gavda va ustidagi qo'pol yol
  p.ellipse(3, 15, 18 + by, 10, 6);
  p.ellipse(2, 14, 13 + by, 8, 2.6);
  p.rect(2, 8, 11 + by, 2, 2);
  p.rect(2, 12, 10 + by, 2, 2);
  p.rect(2, 16, 10 + by, 2, 2);
  // yaqin oyoqlar va tuyoqlar
  p.line(3, [19, 21 + by], [19 + f.legs[0], frontY], 3);
  p.line(3, [11, 21 + by], [11 + f.legs[2], backY], 3);
  p.rect(2, 18 + f.legs[0], frontY, 3, 1);
  p.rect(2, 10 + f.legs[2], backY, 3, 1);
  // bosh
  const x = 25 + hx,
    y = 17 + hy;
  p.ellipse(3, x, y, 4.5, 4);
  p.rect(2, x - 3, y - 4, 4, 2);
  p.polygon(2, [
    [x - 3, y - 3],
    [x - 2, y - 7],
    [x, y - 3],
  ]);
  // tumshuq, burun teshigi, qoziq tish
  p.rect(5, x + 3, y, 3, 3);
  p.rect(1, x + 5, y + 1, 1, 1);
  p.line(4, [x + 2, y + 3], [x + 4, y], 1);
  p.rect(f.blink ? 2 : f.angry ? 5 : 1, x + 1, y - 2, 1, 1);
}

/** To'ng'iz yiqilishi: cho'kadi, yonboshlaydi, oyoqlari yon tomonda. */
function boarFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    boar(p, { by: 3, hy: 6, hx: -1, legs: [-2, -2, 2, 2], tail: 4, blink: true });
    return;
  }
  const y = frame === 1 ? 21 : 24;
  p.line(2, [12, y + 3], [8, y + 7], 3);
  p.line(2, [20, y + 3], [24, y + 7], 3);
  p.ellipse(3, 15, y, 10, frame === 1 ? 5 : 4);
  p.ellipse(2, 14, y - 3, 8, 1.6);
  p.ellipse(3, 26, y + 1, 4, 3);
  p.rect(5, 29, y + 1, 2, 2);
  p.line(4, [28, y + 3], [30, y], 1);
  p.rect(2, 26, y - 1, 2, 1);
  if (frame === 2) p.line(3, [16, y + 3], [16, y + 7], 3);
}

/** Botqoq kalamushi kadri (yon ko'rinish) */
interface RatFrame {
  by: number;
  hx: number;
  hy: number;
  legs: readonly [number, number];
  tail: number;
  stretch?: number;
  bite?: boolean;
  blink?: boolean;
}

const ratFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly RatFrame[]> = {
  idle: [
    { by: 0, hx: 0, hy: 0, legs: [0, 0], tail: 0 },
    { by: 0, hx: 0, hy: -1, legs: [0, 0], tail: 2 },
  ],
  walk: [
    { by: 0, hx: 0, hy: 0, legs: [2, -2], tail: 1 },
    { by: -2, hx: 1, hy: -2, legs: [3, -3], tail: -1, stretch: 1 },
    { by: 0, hx: 0, hy: 0, legs: [-2, 2], tail: 2 },
    { by: 1, hx: -1, hy: 1, legs: [0, 0], tail: 0 },
  ],
  // 0 — cho'kdi, 1 — sakrab tishladi, 2 — qaytdi
  attack: [
    { by: 2, hx: -1, hy: 2, legs: [-1, 1], tail: 3 },
    { by: -2, hx: 3, hy: -1, legs: [4, -4], tail: -2, stretch: 2, bite: true },
    { by: 0, hx: 1, hy: 1, legs: [1, -1], tail: 1 },
  ],
  hurt: [{ by: -1, hx: -2, hy: -3, legs: [-1, 1], tail: 4, blink: true }],
};

function rat(p: Pixels, f: RatFrame) {
  const by = f.by,
    s = f.stretch ?? 0;
  // uzun pushti dum
  p.line(4, [8, 23 + by], [4, 24 + by], 1);
  p.line(4, [4, 24 + by], [2, 20 + by - f.tail], 1);
  // oyoqlar
  p.line(4, [11, 24 + by], [11 + f.legs[1], 28], 1);
  p.line(4, [18 + s, 24 + by], [18 + s + f.legs[0], 28], 1);
  // gavda
  p.ellipse(3, 14 + s / 2, 21 + by, 7 + s / 2, 4);
  p.ellipse(2, 13 + s / 2, 18 + by, 5, 1.5);
  // bosh: uchli tumshuq
  const x = 22 + s + f.hx,
    y = 20 + by + f.hy;
  p.polygon(3, [
    [x - 3, y - 3],
    [x + 2, y - 2],
    [x + 6, y + 1],
    [x + 2, y + 3],
    [x - 3, y + 3],
  ]);
  p.ellipse(4, x - 2, y - 4, 2, 2);
  p.rect(4, x + 6, y, 1, 1);
  if (f.bite) p.rect(4, x + 3, y + 3, 2, 1);
  p.rect(f.blink ? 2 : 5, x + 1, y - 1, 1, 1);
}

function ratFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    rat(p, { by: 2, hx: -1, hy: 3, legs: [-2, 2], tail: 5, blink: true });
    return;
  }
  const y = frame === 1 ? 24 : 26;
  p.line(4, [8, y], [2, y + (frame === 1 ? -3 : 1)], 1);
  p.ellipse(3, 14, y, 7, frame === 1 ? 3.5 : 2.5);
  p.ellipse(3, 22, y, 3.5, 2.5);
  p.line(4, [12, y + 2], [10, y + 4], 1);
  p.line(4, [17, y + 2], [19, y + 4], 1);
  p.rect(2, 22, y - 1, 1, 1);
}

/** Tosh askar: qalin oyoq-qo'llar, yelka toshlari, ko'z yorig'ida va ko'kragida runa nuri. */
const sentinelArms: readonly { hand: Point; other: Point; club: Point }[] = [
  // 0 — tosh to'qmoq bosh ustida (ogohlantirish)
  { hand: [21, 6], other: [12, 6], club: [17, 1] },
  // 1 — yerga urdi
  { hand: [24, 22], other: [20, 21], club: [29, 28] },
  // 2 — ko'tarilmoqda
  { hand: [23, 16], other: [11, 18], club: [28, 12] },
];

function sentinel(p: Pixels, pose: Pose, attackFrame: number | null) {
  const { bob: b, lean: l } = pose;
  p.line(2, [12, 21 + b], pose.leftFoot, 5);
  p.line(2, [20, 21 + b], pose.rightFoot, 5);
  p.rect(3, pose.leftFoot[0] - 3, pose.leftFoot[1], 6, 2);
  p.rect(3, pose.rightFoot[0] - 2, pose.rightFoot[1], 6, 2);
  // tana — tosh bloklar
  p.rect(2, 9 + l, 12 + b, 14, 11);
  p.rect(3, 10 + l, 13 + b, 12, 9);
  p.rect(4, 11 + l, 13 + b, 4, 3);
  p.rect(2, 15 + l, 16 + b, 6, 1);
  p.rect(5, 15 + l, 17 + b, 2, 2);
  const arm = attackFrame === null ? null : (sentinelArms[attackFrame] ?? sentinelArms[0]!);
  const hand = arm ? arm.hand : pose.hand,
    other = arm ? arm.other : pose.otherHand;
  p.line(2, [10 + l, 14 + b], other, 5);
  p.line(3, [22 + l, 14 + b], hand, 5);
  p.rect(4, other[0] - 1, other[1] - 1, 3, 3);
  // yelkadagi tosh plitalar
  p.rect(3, 6 + l, 11 + b, 6, 4);
  p.rect(3, 20 + l, 11 + b, 6, 4);
  p.rect(4, 7 + l, 11 + b, 3, 1);
  p.rect(4, 21 + l, 11 + b, 3, 1);
  // bosh: dubulg'asimon blok, ko'z yorig'i
  p.rect(2, 11 + l, 3 + b, 10, 9);
  p.rect(3, 12 + l, 4 + b, 8, 7);
  p.rect(4, 12 + l, 4 + b, 3, 2);
  p.rect(1, 12 + l, 7 + b, 8, 2);
  p.rect(5, 13 + l, 7 + b, 2, 1);
  p.rect(5, 17 + l, 7 + b, 2, 1);
  // tosh to'qmoq
  const club = arm ? arm.club : pose.tip;
  p.line(2, hand, club, 2);
  p.ellipse(3, club[0], club[1], 3, 3);
  p.rect(4, club[0] - 1, club[1] - 2, 2, 1);
}

function sentinelFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    sentinel(
      p,
      {
        bob: 4,
        lean: -2,
        leftFoot: [11, 28],
        rightFoot: [22, 28],
        hand: [24, 25],
        tip: [28, 28],
        otherHand: [7, 24],
      },
      null,
    );
    return;
  }
  // bo'laklarga sochilmoqda
  const spread = frame === 1 ? 2 : 5;
  p.rect(3, 9 - spread, 20, 7, 6);
  p.rect(2, 17 + spread, 21, 7, 5);
  p.rect(3, 12, 25, 6, 4);
  p.rect(4, 10 - spread, 20, 3, 1);
  p.rect(2, 4 - spread / 2, 26, 4, 3);
  p.rect(3, 24 + spread / 2, 26, 4, 3);
  if (frame === 1) p.rect(5, 14, 26, 2, 1);
  else p.rect(1, 14, 26, 2, 1);
}

/** Sarson ruh kadri (old ko'rinish, havoda suzadi) */
interface WispFrame {
  bob: number;
  sway: number;
  /** olov tilining balandligi */
  tall: number;
  /** yonidagi uchqunlar */
  spark: number;
  glow?: boolean;
  shut?: boolean;
}

const wispFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly WispFrame[]> = {
  idle: [
    { bob: 0, sway: -1, tall: 0, spark: 0 },
    { bob: 1, sway: 1, tall: 1, spark: 1 },
  ],
  walk: [
    { bob: 0, sway: -2, tall: 1, spark: 0 },
    { bob: -1, sway: 0, tall: 2, spark: 1 },
    { bob: 0, sway: 2, tall: 1, spark: 2 },
    { bob: 1, sway: 0, tall: 0, spark: 3 },
  ],
  // 0 — yig'ilmoqda, 1 — chaqnash, 2 — so'nish
  attack: [
    { bob: 1, sway: 0, tall: -1, spark: 4, glow: true },
    { bob: -1, sway: 0, tall: 4, spark: 5, glow: true },
    { bob: 0, sway: 1, tall: 2, spark: 2 },
  ],
  hurt: [{ bob: -2, sway: -3, tall: -1, spark: 0, shut: true }],
};

function wisp(p: Pixels, f: WispFrame) {
  const cx = 16 + f.sway / 2,
    cy = 18 + f.bob;
  const r = f.glow ? 7 : 6;
  // pastdagi tutun izlari
  p.line(2, [cx - 3, cy + 5], [cx - 4 - f.sway / 2, cy + 10], 2);
  p.line(2, [cx + 2, cy + 5], [cx + 3 - f.sway / 2, cy + 9], 1);
  // olov tanasi va tillari
  p.ellipse(2, cx, cy, r, r);
  p.polygon(2, [
    [cx - r, cy - 1],
    [cx - 3 + f.sway, cy - 10 - f.tall],
    [cx, cy - 5],
    [cx + 3 + f.sway, cy - 12 - f.tall],
    [cx + r, cy - 1],
  ]);
  p.ellipse(3, cx, cy + 1, r - 2, r - 2);
  p.polygon(3, [
    [cx - 3, cy - 1],
    [cx + 1 + f.sway, cy - 9 - f.tall],
    [cx + 3, cy - 1],
  ]);
  p.ellipse(f.glow ? 5 : 4, cx, cy + 1, f.glow ? 3.5 : 2.5, f.glow ? 3.5 : 2.5);
  // ko'zlar
  if (f.shut) {
    p.rect(1, cx - 3, cy, 2, 1);
    p.rect(1, cx + 1, cy, 2, 1);
  } else {
    p.rect(1, cx - 3, cy - 1, 1, 2);
    p.rect(1, cx + 2, cy - 1, 1, 2);
  }
  // uchqunlar
  const sparks: Point[] = [
    [cx - 9, cy - 6],
    [cx + 8, cy - 8],
    [cx - 7, cy + 4],
    [cx + 9, cy + 2],
    [cx - 10, cy - 1],
    [cx + 10, cy - 3],
  ];
  for (let i = 0; i < f.spark && i < sparks.length; i++) {
    const s = sparks[i]!;
    p.rect(i % 2 ? 4 : 5, s[0], s[1], 1, 1);
  }
}

function wispFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    wisp(p, { bob: 2, sway: 0, tall: -3, spark: 6, shut: true });
    return;
  }
  // tarqalib so'nmoqda
  const n = frame === 1 ? 10 : 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + frame;
    const d = frame === 1 ? 6 : 10;
    p.rect(i % 3 === 0 ? 4 : 3, 16 + Math.cos(a) * d, 18 + Math.sin(a) * d, 2, 2);
  }
  p.ellipse(frame === 1 ? 3 : 2, 16, 18, frame === 1 ? 3 : 1.5, frame === 1 ? 3 : 1.5);
}

/**
 * Sardorning og'ir qadami: chap va o'ng oyoq navbat bilan oldinga chiqadi (ko'tarilgan oyoq — 3px yuqorida).
 * Oyoq yerga tekkan kadrda tana 1px pastga tushadi, oyoq o'tayotganda ko'tariladi.
 * Har kadrda kamida bitta oyoq yerda (y = 28) — sprite soyadan uzilmaydi.
 */
const wardenWalk: readonly Pose[] = [
  {
    bob: 1,
    lean: 0,
    leftFoot: [9, 28],
    rightFoot: [22, 28],
    hand: [24, 19],
    tip: [27, 26],
    otherHand: [8, 21],
  },
  {
    bob: 0,
    lean: 0,
    leftFoot: [12, 28],
    rightFoot: [18, 25],
    hand: [23, 18],
    tip: [27, 25],
    otherHand: [9, 19],
  },
  {
    bob: 1,
    lean: 0,
    leftFoot: [10, 28],
    rightFoot: [23, 28],
    hand: [22, 20],
    tip: [26, 27],
    otherHand: [8, 17],
  },
  {
    bob: 0,
    lean: 0,
    leftFoot: [14, 25],
    rightFoot: [20, 28],
    hand: [24, 19],
    tip: [28, 26],
    otherHand: [9, 20],
  },
];

/** Xaroba Sardori: shoxli dubulg'a, keng yelkalar, ulkan qilich, ko'zlarida cho'g'. */
function warden(p: Pixels, pose: Pose, attackFrame: number | null) {
  const { bob: b, lean: l } = pose;
  // yirtiq plash (oyoqlar uning ustidan chiziladi — qadam aniq ko'rinadi)
  p.polygon(2, [
    [9 + l, 12 + b],
    [23 + l, 12 + b],
    [25, 24 + b],
    [21, 22 + b],
    [16, 24 + b],
    [11, 22 + b],
    [7, 24 + b],
  ]);
  p.line(2, [12, 21 + b], pose.leftFoot, 5);
  p.line(2, [20, 21 + b], pose.rightFoot, 5);
  p.line(3, [12, 22 + b], [pose.leftFoot[0], pose.leftFoot[1] - 1], 2);
  p.line(3, [20, 22 + b], [pose.rightFoot[0], pose.rightFoot[1] - 1], 2);
  p.rect(3, pose.leftFoot[0] - 3, pose.leftFoot[1], 6, 2);
  p.rect(3, pose.rightFoot[0] - 2, pose.rightFoot[1], 6, 2);
  p.rect(4, pose.leftFoot[0] - 3, pose.leftFoot[1], 6, 1);
  p.rect(4, pose.rightFoot[0] - 2, pose.rightFoot[1], 6, 1);
  // zirh
  p.polygon(3, [
    [10 + l, 12 + b],
    [22 + l, 12 + b],
    [21, 21 + b],
    [11, 21 + b],
  ]);
  p.rect(4, 15 + l, 13 + b, 2, 8);
  p.rect(2, 11 + l, 17 + b, 10, 1);
  p.rect(5, 15 + l, 15 + b, 2, 1);
  p.rect(4, 10, 20 + b, 12, 2);
  // qo'llar
  p.line(2, [10 + l, 14 + b], pose.otherHand, 4);
  p.line(3, [22 + l, 14 + b], pose.hand, 4);
  // yelka zirhlari (bronza hoshiya)
  p.polygon(3, [
    [5 + l, 15 + b],
    [7 + l, 10 + b],
    [13 + l, 10 + b],
    [12 + l, 15 + b],
  ]);
  p.polygon(3, [
    [19 + l, 15 + b],
    [19 + l, 10 + b],
    [25 + l, 10 + b],
    [27 + l, 15 + b],
  ]);
  p.rect(4, 7 + l, 10 + b, 6, 1);
  p.rect(4, 19 + l, 10 + b, 6, 1);
  // dubulg'a va shoxlar
  p.rect(2, 11 + l, 2 + b, 10, 9);
  p.rect(3, 12 + l, 3 + b, 8, 7);
  p.polygon(4, [
    [11 + l, 4 + b],
    [7 + l, 3 + b],
    [6 + l, 0 + b],
    [10 + l, 2 + b],
  ]);
  p.polygon(4, [
    [21 + l, 4 + b],
    [25 + l, 3 + b],
    [26 + l, 0 + b],
    [22 + l, 2 + b],
  ]);
  p.rect(1, 12 + l, 6 + b, 8, 2);
  p.rect(5, 13 + l, 6 + b, 2, 1);
  p.rect(5, 17 + l, 6 + b, 2, 1);
  p.rect(2, 15 + l, 8 + b, 2, 3);
  // ulkan qilich (hujumda bosh ustidan yerga tushadi): oddiy qilichdan uzunroq
  const [hx, hy] = pose.hand;
  const dx = (pose.tip[0] - hx) * 1.4,
    dy = (pose.tip[1] - hy) * 1.4,
    len = Math.hypot(dx, dy) || 1;
  const tx = hx + dx,
    ty = hy + dy;
  const nx = -dy / len,
    ny = dx / len;
  p.line(1, [hx, hy], [tx, ty], 5);
  p.line(3, [hx + dx * 0.15, hy + dy * 0.15], [tx, ty], 3);
  p.line(attackFrame === 1 ? 5 : 4, [hx + dx * 0.25, hy + dy * 0.25], [tx, ty], 1);
  p.line(
    4,
    [hx - nx * 4 + dx * 0.12, hy - ny * 4 + dy * 0.12],
    [hx + nx * 4 + dx * 0.12, hy + ny * 4 + dy * 0.12],
    2,
  );
  p.rect(4, hx - 1, hy - 1, 3, 3);
}

function wardenFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    warden(
      p,
      {
        bob: 5,
        lean: -3,
        leftFoot: [12, 28],
        rightFoot: [23, 28],
        hand: [23, 25],
        tip: [30, 29],
        otherHand: [7, 23],
      },
      null,
    );
    return;
  }
  // tizzalab, keyin parcha-parcha bo'lib yotadi
  const y = frame === 1 ? 20 : 24;
  p.line(1, [6, 29], [29, 27], 3);
  p.line(3, [8, 29], [28, 27], 1);
  p.polygon(2, [
    [8, y],
    [22, y],
    [25, 29],
    [5, 29],
  ]);
  p.rect(3, 10, y + 1, 10, frame === 1 ? 6 : 4);
  p.rect(2, 12, y - 8 + (frame === 2 ? 6 : 0), 9, 8);
  p.rect(3, 13, y - 7 + (frame === 2 ? 6 : 0), 7, 6);
  p.rect(frame === 1 ? 5 : 1, 14, y - 4 + (frame === 2 ? 6 : 0), 5, 1);
  p.rect(4, 4, y + 6, 4, 2);
  if (frame === 2) p.rect(4, 24, 27, 4, 2);
}

/** Qishloq oqsoqoli: uzun to'n, oq soqol, yog'och tayoq. */
function elder(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  // tayoq (orqada)
  p.line(2, [pose.hand[0] + 1, pose.hand[1] - 8], [pose.hand[0] + 2, 29], 2);
  p.rect(3, pose.hand[0], pose.hand[1] - 10, 3, 3);
  // to'n (oyoqlar etak ostidan ko'rinadi)
  p.rect(2, pose.leftFoot[0] - 2, pose.leftFoot[1], 4, 2);
  p.rect(2, pose.rightFoot[0] - 1, pose.rightFoot[1], 4, 2);
  p.polygon(3, [
    [11 + l, 12 + b],
    [21 + l, 12 + b],
    [23, 28],
    [9, 28],
  ]);
  p.polygon(2, [
    [15 + l, 13 + b],
    [17 + l, 13 + b],
    [18, 28],
    [14, 28],
  ]);
  p.rect(2, 10, 19 + b, 13, 2);
  // qo'llar (yeng)
  p.line(3, [11 + l, 14 + b], pose.otherHand, 3);
  p.line(3, [21 + l, 14 + b], pose.hand, 3);
  p.rect(5, pose.hand[0] - 1, pose.hand[1] - 1, 3, 2);
  p.rect(5, pose.otherHand[0] - 1, pose.otherHand[1] - 1, 2, 2);
  // bosh, salla, soqol
  p.ellipse(5, 16 + l, 8 + b, 4, 4);
  p.ellipse(4, 16 + l, 4 + b, 5, 2.5);
  p.rect(2, 12 + l, 5 + b, 9, 1);
  p.polygon(4, [
    [12 + l, 9 + b],
    [20 + l, 9 + b],
    [18 + l, 17 + b],
    [16 + l, 19 + b],
    [14 + l, 17 + b],
  ]);
  p.rect(1, 14 + l, 8 + b, 1, 1);
  p.rect(1, 18 + l, 8 + b, 1, 1);
  p.rect(5, 15 + l, 10 + b, 3, 1);
}

/** Savdogar: salla, qizil to'n, kamarda tangalar. */
function merchant(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  p.line(2, [13, 21 + b], pose.leftFoot, 4);
  p.line(2, [19, 21 + b], pose.rightFoot, 4);
  p.rect(1, pose.leftFoot[0] - 2, pose.leftFoot[1], 5, 2);
  p.rect(1, pose.rightFoot[0] - 2, pose.rightFoot[1], 5, 2);
  // semiz qorin, to'n
  p.ellipse(3, 16 + l, 17 + b, 7, 6);
  p.rect(2, 15 + l, 12 + b, 2, 11);
  p.rect(4, 9 + l, 19 + b, 14, 2);
  p.rect(1, 12 + l, 19 + b, 1, 1);
  p.rect(1, 19 + l, 19 + b, 1, 1);
  // qo'llar
  p.line(3, [10 + l, 14 + b], pose.otherHand, 3);
  p.line(3, [22 + l, 14 + b], pose.hand, 3);
  p.rect(5, pose.hand[0] - 1, pose.hand[1] - 1, 2, 2);
  p.rect(5, pose.otherHand[0] - 1, pose.otherHand[1] - 1, 2, 2);
  // qo'lida tanga (savdo)
  p.rect(4, pose.hand[0], pose.hand[1] - 3, 2, 2);
  // bosh, qora soqol, salla
  p.ellipse(5, 16 + l, 8 + b, 4, 4);
  p.polygon(1, [
    [12 + l, 9 + b],
    [20 + l, 9 + b],
    [18 + l, 13 + b],
    [14 + l, 13 + b],
  ]);
  p.rect(5, 15 + l, 10 + b, 3, 1);
  // katta o'ralgan salla, tepasida tugun, o'rtasida qizil tosh
  p.ellipse(4, 16 + l, 4 + b, 6.5, 3.5);
  p.ellipse(4, 16 + l, 1 + b, 3, 2);
  p.line(2, [10 + l, 5 + b], [22 + l, 3 + b], 1);
  p.rect(3, 15 + l, 4 + b, 2, 2);
  p.rect(1, 14 + l, 7 + b, 1, 1);
  p.rect(1, 18 + l, 7 + b, 1, 1);
}

/** Qari Mergan: eski keng shlyapa, oq mo'ylov va soqol, rangi o'chgan plash, eski miltiqqa suyangan. */
function oldGunner(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  const [hx, hy] = pose.hand;
  // eski miltiq hassa o'rnida: qo'ndoq yerda, stvol yuqorida, mis halqalar
  p.line(1, [hx + 2, hy - 12], [hx + 2, 23], 1);
  p.polygon(2, [
    [hx + 1, 22],
    [hx + 3, 22],
    [hx + 5, 29],
    [hx, 29],
  ]);
  p.rect(5, hx + 2, hy - 8, 1, 1);
  p.rect(5, hx + 2, hy + 2, 1, 1);
  // oyoqlar va etik
  p.line(2, [13, 21 + b], pose.leftFoot, 3);
  p.line(2, [19, 21 + b], pose.rightFoot, 3);
  p.rect(2, pose.leftFoot[0] - 2, pose.leftFoot[1] - 1, 5, 2);
  p.rect(2, pose.rightFoot[0] - 2, pose.rightFoot[1] - 1, 5, 2);
  // rangi o'chgan uzun plash, ichida jigarrang kamzul
  p.polygon(3, [
    [11 + l, 12 + b],
    [21 + l, 12 + b],
    [23, 26],
    [9, 26],
  ]);
  p.polygon(2, [
    [15 + l, 13 + b],
    [17 + l, 13 + b],
    [17, 26],
    [15, 26],
  ]);
  p.rect(1, 9, 25, 15, 1);
  // qo'llar: biri miltiqda, biri belda
  p.line(3, [11 + l, 14 + b], pose.otherHand, 3);
  p.line(3, [21 + l, 14 + b], pose.hand, 3);
  p.rect(5, hx - 1, hy - 1, 3, 2);
  p.rect(5, pose.otherHand[0] - 1, pose.otherHand[1] - 1, 2, 2);
  // bosh: yuz, oq qoshlar, osilgan oq mo'ylov va qisqa soqol
  p.ellipse(5, 16 + l, 9 + b, 3.5, 3.5);
  p.rect(4, 13 + l, 8 + b, 2, 1);
  p.rect(4, 17 + l, 8 + b, 2, 1);
  p.rect(1, 14 + l, 9 + b, 1, 1);
  p.rect(1, 18 + l, 9 + b, 1, 1);
  p.rect(4, 13 + l, 11 + b, 7, 1);
  p.rect(4, 13 + l, 12 + b, 1, 2);
  p.rect(4, 19 + l, 12 + b, 1, 2);
  p.rect(4, 15 + l, 12 + b, 3, 2);
  // eski keng shlyapa: bir chekkasi osilgan, tasmasida oq pat
  p.rect(2, 9 + l, 5 + b, 14, 2);
  p.rect(2, 8 + l, 6 + b, 1, 2);
  p.rect(2, 12 + l, 1 + b, 8, 4);
  p.rect(3, 12 + l, 4 + b, 8, 1);
  p.line(4, [19 + l, 3 + b], [22 + l, 1 + b], 1);
}

/** NPC'lar yiqilmaydi, lekin holat mashinasi to'liq bo'lishi uchun: o'tirib qoladi. */
function npcFallen(p: Pixels, kind: "elder" | "merchant" | "oldgunner" | "monk", frame: number) {
  const pose: Pose = {
    bob: 2 + frame * 2,
    lean: -frame,
    leftFoot: [10 - frame, 28],
    rightFoot: [22 + frame, 28],
    hand: [24, 22 + frame],
    tip: [27, 28],
    otherHand: [8, 22 + frame],
  };
  if (kind === "elder") elder(p, pose);
  else if (kind === "oldgunner") oldGunner(p, pose);
  else if (kind === "monk") monk(p, pose);
  else merchant(p, pose);
}

// ---------------- Kul tog'i: Kul iti, Lava qurti, Obsidian qo'riqchi va Surgun qilingan rohib ----------------

/** Kul iti kadri (yon ko'rinish, o'ngga qaragan) */
interface HoundFrame {
  by: number;
  hy: number;
  hx?: number;
  tail: number;
  /** oyoq uchlari: old-yaqin, old-uzoq, orqa-yaqin, orqa-uzoq */
  legs: readonly [number, number, number, number];
  feet?: readonly [number, number];
  /** jag' ochiq (ichida cho'g') */
  open?: boolean;
  blink?: boolean;
  /** yondagi cho'g' yoriqlar miltillashi */
  glow?: boolean;
}

const houndFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly HoundFrame[]> = {
  idle: [
    { by: 0, hy: 0, tail: 1, legs: [0, 0, 0, 0] },
    { by: 1, hy: 1, tail: -1, legs: [0, 0, 0, 0], glow: true },
  ],
  walk: [
    { by: 0, hy: 0, tail: 2, legs: [3, -3, -3, 3] },
    { by: -2, hy: -1, tail: 0, legs: [1, -1, -1, 1], glow: true },
    { by: 0, hy: 0, tail: -2, legs: [-3, 3, 3, -3] },
    { by: 1, hy: 1, tail: 0, legs: [-1, 1, 1, -1], glow: true },
  ],
  // 0 — yerga cho'kdi (ogohlantirish), 1 — tashlandi (jag' ochiq), 2 — tishladi
  attack: [
    { by: 3, hy: 5, hx: 1, tail: 4, legs: [-2, -1, 2, 1], glow: true },
    { by: -3, hy: -1, hx: 2, tail: -3, legs: [6, 5, -6, -5], feet: [23, 25], open: true },
    { by: 0, hy: 2, hx: 1, tail: 2, legs: [2, 1, -2, -1], glow: true },
  ],
  hurt: [{ by: 0, hy: -2, hx: -1, tail: 5, legs: [-1, -1, 1, 1], blink: true }],
};

/** Kul iti: oriq, ko'mir-qora tikanli yol, yonida cho'g' yoriqlar, ko'zlari yonadi. */
function ashHound(p: Pixels, f: HoundFrame) {
  const { by, hy } = f;
  const hx = f.hx ?? 0;
  const [frontY, backY] = f.feet ?? [28, 28];
  // uzoqdagi oyoqlar to'qroq
  p.line(2, [22, 20 + by], [22 + f.legs[1], frontY], 2);
  p.line(2, [10, 20 + by], [10 + f.legs[3], backY], 2);
  // ingichka dum, uchida cho'g'
  p.line(2, [7, 16 + by], [3, 13 + by + f.tail], 2);
  p.rect(4, 2, 12 + by + f.tail, 2, 2);
  p.rect(5, 2, 12 + by + f.tail, 1, 1);
  // oriq gavda: kul rang qorin, ko'mir-qora orqa va tikanli yol
  p.ellipse(3, 15, 18 + by, 8.5, 3.4);
  p.rect(2, 9, 14 + by, 12, 2);
  for (const sx of [9, 12, 15, 18]) p.rect(2, sx, 12 + by + (sx % 2), 2, 2);
  // qovurg'alar va yondagi cho'g' yoriqlar
  p.rect(2, 13, 20 + by, 1, 1);
  p.rect(2, 15, 20 + by, 1, 1);
  p.rect(4, 12, 17 + by, 3, 1);
  p.rect(4, 15, 18 + by, 3, 1);
  if (f.glow) p.rect(5, 13, 17 + by, 1, 1);
  // yaqin oyoqlar, qora panjalar
  p.line(3, [20, 20 + by], [20 + f.legs[0], frontY], 2);
  p.line(3, [12, 20 + by], [12 + f.legs[2], backY], 2);
  p.rect(2, 20 + f.legs[0] - 1, frontY, 3, 1);
  p.rect(2, 12 + f.legs[2] - 1, backY, 3, 1);
  // bo'yin va cho'zinchoq bosh
  const x = 24 + hx,
    y = 14 + hy;
  p.line(3, [20, 16 + by], [x - 1, y + 1], 3);
  p.ellipse(3, x, y, 3.5, 3);
  p.rect(2, x - 3, y - 3, 4, 2);
  p.polygon(2, [
    [x - 3, y - 2],
    [x - 1, y - 7],
    [x + 1, y - 2],
  ]);
  // uzun tumshuq va burun
  p.rect(3, x + 2, y, 5, 2);
  p.rect(1, x + 7, y, 1, 1);
  if (f.open) {
    // ochiq jag': ichida cho'g', pastki jag' tushgan
    p.rect(4, x + 2, y + 2, 4, 1);
    p.rect(3, x + 2, y + 3, 5, 1);
    p.rect(5, x + 6, y + 2, 1, 1);
  } else p.rect(2, x + 2, y + 2, 5, 1);
  // yonib turgan ko'z
  p.rect(f.blink ? 2 : 4, x, y - 1, 2, 1);
  if (!f.blink) p.rect(5, x + 1, y - 1, 1, 1);
}

/** Kul iti yiqilishi: cho'kadi, yonboshlaydi, so'ng kul uyumiga aylanadi. */
function houndFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    ashHound(p, { by: 4, hy: 7, hx: 1, tail: 5, legs: [-3, -3, 3, 3], blink: true });
    return;
  }
  if (frame === 1) {
    p.line(2, [9, 24], [4, 27], 2);
    p.ellipse(3, 15, 24, 8, 3);
    p.rect(2, 9, 21, 12, 2);
    p.line(3, [12, 26], [10, 29], 2);
    p.line(3, [19, 26], [22, 29], 2);
    p.ellipse(3, 25, 25, 3.5, 2.5);
    p.rect(4, 13, 23, 4, 1);
    p.rect(2, 25, 24, 2, 1);
    return;
  }
  // kul uyumi: so'nayotgan cho'g'lar
  p.ellipse(3, 16, 27, 9, 2.5);
  p.ellipse(2, 15, 26, 5, 1.5);
  p.rect(4, 12, 27, 2, 1);
  p.rect(4, 19, 26, 2, 1);
  p.rect(5, 16, 27, 1, 1);
}

/** Lava qurti kadri (old ko'rinish: yerdagi teshikdan ko'tarilgan) */
interface WormFrame {
  /** bo'g'inlarning chayqalishi */
  sway: number;
  /** qanchalik ko'tarilgan (1 — to'liq, 0 — yer ostida) */
  rise: number;
  /** og'iz ochiqligi: 0 yopiq, 1 ochilmoqda, 2 keng (otmoqda) */
  open: number;
  /** boshining orqaga tortilishi */
  lean?: number;
  shut?: boolean;
}

const wormFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly WormFrame[]> = {
  idle: [
    { sway: -1, rise: 1, open: 0 },
    { sway: 1, rise: 1, open: 0 },
  ],
  // yerga kirib ketmoqda (pastga cho'kadi)
  walk: [
    { sway: 1, rise: 0.8, open: 0 },
    { sway: -1, rise: 0.6, open: 0 },
    { sway: 1, rise: 0.4, open: 0, shut: true },
    { sway: 0, rise: 0.25, open: 0, shut: true },
  ],
  // 0 — orqaga tortildi, 1 — olov shari otdi, 2 — qaytdi
  attack: [
    { sway: 0, rise: 1, open: 1, lean: -2 },
    { sway: 0, rise: 1, open: 2, lean: 2 },
    { sway: 1, rise: 1, open: 1, lean: 1 },
  ],
  hurt: [{ sway: -2, rise: 0.9, open: 0, shut: true }],
};

/** Lava qurti: qora qobiqli bo'g'inlar, orasida lava choklari, tishli dumaloq og'iz. */
function lavaWorm(p: Pixels, f: WormFrame) {
  // teshik: qizigan chekka va qora og'iz
  p.ellipse(2, 16, 28, 8, 2.4);
  p.ellipse(4, 16, 28, 6, 1.6);
  p.ellipse(1, 16, 28, 4.5, 1.1);
  const top = 28 - Math.round(20 * f.rise);
  const lean = f.lean ?? 0;
  // bo'g'inlar pastdan yuqoriga
  const segs = 4;
  for (let i = 0; i < segs; i++) {
    const k = i / (segs - 1);
    const cy = 27 - (27 - (top + 5)) * k;
    if (cy > 27.5) continue;
    const cx = 16 + Math.round(f.sway * Math.sin(k * 3) + lean * k);
    const r = 5 - k * 0.8;
    p.ellipse(2, cx, cy, r + 0.4, 3);
    p.ellipse(3, cx, cy - 1, r - 0.6, 2);
    // bo'g'in choki: lava
    p.rect(4, cx - Math.round(r) + 1, Math.round(cy) + 2, Math.round(r * 2) - 1, 1);
  }
  if (f.rise < 0.5) return;
  // bosh
  const hx = 16 + f.sway + lean,
    hy = top + 2;
  p.ellipse(2, hx, hy, 5, 4.5);
  p.ellipse(3, hx, hy - 1, 4, 3.5);
  // ko'zlar
  p.rect(f.shut ? 2 : 5, hx - 3, hy - 3, 1, 1);
  p.rect(f.shut ? 2 : 5, hx + 2, hy - 3, 1, 1);
  // og'iz: lava to'la, chetida tishlar
  if (f.open === 0) {
    p.rect(1, hx - 2, hy + 1, 5, 1);
    p.rect(4, hx - 1, hy + 1, 3, 1);
  } else {
    const r = f.open === 2 ? 3 : 2;
    p.ellipse(1, hx, hy + 1, r + 0.5, r);
    p.ellipse(4, hx, hy + 1, r - 0.5, r - 1);
    p.rect(5, hx - 1, hy + 1, 2, 1);
    p.rect(5, hx - r, hy - 1, 1, 1);
    p.rect(5, hx + r, hy - 1, 1, 1);
    p.rect(5, hx - r, hy + 2, 1, 1);
    p.rect(5, hx + r, hy + 2, 1, 1);
    if (f.open === 2) {
      // otilgan olov parchasi
      p.rect(4, hx - 1, hy - 7, 3, 3);
      p.rect(5, hx, hy - 6, 1, 1);
    }
  }
}

/** Lava qurti yiqilishi: qotib, qora tosh bo'laklariga aylanadi. */
function wormFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    lavaWorm(p, { sway: -3, rise: 0.75, open: 0, shut: true });
    return;
  }
  p.ellipse(2, 16, 28, 8, 2.4);
  p.ellipse(1, 16, 28, 4.5, 1.1);
  const s = frame === 1 ? 0 : 3;
  p.ellipse(2, 11 - s, 25, 3.5, 2.5);
  p.ellipse(3, 11 - s, 24, 2.5, 1.5);
  p.ellipse(2, 21 + s, 25, 3.5, 2.5);
  p.ellipse(3, 21 + s, 24, 2.5, 1.5);
  p.ellipse(2, 16, 22 + s, 3, 2.5);
  p.rect(frame === 1 ? 4 : 1, 15, 22 + s, 2, 1);
}

/** Obsidian qo'riqchi hujum kadrlari: qalqon (old qo'l) va bolg'a (orqa qo'l) */
const guardArms: readonly { maul: Point; hand: Point; shield: number }[] = [
  // 0 — bolg'a bosh ustida (ogohlantirish), qalqon oldinda
  { hand: [12, 6], maul: [15, 4], shield: 0 },
  // 1 — yerga urdi: bolg'a oldinda yerda, qalqon chetga surilgan
  { hand: [22, 18], maul: [28, 27], shield: 3 },
  // 2 — ko'tarilmoqda
  { hand: [16, 14], maul: [22, 9], shield: 1 },
];

/**
 * Obsidian qo'riqchi: shishadek qora-binafsha bloklardan yasalgan og'ir jangchi. Old qo'lida baland
 * qalqon (oldidan zarbani to'sadi), orqa qo'lida obsidian bolg'a; ko'krak yorig'ida va ko'zida magma.
 */
function obsGuard(p: Pixels, pose: Pose, attackFrame: number | null) {
  const { bob: b, lean: l } = pose;
  const arm = attackFrame === null ? null : (guardArms[attackFrame] ?? guardArms[0]!);
  // og'ir oyoqlar
  p.line(2, [12, 21 + b], pose.leftFoot, 5);
  p.line(2, [20, 21 + b], pose.rightFoot, 5);
  p.rect(3, pose.leftFoot[0] - 3, pose.leftFoot[1], 6, 2);
  p.rect(3, pose.rightFoot[0] - 2, pose.rightFoot[1], 6, 2);
  // orqa qo'l va bolg'a: turganda yelkada (tana orqasida), hujumda — hammasining ustida
  const hand = arm ? arm.hand : ([8, 15 + b] as Point);
  const maul = arm ? arm.maul : ([4, 6 + b] as Point);
  const drawMaul = () => {
    p.line(2, [10 + l, 13 + b], hand, 4);
    p.line(1, hand, maul, 2);
    p.rect(2, maul[0] - 3, maul[1] - 3, 7, 6);
    p.rect(3, maul[0] - 2, maul[1] - 2, 5, 4);
    p.rect(4, maul[0] - 2, maul[1] - 2, 2, 1);
  };
  if (!arm) drawMaul();
  // tana: yassi bloklar, o'rtada magma yorig'i
  p.rect(2, 9 + l, 11 + b, 14, 12);
  p.rect(3, 10 + l, 12 + b, 12, 10);
  p.rect(4, 11 + l, 12 + b, 3, 2);
  p.line(5, [15 + l, 14 + b], [17 + l, 18 + b], 1);
  p.rect(5, 17 + l, 18 + b, 1, 2);
  // yelkalar
  p.rect(2, 6 + l, 10 + b, 6, 4);
  p.rect(3, 7 + l, 10 + b, 4, 2);
  // bosh: tishli dubulg'a, ko'z tirqishida magma
  p.rect(2, 11 + l, 2 + b, 10, 9);
  p.rect(3, 12 + l, 3 + b, 8, 6);
  p.rect(4, 12 + l, 3 + b, 3, 1);
  p.rect(1, 12 + l, 6 + b, 8, 2);
  p.rect(5, 14 + l, 6 + b, 2, 1);
  p.rect(5, 18 + l, 6 + b, 2, 1);
  p.rect(2, 13 + l, 0 + b, 2, 2);
  p.rect(2, 17 + l, 0 + b, 2, 2);
  // old qo'l va baland qalqon (oldidan to'sadi)
  const sh = arm ? arm.shield : 0;
  const sx = 21 + l + sh,
    sy = 8 + b + sh;
  p.line(2, [22 + l, 13 + b], [sx, sy + 7], 4);
  p.rect(1, sx - 1, sy - 1, 9, 18);
  p.rect(2, sx, sy, 7, 16);
  p.rect(3, sx + 1, sy + 1, 5, 14);
  p.rect(4, sx + 1, sy + 1, 1, 9);
  p.rect(5, sx + 3, sy + 6, 1, 3);
  p.rect(5, sx + 2, sy + 7, 3, 1);
  if (arm) drawMaul();
}

/** Obsidian qo'riqchi yiqilishi: tiz cho'kadi, so'ng qora shisha parchalariga bo'linadi. */
function obsGuardFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    obsGuard(
      p,
      {
        bob: 4,
        lean: -2,
        leftFoot: [11, 28],
        rightFoot: [22, 28],
        hand: [24, 25],
        tip: [28, 28],
        otherHand: [7, 24],
      },
      null,
    );
    return;
  }
  const s = frame === 1 ? 2 : 5;
  p.rect(2, 8 - s, 20, 8, 7);
  p.rect(3, 9 - s, 21, 6, 5);
  p.rect(2, 17 + s, 21, 7, 6);
  p.rect(3, 18 + s, 22, 5, 4);
  p.rect(2, 12, 25, 8, 4);
  p.rect(4, 9 - s, 21, 2, 1);
  p.rect(4, 18 + s, 22, 2, 1);
  p.rect(frame === 1 ? 5 : 1, 15, 26, 2, 1);
  p.polygon(2, [
    [3, 29],
    [6, 24],
    [8, 29],
  ]);
  p.polygon(3, [
    [24, 29],
    [27, 25],
    [29, 29],
  ]);
}

/** Surgun qilingan rohib: kapyushonli kul rang to'n, qizil belbog' va tasbeh, fonarli hassa. */
function monk(p: Pixels, pose: Pose) {
  const { bob: b, lean: l } = pose;
  const [hx, hy] = pose.hand;
  // hassa: tepasida osilgan fonar
  p.line(2, [hx + 1, hy - 12], [hx + 1, 29], 1);
  p.line(2, [hx + 1, hy - 12], [hx + 4, hy - 12], 1);
  p.rect(1, hx + 3, hy - 11, 4, 5);
  p.rect(5, hx + 4, hy - 10, 2, 3);
  p.rect(4, hx + 3, hy - 11, 4, 1);
  // to'n (oyoqlar etak ostidan)
  p.rect(1, pose.leftFoot[0] - 2, pose.leftFoot[1], 4, 2);
  p.rect(1, pose.rightFoot[0] - 1, pose.rightFoot[1], 4, 2);
  p.polygon(3, [
    [11 + l, 12 + b],
    [21 + l, 12 + b],
    [24, 28],
    [8, 28],
  ]);
  // yirtiq etak va burmalar
  p.rect(2, 8, 27, 16, 1);
  p.rect(2, 12, 18 + b, 1, 9);
  p.rect(2, 19, 19 + b, 1, 8);
  // belbog'
  p.rect(4, 10 + l, 18 + b, 12, 2);
  p.rect(4, 13 + l, 20 + b, 2, 4);
  // yenglar va qo'llar
  p.line(3, [11 + l, 14 + b], pose.otherHand, 3);
  p.line(3, [21 + l, 14 + b], pose.hand, 3);
  p.rect(5, hx - 1, hy - 1, 3, 2);
  p.rect(5, pose.otherHand[0] - 1, pose.otherHand[1] - 1, 2, 2);
  // kapyushon: yuz soyada, kulrang soqol
  p.ellipse(2, 16 + l, 7 + b, 5.5, 5.5);
  p.rect(2, 11 + l, 9 + b, 11, 4);
  p.ellipse(5, 16 + l, 9 + b, 3, 3);
  p.rect(1, 14 + l, 8 + b, 1, 1);
  p.rect(1, 17 + l, 8 + b, 1, 1);
  p.polygon(3, [
    [13 + l, 11 + b],
    [19 + l, 11 + b],
    [17 + l, 15 + b],
    [15 + l, 15 + b],
  ]);
  // bo'ynida qizil tasbeh
  for (const [bx, byy] of [
    [12, 13],
    [14, 15],
    [16, 16],
    [18, 15],
    [20, 13],
  ] as const)
    p.rect(4, bx + l, byy + b, 1, 1);
}

// ---------------- Reyd boss: KUL QIROLI (96x96) va KUL RUHI ----------------

/** Kul qiroli to'ri: 64x64 dan katta — ulkan lava jangchisi (1 to'r piksel = 1 px) */
export const KING_GRID = 96;

/** Kul qiroli kadri: tana siljishi, qo'llar holati, og'iz (olov), ko'krak o'zagi, toj alangasi */
interface KingFrame {
  bob: number;
  lean: number;
  /** oyoq uchlari siljishi: orqa (x, y), old (x, y) */
  legs: readonly [number, number, number, number];
  arms: "down" | "up" | "smash" | "back";
  /** 0 yopiq, 1 cho'g'langan, 2 olov purkayapti */
  mouth: 0 | 1 | 2;
  /** ko'krak o'zagi yorqinligi 0..2 */
  core: number;
  flame: number;
}

const kingFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly KingFrame[]> = {
  idle: [
    { bob: 0, lean: 0, legs: [0, 0, 0, 0], arms: "down", mouth: 0, core: 1, flame: 0 },
    { bob: 1, lean: 0, legs: [0, 0, 0, 0], arms: "down", mouth: 0, core: 2, flame: 1 },
  ],
  walk: [
    { bob: 0, lean: 1, legs: [-4, 0, 4, -2], arms: "down", mouth: 0, core: 1, flame: 0 },
    { bob: -1, lean: 1, legs: [-1, 0, 1, 0], arms: "down", mouth: 0, core: 1, flame: 1 },
    { bob: 0, lean: 1, legs: [4, -2, -4, 0], arms: "down", mouth: 0, core: 1, flame: 0 },
    { bob: 1, lean: 1, legs: [1, 0, -1, 0], arms: "down", mouth: 0, core: 2, flame: 1 },
  ],
  // 0 — nafas oladi (olov konusi oldidan), 1 — olov purkaydi, 2 — mushtlar bosh uzra, 3 — yerga uradi
  attack: [
    { bob: -1, lean: -3, legs: [-2, 0, 2, 0], arms: "back", mouth: 1, core: 2, flame: 1 },
    { bob: 1, lean: 3, legs: [-3, 0, 4, 0], arms: "back", mouth: 2, core: 2, flame: 0 },
    { bob: -2, lean: -1, legs: [-3, 0, 3, 0], arms: "up", mouth: 1, core: 2, flame: 1 },
    { bob: 4, lean: 4, legs: [-4, 0, 5, 0], arms: "smash", mouth: 1, core: 1, flame: 0 },
  ],
  hurt: [{ bob: 1, lean: -3, legs: [0, 0, 0, 0], arms: "down", mouth: 0, core: 0, flame: 0 }],
};

/** Qo'l uchidagi ulkan tosh musht, bo'g'imlarida lava */
function kingFist(p: Pixels, x: number, y: number) {
  p.ellipse(3, x, y, 7, 6);
  p.rect(2, x - 6, y + 2, 12, 3);
  p.rect(4, x - 4, y - 3, 2, 1);
  p.rect(4, x, y - 4, 2, 1);
  p.rect(4, x + 3, y - 2, 2, 1);
}

/** Yelkadagi tosh qalqon, ustida alanga tillari */
function kingPauldron(p: Pixels, x: number, y: number, f: number) {
  p.ellipse(3, x, y, 11, 8);
  p.rect(2, x - 10, y + 3, 20, 4);
  p.line(4, [x - 6, y - 4], [x - 2, y + 1], 1);
  p.line(4, [x + 4, y - 5], [x + 7, y], 1);
  for (const [dx, h] of [
    [-5, 5 + f],
    [1, 7 - f],
    [6, 4 + f],
  ] as const) {
    p.polygon(4, [
      [x + dx - 2, y - 6],
      [x + dx + 2, y - 6],
      [x + dx, y - 6 - h],
    ]);
    p.rect(5, x + dx, y - 7, 1, 2);
  }
}

/**
 * Kul qiroli: lava va olovdan yasalgan ulkan jangchi. Qora-qizil tosh qobiq, orasida lava yoriqlar,
 * ko'kragida qaynoq o'zak, boshida alangali toj, ulkan tosh mushtlar.
 */
function ashKing(p: Pixels, f: KingFrame) {
  const b = f.bob,
    l = f.lean;
  const hx = 50 + Math.round(l * 1.5),
    hy = 17 + b;
  const shB: Point = [24 + l, 32 + b],
    shF: Point = [74 + l, 32 + b];
  const fists: Record<KingFrame["arms"], [Point, Point]> = {
    down: [
      [16 + l, 62 + b],
      [82 + l, 62 + b],
    ],
    up: [
      [30 + l, 11 + b],
      [68 + l, 9 + b],
    ],
    smash: [
      [64, 84],
      [82, 86],
    ],
    back: [
      [12 + l, 46 + b],
      [66 + l, 52 + b],
    ],
  };
  const [fb, ff] = fists[f.arms];
  // orqa qo'l (tana orqasida)
  p.line(2, shB, fb, 10);
  kingFist(p, fb[0], fb[1]);
  // oyoqlar: yo'g'on tosh ustunlar, tizzada lava
  const footB: Point = [36 + f.legs[0], 88 + f.legs[1]],
    footF: Point = [60 + f.legs[2], 88 + f.legs[3]];
  p.line(2, [38, 62 + b], footB, 11);
  p.line(3, [58, 62 + b], footF, 12);
  p.rect(4, 56 + Math.round(f.legs[2] / 2), 74 + b, 4, 2);
  p.rect(2, footB[0] - 7, footB[1], 15, 4);
  p.rect(3, footF[0] - 8, footF[1], 17, 4);
  // tana: keng tosh qobiq, belbog'
  p.polygon(3, [
    [26 + l, 26 + b],
    [72 + l, 26 + b],
    [66, 62 + b],
    [32, 62 + b],
  ]);
  p.polygon(2, [
    [30, 52 + b],
    [66, 52 + b],
    [65, 62 + b],
    [32, 62 + b],
  ]);
  p.rect(2, 32, 60 + b, 34, 5);
  p.rect(4, 46, 60 + b, 6, 5);
  p.rect(5, 48, 61 + b, 2, 3);
  // lava yoriqlar
  p.line(4, [34 + l, 32 + b], [40 + l, 39 + b], 1);
  p.line(4, [40 + l, 39 + b], [36, 47 + b], 1);
  p.line(4, [36, 47 + b], [41, 55 + b], 1);
  p.line(4, [64 + l, 31 + b], [59 + l, 39 + b], 1);
  p.line(4, [59 + l, 39 + b], [63, 48 + b], 1);
  p.line(4, [52 + l, 50 + b], [56, 57 + b], 1);
  // ko'krakdagi qaynoq o'zak
  const cx = 49 + l,
    cy = 41 + b;
  p.ellipse(2, cx, cy, 7, 6);
  p.ellipse(4, cx, cy, 5, 4);
  if (f.core >= 1) p.ellipse(5, cx, cy, f.core >= 2 ? 3 : 2, f.core >= 2 ? 2.5 : 1.6);
  // yelkalar
  kingPauldron(p, shB[0], shB[1], f.flame);
  kingPauldron(p, shF[0], shF[1], 1 - f.flame);
  // bosh: tosh bosh suyak, cho'g' ko'zlar, jag'
  p.ellipse(3, hx, hy, 9, 8);
  p.rect(2, hx - 7, hy + 3, 14, 6);
  p.rect(2, hx - 8, hy - 3, 17, 2);
  p.rect(4, hx - 4, hy - 1, 3, 2);
  p.rect(4, hx + 3, hy - 1, 3, 2);
  p.rect(5, hx - 3, hy - 1, 1, 1);
  p.rect(5, hx + 4, hy - 1, 1, 1);
  if (f.mouth === 0) p.rect(1, hx - 3, hy + 5, 8, 1);
  else {
    p.rect(4, hx - 3, hy + 4, 8, f.mouth === 2 ? 4 : 2);
    p.rect(5, hx - 1, hy + 5, 4, 1);
  }
  // alangali toj
  for (const [dx, h0] of [
    [-10, 8],
    [-5, 12],
    [0, 15],
    [5, 12],
    [10, 8],
  ] as const) {
    const h = h0 + ((dx / 5 + f.flame) % 2 === 0 ? 2 : -1);
    p.polygon(4, [
      [hx + dx - 3, hy - 6],
      [hx + dx + 3, hy - 6],
      [hx + dx, hy - 6 - h],
    ]);
    p.polygon(5, [
      [hx + dx - 1, hy - 6],
      [hx + dx + 1, hy - 6],
      [hx + dx, hy - 6 - Math.round(h * 0.55)],
    ]);
  }
  // old qo'l va musht (tana oldida)
  p.line(3, shF, ff, 10);
  p.line(
    4,
    [shF[0] + 2, shF[1] + 6],
    [Math.round((shF[0] + ff[0]) / 2) + 2, Math.round((shF[1] + ff[1]) / 2)],
    1,
  );
  kingFist(p, ff[0], ff[1]);
  if (f.mouth === 2) {
    // olov oqimi: og'izdan oldinga konus
    p.polygon(4, [
      [hx + 5, hy + 4],
      [94, hy - 8],
      [94, hy + 18],
    ]);
    p.polygon(5, [
      [hx + 6, hy + 5],
      [92, hy - 1],
      [92, hy + 11],
    ]);
  }
  if (f.arms === "smash") {
    // mushtlar yerga urildi: lava sachrashi
    for (const [sx, sy] of [
      [56, 82],
      [72, 78],
      [90, 82],
      [68, 90],
      [86, 91],
    ] as const)
      p.rect(sx % 3 ? 4 : 5, sx, sy, 2, 2);
  }
}

/** Kul qiroli yiqilishi: tiz cho'kadi, bo'laklarga bo'linadi, so'ng lava ko'lmagida soviydi. */
function ashKingFallen(p: Pixels, frame: number) {
  if (frame === 0) {
    ashKing(p, {
      bob: 10,
      lean: -2,
      legs: [-6, 0, 6, 0],
      arms: "down",
      mouth: 0,
      core: 0,
      flame: 0,
    });
    return;
  }
  // lava ko'lmagi
  p.ellipse(4, 48, 86, frame === 1 ? 34 : 40, frame === 1 ? 6 : 7);
  p.ellipse(5, 48, 86, frame === 1 ? 16 : 22, 2.5);
  const s = frame === 1 ? 0 : 6;
  // sovigan tosh bo'laklari
  p.ellipse(3, 30 - s, 76 + s / 2, 10, 7);
  p.ellipse(2, 30 - s, 79 + s / 2, 8, 3);
  p.ellipse(3, 64 + s, 74 + s / 2, 12, 8);
  p.ellipse(2, 64 + s, 78 + s / 2, 10, 3);
  p.ellipse(3, 47, 66 + s, 8, 7);
  p.rect(frame === 1 ? 4 : 2, 44, 64 + s, 6, 2);
  // toj ko'lmak ustida
  for (const dx of [-6, -2, 2, 6]) {
    const h = frame === 1 ? 6 : 3;
    p.polygon(frame === 1 ? 4 : 3, [
      [47 + dx - 2, 58 + s],
      [47 + dx + 2, 58 + s],
      [47 + dx, 58 + s - h],
    ]);
  }
}

function kingPixels(state: AnimState, frame: number) {
  const p = new Pixels(KING_GRID);
  if (state === "death") ashKingFallen(p, Math.min(2, Math.max(0, frame)));
  else ashKing(p, kingFrames[state][frame] ?? kingFrames[state][0]!);
  return p.outlined();
}

/** Kul ruhi kadri (old ko'rinish, havoda suzadi) */
interface SpiritFrame {
  bob: number;
  sway: number;
  /** qo'llar: 0 pastda, 1 ko'tarilgan (olov yig'moqda), 2 otdi */
  cast: number;
  shut?: boolean;
}

const spiritFrames: Record<"idle" | "walk" | "attack" | "hurt", readonly SpiritFrame[]> = {
  idle: [
    { bob: 0, sway: -1, cast: 0 },
    { bob: 1, sway: 1, cast: 0 },
  ],
  walk: [
    { bob: 0, sway: -2, cast: 0 },
    { bob: -1, sway: 0, cast: 0 },
    { bob: 0, sway: 2, cast: 0 },
    { bob: 1, sway: 0, cast: 0 },
  ],
  attack: [
    { bob: -1, sway: 0, cast: 1 },
    { bob: -2, sway: 0, cast: 1 },
    { bob: 0, sway: 1, cast: 2 },
  ],
  hurt: [{ bob: 1, sway: -2, cast: 0, shut: true }],
};

/** Kul ruhi: kapyushonli kul tutuni, cho'g' ko'zlar, pastda to'lqinlanuvchi tutun dum. */
function ashSpirit(p: Pixels, f: SpiritFrame) {
  const b = f.bob,
    s = f.sway;
  // tutun dum
  p.polygon(2, [
    [11, 18 + b],
    [21, 18 + b],
    [18 + s, 27],
    [16 + s * 2, 30],
    [14 + s, 26],
  ]);
  p.polygon(3, [
    [13, 18 + b],
    [19, 18 + b],
    [17 + s, 24],
    [15 + s, 24],
  ]);
  // tana va kapyushon
  p.ellipse(3, 16, 14 + b, 6, 7);
  p.ellipse(2, 16, 9 + b, 5.5, 4.5);
  p.ellipse(1, 16, 11 + b, 3.5, 3);
  // cho'g' ko'zlar
  p.rect(f.shut ? 2 : 4, 14, 11 + b, 1, 1);
  p.rect(f.shut ? 2 : 4, 17, 11 + b, 1, 1);
  if (!f.shut) p.rect(5, 17, 11 + b, 1, 1);
  // qo'llar (tutun) va olov
  const ay = f.cast === 1 ? 6 : f.cast === 2 ? 12 : 16;
  p.line(3, [11, 14 + b], [6, ay + b], 2);
  p.line(3, [21, 14 + b], [26 + (f.cast === 2 ? 2 : 0), ay + b], 2);
  if (f.cast === 1) {
    p.ellipse(4, 16, 4 + b, 3, 2.5);
    p.rect(5, 15, 4 + b, 2, 1);
  }
  // kul uchqunlari
  p.rect(4, 9 - s, 22 + b, 1, 1);
  p.rect(5, 23 + s, 20 + b, 1, 1);
}

/** Kul ruhi so'nishi: tutun tarqaladi, kul to'kiladi. */
function ashSpiritFallen(p: Pixels, frame: number) {
  if (frame === 0) return ashSpirit(p, { bob: 2, sway: 2, cast: 0, shut: true });
  const k = frame === 1 ? 0 : 3;
  p.ellipse(2, 16, 20 + k, 7 + k, 3);
  p.ellipse(3, 16 - k, 18 + k, 3, 2);
  p.ellipse(3, 20 + k, 21 + k, 2, 1.5);
  p.rect(4, 13, 24, 1, 1);
  if (frame === 1) p.rect(5, 18, 22, 1, 1);
}

function poseOf(kind: SpriteKind, state: Exclude<AnimState, "death">, frame: number) {
  if (kind === "warden" && state === "walk") return wardenWalk[frame % wardenWalk.length]!;
  return poses[state][frame] ?? poses[state][0]!;
}

/** Oyoqli olam personajlari: oyog'i pozadan aniqlanadi (qilich uchi oyoqdan pastga tushsa ham). */
const POSED: readonly SpriteKind[] = [
  "sentinel",
  "warden",
  "elder",
  "merchant",
  "oldgunner",
  "obsguard",
  "monk",
];

/**
 * Sprite markazidan oyoq tagigacha (chizilgan piksellarda): `renderSprite(.., y)` da y = yer - shu qiymat
 * bo'lsa, oyoq uchlari aynan yerda (soya ustida) turadi.
 */
export function spriteFootOffset(kind: SpriteKind, state: AnimState, frame: number) {
  let bottom: number;
  if (POSED.includes(kind) && state !== "death") {
    const pose = poseOf(kind, state, Math.max(0, frame));
    // etik: 2 qator + 1 qator kontur
    bottom = Math.max(pose.leftFoot[1], pose.rightFoot[1]) + 3;
  } else {
    const data = spritePixels(kind, state, frame);
    const n = spriteGrid(kind);
    bottom = 0;
    for (let i = data.length - 1; i >= 0; i--)
      if (data[i]) {
        bottom = Math.floor(i / n) + 1;
        break;
      }
    return ((bottom - n / 2) * spriteSize(kind)) / n;
  }
  return ((bottom - 16) * spriteSize(kind)) / 32;
}

/** Kadr to'rining o'lchami (piksel): odatda 32, Paladin — ulkan qilich, Kul qiroli — 96x96. */
export function spriteGrid(kind: SpriteKind) {
  return kind === "paladin"
    ? PALADIN_GRID
    : kind === "samurai"
      ? SAMURAI_GRID
      : kind === "shinobi"
        ? SHINOBI_GRID
        : kind === "priestess"
          ? PRIESTESS_GRID
          : kind === "wolf"
            ? WOLF_GRID
            : kind === "moon"
              ? MOON_GRID
              : kind === "necro"
                ? NECRO_GRID
              : kind === "ashking"
              ? KING_GRID
              : kind === "oni"
                ? ONI_GRID
                : 32;
}

export function spritePixels(
  kind: SpriteKind,
  state: AnimState,
  frame: number,
  back = false,
  /** 1 — oraliq (vizual) kadr: faqat SUBFRAME_HEROES, idle va walk */
  sub = 0,
) {
  const hero = SUBFRAME_HEROES.includes(kind);
  // oraliq kadr faqat turish va yurishda: hujum, zarba va o'lim kadrlari aynan o'sha
  if (!hero || (state !== "idle" && state !== "walk")) sub = 0;
  // ikkilamchi harakat: faqat shu qahramonlarda (boshqalarda 0 — ko'rinishi o'zgarmaydi)
  SWAY = hero && state !== "death" ? swayAt(state, frame, sub, poses[state].length) : 0;
  if (kind === "paladin") return paladinPixels(state, frame, back, sub);
  if (kind === "samurai") return samuraiPixels(state, frame, back);
  if (kind === "shinobi") {
    const p = new Pixels(SHINOBI_GRID);
    drawShinobi(p, state, frame, back);
    return p.outlined();
  }
  if (kind === "priestess") {
    const p = new Pixels(PRIESTESS_GRID);
    drawPriestess(p, state, frame, back);
    return p.outlined();
  }
  if (kind === "wolf") {
    const p = new Pixels(WOLF_GRID);
    drawWolf(p, state, frame, back);
    return p.outlined();
  }
  if (kind === "moon") {
    const p = new Pixels(MOON_GRID);
    drawMoon(p, state, frame, back);
    return p.outlined();
  }
  if (kind === "necro") {
    const p = new Pixels(NECRO_GRID);
    drawNecroPixels(p, state, frame, back);
    return p.outlined();
  }
  if (kind === "ashking") return kingPixels(state, frame);
  if (kind === "ninja" || kind === "tengu" || kind === "miko" || kind === "kitsune" || kind === "oni") {
    const p = new Pixels(kind === "oni" ? ONI_GRID : 32);
    drawSakura(p, kind, state, frame, back);
    return p.outlined();
  }
  if (kind === "ashspirit") {
    const p = new Pixels();
    if (state === "death") ashSpiritFallen(p, Math.min(2, Math.max(0, frame)));
    else ashSpirit(p, spiritFrames[state][frame] ?? spiritFrames[state][0]!);
    return p.outlined();
  }
  const p = new Pixels();
  if (kind === "ashhound" || kind === "lavaworm") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      if (kind === "ashhound") houndFallen(p, f);
      else wormFallen(p, f);
    } else if (kind === "ashhound")
      ashHound(p, houndFrames[state][frame] ?? houndFrames[state][0]!);
    else lavaWorm(p, wormFrames[state][frame] ?? wormFrames[state][0]!);
    return p.outlined();
  }
  if (kind === "obsguard") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") obsGuardFallen(p, f);
    else obsGuard(p, poseOf(kind, state, frame), state === "attack" ? f : null);
    return p.outlined();
  }
  if (kind === "boar" || kind === "rat" || kind === "wisp") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      if (kind === "boar") boarFallen(p, f);
      else if (kind === "rat") ratFallen(p, f);
      else wispFallen(p, f);
    } else if (kind === "boar") boar(p, boarFrames[state][frame] ?? boarFrames[state][0]!);
    else if (kind === "rat") rat(p, ratFrames[state][frame] ?? ratFrames[state][0]!);
    else wisp(p, wispFrames[state][frame] ?? wispFrames[state][0]!);
    return p.outlined();
  }
  if (
    kind === "sentinel" ||
    kind === "warden" ||
    kind === "elder" ||
    kind === "merchant" ||
    kind === "oldgunner" ||
    kind === "monk"
  ) {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      if (kind === "sentinel") sentinelFallen(p, f);
      else if (kind === "warden") wardenFallen(p, f);
      else npcFallen(p, kind, f);
      return p.outlined();
    }
    const pose = poseOf(kind, state, frame);
    const atk = state === "attack" ? f : null;
    if (kind === "sentinel") sentinel(p, pose, atk);
    else if (kind === "warden") warden(p, pose, atk);
    else if (kind === "elder") elder(p, pose);
    else if (kind === "oldgunner") oldGunner(p, pose);
    else if (kind === "monk") monk(p, pose);
    else merchant(p, pose);
    return p.outlined();
  }
  if (kind === "spider" || kind === "shroom" || kind === "treant" || kind === "owl") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      if (kind === "spider") spiderFallen(p, f);
      else if (kind === "shroom") shroomFallen(p, f);
      else if (kind === "treant") treantFallen(p, f);
      else owlFallen(p, f);
    } else if (kind === "spider") spider(p, spiderFrames[state][frame] ?? spiderFrames[state][0]!);
    else if (kind === "shroom") shroom(p, shroomFrames[state][frame] ?? shroomFrames[state][0]!);
    else if (kind === "treant") treant(p, treantFrames[state][frame] ?? treantFrames[state][0]!);
    else owl(p, owlFrames[state][frame] ?? owlFrames[state][0]!);
    return p.outlined();
  }
  if (kind === "king") {
    if (state === "death") forestKingFallen(p, Math.min(2, Math.max(0, frame)));
    else forestKing(p, poses[state][frame] ?? poses[state][0]!, state === "attack" ? frame : null);
    return p.outlined();
  }
  if (kind === "frost") {
    frostGhost(p, state, frame);
    return p.outlined();
  }
  if (kind === "iceblob") {
    iceblob(p, state, frame);
    return p.outlined();
  }
  if (kind === "golem" || kind === "icewolf") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      if (kind === "golem") snowmanFallen(p, f);
      else wolfFallen(p, f);
    } else if (kind === "golem") snowman(p, snowFrames[state][frame] ?? snowFrames[state][0]!);
    else wolf(p, wolfFrames[state][frame] ?? wolfFrames[state][0]!);
    return p.outlined();
  }
  if (kind === "queen") {
    const f = Math.min(2, Math.max(0, frame));
    if (state === "death") {
      queenFallen(p, f);
      return p.outlined();
    }
    const pose = poses[state][frame] ?? poses[state][0]!;
    queen(
      p,
      pose,
      staffTops[state][frame] ?? staffTops[state][0]!,
      state === "attack" && frame === 1,
    );
    return p.outlined();
  }
  if (kind === "slime") {
    slime(p, state, frame);
    return p.outlined();
  }
  if (kind === "bat") {
    bat(p, state, frame);
    return p.outlined();
  }
  if (kind === "imp") {
    imp(p, state, frame);
    return p.outlined();
  }
  if (kind === "archer" && state !== "death") {
    archer(p, state, frame);
    return p.outlined();
  }
  if (kind === "hunter") {
    if (state === "death") hunterFallen(p, Math.min(2, Math.max(0, frame)));
    else
      hunter(
        p,
        heroPose(poses, state, frame, sub),
        back,
        state === "attack" ? (hunterShots[frame] ?? hunterShots[0]!) : null,
      );
    return p.outlined();
  }
  if (kind === "gunner") {
    if (state === "death") gunnerFallen(p, Math.min(2, Math.max(0, frame)));
    else
      gunner(
        p,
        heroPose(poses, state, frame, sub),
        back,
        state === "attack" ? (gunnerShots[frame] ?? gunnerShots[0]!) : null,
        // plash etagi: yurishda jadval bo'yicha, turganda nafas bilan sekin tebranadi
        midValue(COAT_SWAY[state], frame, sub) + (state === "idle" ? SWAY : 0),
      );
    return p.outlined();
  }
  if (state === "death") fallen(p, kind, Math.min(2, Math.max(0, frame)));
  else {
    const pose = poses[state][frame] ?? poses[state][0];
    if (pose) {
      if (kind === "knight")
        knight(
          p,
          state === "attack" && frame >= KNIGHT_SUPER_FRAME.kneel
            ? (KNIGHT_SUPER_POSES[frame - KNIGHT_SUPER_FRAME.kneel] ?? pose)
            : heroPose(poses, state, frame, sub),
          back,
        );
      else if (kind === "mage" && state === "attack" && frame >= MAGE_SUPER_FRAME.raise) {
        const sp = MAGE_SUPER_POSES[frame - MAGE_SUPER_FRAME.raise] ?? MAGE_SUPER_POSES[0]!;
        mage(p, sp.pose, back, sp.top, sp.glow, frame === MAGE_SUPER_FRAME.point ? 1 : 0);
      } else if (kind === "mage") {
        const tops = staffTops[state];
        let top = tops[frame] ?? tops[0]!;
        if (sub) top = midPoint(top, tops[(frame + 1) % tops.length]!);
        mage(
          p,
          heroPose(poses, state, frame, sub),
          back,
          top,
          state === "attack" && frame === 1,
          // soqol: jadval bo'yicha, turganda nafas bilan sekin tebranadi
          midValue(BEARD_SWAY[state], frame, sub) + (state === "idle" ? SWAY : 0),
        );
      } else if (kind === "skeleton") skeleton(p, pose);
      else if (kind === "shield") shieldBearer(p, pose, shieldPush[state][frame] ?? 0);
      else demon(p, pose, state === "attack" ? frame : null);
    }
  }
  return p.outlined();
}

const cache = new Map<string, HTMLCanvasElement>();

/** O'lim kadrlarining shaffofligi: oddiy so'nish va piksel tarqalishi (o'zi siyraklashadi) */
const DEATH_ALPHA = [1, 0.65, 0.3];
const DISSOLVE_ALPHA = [1, 0.95, 0.8];
/** Har o'lim kadrida yo'qolgan piksellar ulushi */
export const DISSOLVE_GONE = [0, 0.3, 0.62];

/**
 * O'lim kadridagi piksel taqdiri: null — joyida qoladi; [dx, dy] — uchib ketmoqda (shu siljishda
 * chiziladi); false — yo'qolgan. Tasodif emas — piksel joyidan hisoblanadi (har kadr bir xil).
 * Tepadagi piksellar oldinroq ketadi — jasad pastdan yuqoriga "to'zg'ib" yo'qoladi.
 */
export function dissolvePixel(
  x: number,
  y: number,
  n: number,
  frame: number,
): readonly [number, number] | false | null {
  const h = (Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663)) >>> 0;
  const r = (h % 997) / 997;
  const gone = DISSOLVE_GONE[Math.min(2, frame)] ?? 0;
  if (r * 0.75 + (y / n) * 0.25 >= gone) return null;
  // yo'qolganlarning uchdan biri hali havoda: yuqoriga va biroz yonga
  if ((h >>> 10) % 3) return false;
  const lift = frame * (2 + ((h >>> 4) % 4));
  const dx = ((h >>> 7) % 3) - 1;
  return y - lift < 1 || x + dx < 1 || x + dx > n - 2 ? false : [dx, -lift];
}

/** Qahramon skini: id (kesh kaliti) va PALETTES tartibidagi 5 rang */
export interface SpritePalette {
  id: string;
  colors: readonly string[];
}

/** Kesh kaliti (sinov: skinlar aralashmasligi) */
export function spriteCacheKeys() {
  return [...cache.keys()];
}

/** Ochiq olam personajlari chiziladigan o'lcham (to'qnashuv o'lchamidan mustaqil) */
const REALM_SIZES: Partial<Record<SpriteKind, number>> = {
  boar: 30,
  rat: 22,
  sentinel: 28,
  wisp: 24,
  warden: 64,
  elder: 32,
  merchant: 32,
  oldgunner: 32,
  ashhound: 26,
  lavaworm: 28,
  obsguard: 32,
  monk: 32,
  ashking: 96,
  ashspirit: 26,
};

export function renderSprite(
  ctx: CanvasRenderingContext2D,
  kind: SpriteKind,
  state: AnimState,
  frame: number,
  x: number,
  y: number,
  flash: boolean,
  flip = false,
  back = false,
  /** Skin (skins.ts): boshqa 5 rang; kesh kalitiga id kiradi — skinlar aralashmaydi */
  palette?: SpritePalette,
  /** 1 — oraliq (vizual) kadr (visualFrames): faqat qahramonlarning idle va walk holatida */
  sub = 0,
) {
  // o'lim: piksellar o'z rangida tarqaladi ("Effektlarni kamaytirish"da — oddiy so'nish)
  const dissolve = state === "death" && frame > 0 && !currentSettings().reduceFx;
  // oddiy kadr kaliti avvalgidek; oraliq kadr va tarqalish — qo'shimcha belgilar bilan
  const key =
    `${kind}:${state}:${frame}:${flash}:${back}:${palette?.id ?? ""}` +
    (sub ? ":s" : "") +
    (dissolve ? ":d" : "");
  let canvas = cache.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    const n = spriteGrid(kind);
    canvas.width = canvas.height = n;
    const raster = canvas.getContext("2d");
    if (!raster) return;
    const data = spritePixels(kind, state, frame, back, sub);
    const colors = palette?.colors ?? PALETTES[kind];
    for (let py = 0; py < n; py++)
      for (let px = 0; px < n; px++) {
        const color = data[py * n + px];
        if (!color) continue;
        raster.fillStyle =
          flash && color > 1 ? "#ffffff" : (colors[color - 1] ?? colors[0] ?? "#000000");
        if (dissolve) {
          const fly = dissolvePixel(px, py, n, frame);
          if (fly === null) raster.fillRect(px, py, 1, 1);
          else if (fly) raster.fillRect(px + fly[0], py + fly[1], 1, 1);
          continue;
        }
        raster.fillRect(px, py, 1, 1);
      }
    // Bo'ri-qiz: qora soch ichidagi qizil tutam (faqat soch piksellari ustida)
    if (kind === "wolf" && !dissolve) {
      raster.fillStyle = flash ? "#ffffff" : WOLF_TUFT;
      for (const [tx, ty] of wolfTuft(state, frame, back))
        if (data[ty * n + tx] === 1) raster.fillRect(tx, ty, 1, 1);
    }
    cache.set(key, canvas);
  }
  const size = spriteSize(kind);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (state === "death")
    ctx.globalAlpha = (dissolve ? DISSOLVE_ALPHA : DEATH_ALPHA)[frame] ?? (dissolve ? 0.6 : 0.3);
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(canvas, -size / 2, -size / 2, size, size);
  ctx.restore();
}

/**
 * Menyu, do'kon va avatar kartalaridagi kvadrat ko'rinish (px): Paladinning ulkan qilichi va
 * Samurayning katanasi 32 px ga sig'maydi — ularda kattaroq (tana biroz kichrayadi).
 */
export function heroView(kind: SpriteKind) {
  return kind === "paladin"
    ? 48
    : kind === "samurai" || kind === "shinobi" || kind === "priestess" || kind === "wolf" || kind === "moon" || kind === "necro"
      ? 40
      : 32;
}

/** Chizilgan o'lcham (px) */
export function spriteSize(kind: SpriteKind) {
  return (
    REALM_SIZES[kind] ??
    // Paladin: tana boshqa qahramonlardek 32 px, katta to'r — qilich uchun (1 to'r piksel = 1 px)
    (kind === "paladin"
      ? PALADIN_GRID
      : kind === "samurai"
        ? // Samuray: tana 32 px, katta to'r — katana va soch dumi uchun (1 to'r piksel = 1 px)
          SAMURAI_GRID
        : kind === "shinobi"
          ? // Ninja: tana 32 px, katta to'r — ikki katana va sharf uchun
            SHINOBI_GRID
          : kind === "priestess"
            ? // Rohiba: tana 32 px, katta to'r — halo, kaft nuri va super ko'tarilishi uchun
              PRIESTESS_GRID
            : kind === "wolf"
              ? // Bo'ri-qiz: tana 32 px, katta to'r — panjalar, sakrash va uvlash uchun
                WOLF_GRID
              : kind === "moon"
                ? // Oy kohini: tana 32 px, katta to'r — hilolli tayoq, uzun soch va super
                  MOON_GRID
                : kind === "necro"
                  ? // Nekromant: tana 32 px, katta to'r — kapalyon, bosh suyak va yashil olov
                    NECRO_GRID
                : kind === "oni"
                ? // Oni: 40x40 to'r, boshqa bosslardek 2 baravar — ulardan kattaroq ko'rinadi
                  ONI_GRID * 2
                : kind === "demon" || kind === "queen" || kind === "king"
                  ? 64
                  : kind === "golem" || kind === "treant"
                    ? 40
                    : kind === "slime" ||
                        kind === "bat" ||
                        kind === "imp" ||
                        kind === "frost" ||
                        kind === "iceblob" ||
                        kind === "spider" ||
                        kind === "owl"
                      ? 26
                      : kind === "shroom"
                        ? 28
                        : 32)
  );
}

// Kuch kartalari ikonkalari (12x12): X — kuch rangi, qolganlari ICON_COLORS dan.
export const ICON_COLORS: Readonly<Record<string, string>> = {
  o: "#ffffff",
  g: "#5bc85b",
  k: "#8a6a3a",
  r: "#ff4d6d",
  d: "#a8741a",
  // Sehrgar palitrasi: to'q qizil, och qizil, olovli to'q sariq, kumush, qora
  R: "#c1121f",
  L: "#ff4d4d",
  F: "#ff9a3c",
  S: "#d9d4e0",
  K: "#1f1520",
  // Ovchi palitrasi: yashil, to'q yashil, jigarrang, och charm, oqish pat
  G: "#4f8a3a",
  D: "#1f3a1c",
  B: "#7a4a24",
  T: "#c9a26b",
  W: "#e8dcc0",
  // Mergan palitrasi: mis, jez, och jez, porox kulrangi, temir-qora, charm, qizil
  M: "#c8743a",
  J: "#d9a441",
  Y: "#ffe2a0",
  P: "#8a847a",
  N: "#2b2723",
  H: "#6a4022",
  E: "#b8322a",
  // Paladin palitrasi: oltin, to'q oltin, muqaddas nur (oq-oltin), oq tabard va kumush, oltin-bronza
  A: "#f2c14e",
  Q: "#a87a12",
  U: "#fff2b0",
  V: "#fbf8ec",
  Z: "#7a5a12",
  // Samuray palitrasi: sakura pushti, to'q pushti, oqish pushti
  C: "#ff8fb8",
  I: "#b8456e",
  O: "#ffd6e6",
};
export const UPGRADE_ICONS: Record<string, readonly string[]> = {
  // Samuray kartalari (C — sakura pushti, I — to'q pushti, O — oqish pushti)
  sheart: [
    "............",
    ".XXX....XXX.",
    "XXOXX..XXXXX",
    "XOXXXXXXXXXX",
    "XXXXXOXXXXXX",
    "XXXXOOOXXXXX",
    ".XXXXOXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  // Ninja kartalari: ikki katana, shuriken, tutun, orqadan zarba, zaharli shuriken, super kartalari
  // Bo'ri-qiz kartalari: panja, sakrash, g'azab, qon so'rash, oy g'azabi, to'da
  claw: [
    "..S...S...S.",
    "..S...S...S.",
    "..SS..SS..SS",
    "...S...S...S",
    "...SS..SS..S",
    "..XXXXXXXXX.",
    ".XXXXXXXXXX.",
    ".XXoXXXXXXX.",
    ".XXXXXXXXX..",
    "..XXXXXXX...",
    "...KKKKK....",
    "............",
  ],
  wolfleap: [
    "........SS..",
    ".......SXXS.",
    "......SXXXS.",
    ".....SXXS...",
    "....SXXS....",
    "...SXXS.....",
    "..SXXS......",
    "............",
    ".o..o..o..o.",
    "..oXXXXXXo..",
    ".XXXXXXXXXX.",
    "............",
  ],
  rage: [
    "............",
    ".X........X.",
    ".XX......XX.",
    ".XXX....XXX.",
    "..XXXXXXXX..",
    "..XrrXXrrX..",
    "..XrrXXrrX..",
    "..XXXXXXXX..",
    "...XKKKKX...",
    "...XoKoKX...",
    "....XXXX....",
    "............",
  ],
  bloodclaw: [
    "............",
    "..rr...rr...",
    ".rrrr.rrrr..",
    "rrrrrrrrrrr.",
    "rrSrrrSrrrr.",
    "rrSrrrSrrSr.",
    ".rSrrrSrrSr.",
    "..rrrrrrrS..",
    "...rrrrrr...",
    "....rrrr....",
    ".....rr.....",
    "............",
  ],
  moonhowl: [
    "......XXXX..",
    ".....XXooXX.",
    "....XXo..XX.",
    "....XX....X.",
    "....XXo..XX.",
    ".....XXooXX.",
    "..K...XXXX..",
    ".KK.........",
    ".KKK........",
    "KKKKK.......",
    "KKKKKK......",
    "............",
  ],
  pack: [
    "............",
    ".X.X....X.X.",
    ".XXX....XXX.",
    ".XoX....XoX.",
    "XXXXX..XXXXX",
    "XXXX....XXXX",
    "..XXXXXXXX..",
    "..XXXXXXXX..",
    "..X..X.X..X.",
    "..X..X.X..X.",
    ".o.o..o.o.o.",
    "............",
  ],
  // Rohiba kartalari: kaft, nur kafti, muqaddas iz, rahm, ko'zni qamashtiruvchi nur, lotos, nur oqimi
  palm: [
    "....X.X.....",
    "..X.X.X.X...",
    "..X.X.X.X...",
    "..X.X.X.X...",
    "..XXXXXXX.X.",
    "..XXXXXXXXX.",
    "..XXXXXXXX..",
    "..XXXXXXX...",
    "...XXXXX....",
    "...AAAAA....",
    "...AQQQA....",
    "............",
  ],
  beam: [
    "............",
    "...U........",
    "..UAU.......",
    ".UAXXAAAAAAU",
    "UAXooXXXXXXo",
    ".UAXXAAAAAAU",
    "..UAU.......",
    "...U........",
    "............",
    "....U...U...",
    "...UAU.UAU..",
    "....U...U...",
  ],
  holytrail: [
    "..........U.",
    ".........UAU",
    "......X...U.",
    ".....XXX....",
    ".....XXX..U.",
    "......X..UAU",
    "..X.......U.",
    ".XXX........",
    ".XXX....U...",
    "..X....UAU..",
    "........U...",
    "............",
  ],
  mercy: [
    "............",
    "..XX...XX...",
    ".XXXX.XXXX..",
    "XXXXXXXXXXX.",
    "XXXXXoXXXXX.",
    "XXXXoooXXXX.",
    ".XXXXoXXXX..",
    "..XXXXXXX...",
    "...XXXXX....",
    "....XXX.....",
    ".....X......",
    "............",
  ],
  dazzle: [
    ".....A......",
    "..A..A..A...",
    "...A...A....",
    ".....XX.....",
    "..XXXXXXXX..",
    ".XXooooooXX.",
    "XXoooAAoooXX",
    ".XXooooooXX.",
    "..XXXXXXXX..",
    "...A...A....",
    "..A..A..A...",
    ".....A......",
  ],
  lotus: [
    ".....XX.....",
    "....XUUX....",
    "..X.XUUX.X..",
    ".XUXXUUXXUX.",
    ".XUUXUUXUUX.",
    "XXUUUXXUUUXX",
    "XUXUUUUUUXUX",
    ".XXXUUUUXXX.",
    "..XXXXXXXX..",
    "AAAAAAAAAAAA",
    ".QQQQQQQQQQ.",
    "............",
  ],
  lightflow: [
    ".....U......",
    "....UAU.....",
    "...UAXAU....",
    "..U.AXA.U...",
    ".....X......",
    "..U..X..U...",
    ".UAU.X.UAU..",
    "..X..X..X...",
    "..X..X..X...",
    "..X.....X...",
    ".AAAAAAAAA..",
    "............",
  ],
  twinblades: [
    "o..........o",
    "oX........Xo",
    ".oX......Xo.",
    "..oX....Xo..",
    "...oX..Xo...",
    "....oXXo....",
    "....SooS....",
    "...rS..Sr...",
    "..rr....rr..",
    ".rK......Kr.",
    "KK........KK",
    "K..........K",
  ],
  shuriken: [
    ".....oo.....",
    ".....SX.....",
    "....SXX.....",
    "....SXX.....",
    "oSSSXKKXXXXo",
    "oXXXXKKXSSSo",
    ".....XXS....",
    ".....XXS....",
    ".....XS.....",
    ".....oo.....",
    "............",
    "............",
  ],
  vanish: [
    "............",
    "....XXX.....",
    "..XXSSSXX...",
    ".XSSooSSSX..",
    ".XSoSSSSSXX.",
    "XSSSSKKSSSSX",
    "XSSSKrrKSSSX",
    ".XSSSKKSSSX.",
    "..XXSSSSXX..",
    "....XXXX....",
    "..X......X..",
    ".X........X.",
  ],
  backstab: [
    "..KKKKKKKK..",
    ".KKKKKKKKKK.",
    "KKKKKKKKKKKK",
    "KKrrKKKKrrKK",
    "KKKKKKKKKKKK",
    ".KKKKKKKKKK.",
    "..........oo",
    ".........oXo",
    "........oXo.",
    "..XX...oXo..",
    "...XXrro....",
    "....rr......",
  ],
  poisonstar: [
    ".....oo.....",
    ".....SX.....",
    "....SXX.....",
    "oSSSXggXXXXo",
    "oXXXXggXSSSo",
    ".....XXS....",
    ".....XS.....",
    ".....oo..g..",
    ".........g..",
    "........ggg.",
    "........ggg.",
    ".........g..",
  ],
  smokeveil: [
    "..SS....SS..",
    ".SooS..SooS.",
    "SoXXoSSoXXoS",
    "SXXXXXXXXXXS",
    ".SXXKKKKXXS.",
    "..SXKrrKXS..",
    "..SXKKKKXS..",
    ".SXXXXXXXXS.",
    "SXXXooooXXXS",
    "SXXoSSSSoXXS",
    ".SSS....SSS.",
    "............",
  ],
  shadowtrail: [
    "............",
    "...KKK......",
    "..KKKKK.....",
    "..KrKrK..XX.",
    "..KKKKK.XoX.",
    "...KKKXXXX..",
    "..XXKKK.....",
    ".XX.KKK..XX.",
    "....K.K.XoX.",
    "...KK.KKXX..",
    "..X.X.X.....",
    ".X.X.X......",
  ],
  katana: [
    "..........oo",
    ".........oXo",
    "........oXo.",
    ".......oXo..",
    "......oXo...",
    ".....oXo....",
    "....oXo.....",
    "..rroo......",
    "...rr.......",
    "..K.rr......",
    ".K..........",
    "K...........",
  ],
  longiai: [
    "............",
    "..........oo",
    "........ooXo",
    "......ooXXo.",
    "....ooXXoo..",
    "..ooXXoo....",
    "ooXXoo......",
    "oXoo........",
    "oo......C...",
    ".....C......",
    "..C.........",
    "............",
  ],
  quickdraw: [
    "............",
    "X.X.........",
    ".........oo.",
    "X.X....ooXo.",
    ".....ooXXo..",
    "X.X.oXXoo...",
    "...KKoo.....",
    "..KrK.......",
    ".KrK........",
    "KKK.........",
    "............",
    "............",
  ],
  windstep: [
    "............",
    "....XXXX....",
    "...X....X...",
    "........X...",
    "XXXXXXXX....",
    "............",
    "XXXXXXXXXX..",
    "..........X.",
    ".....C...X..",
    "....CCC.....",
    ".....C......",
    "............",
  ],
  thirst: [
    ".....KK.....",
    ".....KK.....",
    "....rrrr....",
    ".....oo.....",
    ".....oo.....",
    ".....oo.....",
    ".....oo.....",
    ".....oo.....",
    "......o.....",
    "............",
    ".....XX.....",
    ".....XX.....",
  ],
  steelback: [
    "o..........o",
    ".o...XX...o.",
    "..o.XXXX.o..",
    "...oXXXXo...",
    "....oXXo....",
    ".....oo.....",
    "....o..o....",
    "...o.XX.o...",
    "..K..XX..K..",
    ".K...XX...K.",
    "K..........K",
    "............",
  ],
  step2: [
    "............",
    "............",
    ".X....X.....",
    "..X....X....",
    "...X....X...",
    "....X....X..",
    "...X....X...",
    "..X....X....",
    ".X....X.....",
    "............",
    "............",
    "............",
  ],
  tea: [
    "............",
    "....o..o....",
    "...o..o.....",
    "....o..o....",
    "............",
    ".KKKKKKKK...",
    ".KXXXXXXKKK.",
    ".KXXXXXXK.K.",
    ".KXXXXXXKKK.",
    "..KXXXXK....",
    "...KKKK.....",
    "............",
  ],
  twincut: [
    "X..........X",
    ".X........X.",
    "..X......X..",
    "...X....X...",
    "....X..X....",
    ".....oo.....",
    ".....oo.....",
    "....X..X....",
    "...X....X...",
    "..X......X..",
    ".X........X.",
    "X..........X",
  ],
  petalstorm: [
    "............",
    ".....XX.....",
    "....XXXX....",
    ".XX.XXXX.XX.",
    "XXXX.CC.XXXX",
    "XXXXCooCXXXX",
    ".XX.CooC.XX.",
    "....XCCX....",
    "...XXX.XXX..",
    "...XXX.XXX..",
    "....X...X...",
    "............",
  ],
  coldblood: [
    ".....XX.....",
    ".....XX.....",
    "....XXXX....",
    "....XXXX....",
    "...XXXXXX...",
    "..XXoXXXXX..",
    "..XoXXXXXX..",
    "..XoXXXXXX..",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    "............",
  ],
  pheart: [
    "............",
    ".XXX....XXX.",
    "XXUXX..XXXXX",
    "XUXXXUXXXXXX",
    "XXXXXUXXXXXX",
    "XXXUUUUUXXXX",
    ".XXXXUXXXXX.",
    "..XXXUXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  greatblade: [
    ".....VV.....",
    "....VVVV....",
    "....VXXV....",
    "....VXXV....",
    "....VXXV....",
    "....VXXV....",
    "....VXXV....",
    "..UUUUUUUU..",
    "..UUUUUUUU..",
    ".....ZZ.....",
    ".....ZZ.....",
    "....UUUU....",
  ],
  skyblade: [
    "U.........VV",
    "..U......VXV",
    "........VXV.",
    "U......VXV..",
    "......VXV...",
    ".....VXV....",
    "..U.VXV.....",
    "..UUXV......",
    "...UU.......",
    "..Z.UU......",
    ".Z..........",
    "UU..........",
  ],
  resolve: [
    "............",
    "...XX.XX....",
    "..XXXXXXXX..",
    "..XUXUXUXX..",
    "..XXXXXXXXX.",
    "..XXXXXXXXX.",
    "..QXXXXXXXQ.",
    "...XXXXXXQ..",
    "...QXXXXQ...",
    "....AAAA....",
    "....AUUA....",
    "....AAAA....",
  ],
  path: [
    "........U...",
    "........UU..",
    "..XXX.UUUUU.",
    "..XUX...UU..",
    "..XXX...U...",
    "..XXX.......",
    "..XXXX......",
    "..XXXXXXX...",
    "..XUXXXXXX..",
    ".ZZZZZZZZZZ.",
    ".ZZZZZZZZZZ.",
    "............",
  ],
  faith: [
    "...UUUUUU...",
    "..U......U..",
    "...UUUUUU...",
    "............",
    "..XXXXXXXX..",
    "..XAXXXXAX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    ".....XX.....",
    "....XXXX....",
    "...ZZZZZZ...",
  ],
  avenger: [
    "U....XX....U",
    ".U..XXXX..U.",
    "..XXXXXXXX..",
    ".XXVVVVVVXX.",
    ".XXVAAAAVXX.",
    "UXXVAUUAVXXU",
    ".XXVAAAAVXX.",
    ".XXVVVVVVXX.",
    "..XXXXXXXX..",
    ".U.XXXXXX.U.",
    "U...XXXX...U",
    "............",
  ],
  hamla2: [
    "............",
    "XX....XX....",
    ".XX....XX...",
    "..XX....XX..",
    "...XX....XX.",
    "....UU....UU",
    "....UU....UU",
    "...XX....XX.",
    "..XX....XX..",
    ".XX....XX...",
    "XX....XX....",
    "............",
  ],
  prayer: [
    ".....UU.....",
    "....UAAU....",
    ".....UU.....",
    "....X..X....",
    "...XX..XX...",
    "...XX..XX...",
    "..XXX..XXX..",
    "..XXXXXXXX..",
    "..XVXXXXVX..",
    "...XXXXXX...",
    "..ZZZZZZZZ..",
    "..ZZZZZZZZ..",
  ],
  shockwave: [
    "............",
    "......X.....",
    "...X...X....",
    "....X...X...",
    "Z....X...X..",
    "ZZ...X...UX.",
    "ZZ...X...UX.",
    "Z....X...X..",
    "....X...X...",
    "...X...X....",
    "......X.....",
    "............",
  ],
  // SUPER kartalari: quyosh qalqoni va ikki nur
  sunshield: [
    "....UUUU....",
    "..UUXXXXUU..",
    ".UXXXXXXXXU.",
    ".UXXAUUAXXU.",
    ".UXAUVVUAXU.",
    ".UXAUVVUAXU.",
    ".UXXAUUAXXU.",
    ".UXXXXXXXXU.",
    "..UXXXXXXU..",
    "...UXXXXU...",
    "....UXXU....",
    ".....UU.....",
  ],
  secondjudgment: [
    "..UU....UU..",
    "..XX....XX..",
    "..XX....XX..",
    "..XV....XV..",
    "..XX....XX..",
    "..XX....XX..",
    "..XV....XV..",
    "..XX....XX..",
    ".AXXA..AXXA.",
    "UXVVXUUXVVXU",
    ".AXXA..AXXA.",
    "............",
  ],
  // SUPER kartalari (MING KESIM): ikkinchi nafas (yarim to'lgan shar) va gulbarg pardasi
  secondbreath: [
    "....XXXX....",
    "..XX....XX..",
    ".X........X.",
    ".X........X.",
    "X..........X",
    "XUUUUUUUUUUX",
    "XAAAAAAAAAAX",
    "XAAVAAAAVAAX",
    ".XAAAAAAAAX.",
    ".XAAAVAAAAX.",
    "..XXAAAAXX..",
    "....XXXX....",
  ],
  doublehorizon: [
    "....X..X....",
    "..XU....UX..",
    ".XU......UX.",
    "XU...XX...UX",
    "XA...XX...AX",
    "XA..XVVX..AX",
    "XA..XVVX..AX",
    "XA...XX...AX",
    "XU...XX...UX",
    ".XU..XX..UX.",
    "..XU....UX..",
    "....X..X....",
  ],
  wideblade: [
    ".X..XX......",
    "XVX..XUX....",
    ".V....XUX...",
    ".V.....XUX..",
    ".V......XUX.",
    ".V......XVAX",
    ".V......XVAX",
    ".V......XUX.",
    ".V.....XUX..",
    ".V....XUX...",
    "XVX..XUX....",
    ".X..XX......",
  ],
  // OSMON TOSHI kartalari: uchta kichik meteor dumi / cho'g'langan krater
  meteorrain: [
    "......X...F.",
    ".....XF..FL.",
    "X...XF..XLR.",
    ".F.XF..XLRX.",
    "FLRX..XLRX..",
    "LRRX.XLRX..X",
    "RRX..LRX..XF",
    "XX..XRX..XFL",
    "...XRX..XLR.",
    "..XLRX.XLRX.",
    "..LRX..LRRX.",
    "..XX...XXX..",
  ],
  eternalcrater: [
    "....F..F....",
    "...F.FF.F...",
    "....FLLF....",
    "...F.LL.F...",
    "............",
    "..XKKKKKKX..",
    ".XKRFLLFRKX.",
    "XKRFLLLLFRKX",
    "XKRRFLLFRRKX",
    ".XKRRFFRRKX.",
    "..XKKKKKKX..",
    "...XXXXXX...",
  ],
  // O'N O'Q OVI kartalari: osmonga yelpig'ich bo'lib uchgan beshta o'q / o'q va zanjir portlash
  fifteenarrows: [
    "X....X....X.",
    "XX..XWX..XX.",
    ".TX..T..XT..",
    "..T..T..T...",
    "...T.T.T....",
    "....TTT.....",
    "X..BBGBB..X.",
    "XT.BGGGB.TX.",
    ".TTBGGGBTT..",
    "...BBGBB....",
    "....DDD.....",
    "............",
  ],
  chainblast: [
    "........WWX.",
    ".......TWX..",
    "......T.....",
    ".....T......",
    "..G.T..G....",
    ".GDG..GDG...",
    "GDWDGGDWDG..",
    ".GDG..GDG...",
    "..G....G....",
    "....G.......",
    "...GDG......",
    "....G.......",
  ],
  // CHEKSIZ O'Q kartalari: qizigan stvol / quyosh botayotgan dasht va uzun soya
  hotsteel: [
    "...Y..Y.....",
    "....Y..Y....",
    "...Y..Y.....",
    "............",
    "XXXXXXXXXX..",
    "XFFFLLLLFMX.",
    "XXXXXXXXMMX.",
    "......XHHX..",
    ".....XHHX...",
    "....XHHX....",
    "....XXX.....",
    "............",
  ],
  longprairie: [
    "............",
    "....JJJJ....",
    "...JYYYYJ...",
    "..JYYYYYYJ..",
    "MMMMMMMMMMMM",
    "HHHHHHHHHHHH",
    "HHH.HHHHHHHH",
    "HH...HHHHHHH",
    "HHHN..HHHHHH",
    "HHHNN...HHHH",
    "HHHHNNN....H",
    "HHHHHHHNNN..",
  ],
  petalveil: [
    "....U..U....",
    "...UAUUAU...",
    "....UAAU....",
    ".U...UU...U.",
    "UAU......UAU",
    ".UAU....UAU.",
    "..U..XX..U..",
    ".....XX.....",
    ".U..XXXX..U.",
    "UAU.XXXX.UAU",
    ".UAU.XX.UAU.",
    "..U......U..",
  ],
  aura: [
    ".....UU.....",
    "..U..XX..U..",
    "...XXXXXX...",
    "..XXAAAAXX..",
    "..XAAUUAAX..",
    "UXXAUVVUAXXU",
    "UXXAUVVUAXXU",
    "..XAAUUAAX..",
    "..XXAAAAXX..",
    "...XXXXXX...",
    "..U..XX..U..",
    ".....UU.....",
  ],
  heart: [
    "............",
    ".XXX....XXX.",
    "XXoXX..XXXXX",
    "XoXXXXXXXXXX",
    "XXXXXXXXXXXX",
    "XXXXXXXXXXXX",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  blade: [
    "..........oX",
    ".........oXX",
    "........oXX.",
    ".......oXX..",
    "......oXX...",
    ".....oXX....",
    ".k..oXX.....",
    "..koXX......",
    "...kk.......",
    "..kkkk......",
    ".kk..k......",
    "kk..........",
  ],
  reach: [
    "............",
    "............",
    ".k..........",
    ".kkooooooo..",
    "kkkXXXXXXXXX",
    ".kkXXXXXXXX.",
    ".k..........",
    "............",
    ".o........o.",
    "oooooooooooo",
    ".o........o.",
    "............",
  ],
  haste: [
    "...XXXXXX...",
    "..XoooXooX..",
    ".XooooXoooX.",
    "XoooooXooooX",
    "XoooooXooooX",
    "XoooooXXXXoX",
    "XooooooooooX",
    "XooooooooooX",
    ".XooooooooX.",
    "..XooooooX..",
    "...XXXXXX...",
    "............",
  ],
  wind: [
    "............",
    "X...........",
    "XX..........",
    "XXX.........",
    "XoXX........",
    "XXoXXX......",
    ".XXoXXXX....",
    ".XXXoXXXXX..",
    "..XXXoXXXXXX",
    "...XXXXoXXX.",
    "....XXXXX...",
    "......XX....",
  ],
  vamp: [
    ".....XX.....",
    ".....XX.....",
    "....XXXX....",
    "....XXXX....",
    "...XXXXXX...",
    "..XXXXXXXX..",
    "..XoXXXXXX..",
    ".XXoXXXXXXX.",
    ".XXoXXXXXXX.",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
  ],
  thorns: [
    "X....XX....X",
    ".X.XXXXXX.X.",
    "..XooooooX..",
    ".XXoXXXXoXX.",
    "XXXoXXXXoXXX",
    ".XXoXXXXoXX.",
    "..XoXXXXoX..",
    ".XXXoXXoXXX.",
    "X.XXXooXXX.X",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
  ],
  dash2: [
    "............",
    "X.....X.....",
    "XX....XX....",
    "oXX...oXX...",
    ".oXX...oXX..",
    "..oXX...oXX.",
    "..oXX...oXX.",
    ".oXX...oXX..",
    "oXX...oXX...",
    "XX....XX....",
    "X.....X.....",
    "............",
  ],
  mend: [
    "....kkkk....",
    ".....XX.....",
    ".....XX.....",
    "....XXXX....",
    "..XXXXXXXX..",
    ".XoXXXXXXXX.",
    ".XggggggggX.",
    "XgoggggggggX",
    "XggggggggggX",
    "XggggggggggX",
    ".XggggggggX.",
    "..XXXXXXXX..",
  ],
  // ---- Sehrgar kartalari: qilich yoki tig'siz ----
  // Sehrgar: to'q qizil sehrli yurak, ichida olovli yulduzcha
  mheart: [
    "............",
    ".XXX....XXX.",
    "XXoXX..XXXXX",
    "XoXXXXXXXXXX",
    "XXXXXFXXXXXX",
    "XXXXFFFXXXXX",
    ".XXXXFXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  // Olovli sehrli shar
  fireball: [
    "........L...",
    "......LXL...",
    "....LXXXXL..",
    "...LXXLLXXL.",
    "..LXXLooLXX.",
    ".LXXLoooLXL.",
    ".XXXLoooLX..",
    ".XXXXLLLXX..",
    "..XXXXXXX...",
    "...XXXXX....",
    "............",
    "............",
  ],
  // Keng sehrli halqa, markazida qizil shar
  ring: [
    "....XXXX....",
    "..XX....XX..",
    ".X........X.",
    ".X...RR...X.",
    "X...RFFR...X",
    "X...RFoR...X",
    "X...RFFR...X",
    "X....RR....X",
    ".X........X.",
    ".X........X.",
    "..XX....XX..",
    "....XXXX....",
  ],
  // Afsun kitobi: qizil muqova, oltin varaqlar
  book: [
    "............",
    ".RRRR..RRRR.",
    "RXXXXRRXXXXR",
    "RXKKXRRXKKXR",
    "RXXXXRRXXXXR",
    "RXKKXRRXLLXR",
    "RXXXXRRXLLXR",
    "RXKKXRRXXXXR",
    "RXXXXRRXXXXR",
    ".RRRRXXRRRR.",
    "....RRRR....",
    "............",
  ],
  // Qanotli kumush yulduz, qizil iz
  wstar: [
    ".....X......",
    ".....X......",
    "....XLX.....",
    "XXXXXLXXXXX.",
    ".XXXLLLXXX..",
    "..XXXLXXX...",
    "..XX.X.XX...",
    ".XX.....XX..",
    "LL.......LL.",
    ".LL.....LL..",
    "..L.....L...",
    "............",
  ],
  // Qizil ruh alangasi
  spirit: [
    ".....X......",
    "....XX......",
    "....XXX.X...",
    "...XXXX.XX..",
    "..XXXFXXXX..",
    "..XXFFXXXX..",
    ".XXFFFFXXXX.",
    ".XXFoooFXXX.",
    ".XXFKoFKXXX.",
    "..XXFFFFXX..",
    "...XXXXXX...",
    "....XXXX....",
  ],
  // Kumush-oq ayoz kristali, qizil yadro
  ice: [
    ".....X......",
    "...X.X.X....",
    "....XXX.....",
    ".X..XoX..X..",
    "..X.XLX.X...",
    "XXXXLLLXXXX.",
    "..X.XLX.X...",
    ".X..XoX..X..",
    "....XXX.....",
    "...X.X.X....",
    ".....X......",
    "............",
  ],
  // Portal — qizil chekkali ikki qora halqa
  portal: [
    "............",
    ".XXX....XXX.",
    "XKKKX..XKKKX",
    "XKFKX..XKFKX",
    "XFoFX..XFoFX",
    "XFoFX..XFoFX",
    "XKFKX..XKFKX",
    "XKKKX..XKKKX",
    ".XXX....XXX.",
    "..S......S..",
    "...SSSSSS...",
    "............",
  ],
  // Shifobaxsh iksir — kumush shishada qizil suyuqlik
  elixir: [
    "....SSSS....",
    ".....SS.....",
    ".....SS.....",
    "....SooS....",
    "...SXXXXS...",
    "..SXoXXXXS..",
    ".SXoXXXXXXS.",
    ".SXXXXXXXXS.",
    ".SXXXXFXXXS.",
    "..SXXFFFXS..",
    "...SSSSSS...",
    "............",
  ],
  // Uch shar — yelpig'ich
  orbs: [
    "..........XX",
    ".........XoX",
    "...RR....XX.",
    "..RRR.......",
    "XX......XX..",
    "XoX....XoX..",
    ".XX....XX...",
    "........RR..",
    "...XX..RRR..",
    "..XoX.......",
    "..XX........",
    "FF..........",
  ],
  // Teshuvchi shar — shar nishonni teshib o'tadi
  crystal: [
    "............",
    ".....SS.....",
    ".....SS.....",
    ".....SS..XX.",
    "....FSS.XooX",
    "FF.FFFFFXooX",
    "....FSS.XooX",
    ".....SS..XX.",
    ".....SS.....",
    ".....SS.....",
    "............",
    "............",
  ],
  // ---- Ovchi kartalari: yashil-jigarrang uslub ----
  // Ovchi yuragi — barg o'ralgan yurak
  hheart: [
    "......GG....",
    "..XX.GGDXX..",
    ".XXXXGDXXXX.",
    "XXoXXXXXXXXX",
    "XoXXXXXXXXXX",
    "XXXXXXXXXXXX",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  // O'tkir uch — o'q uchi va dastasi
  arrowhead: [
    "..........XX",
    ".........XoX",
    "........XXX.",
    ".......BXX..",
    "......BB....",
    ".....BB.....",
    "....BB......",
    "...BB.......",
    "..BB........",
    ".WBW........",
    "W..W........",
    "..W.........",
  ],
  // Uzoq nishon — nishon doirasi
  scope: [
    "....XXXX....",
    "..XX....XX..",
    ".X...BB...X.",
    ".X..B..B..X.",
    "X..B.XX.B..X",
    "X..B.XX.B..X",
    "X...B..B...X",
    ".X...BB...X.",
    ".X........X.",
    "..XX....XX..",
    "....XXXX....",
    "............",
  ],
  // Tez kamon — kamon va o'q
  bow: [
    "....BBW.....",
    "...B..W.....",
    "..B...W.....",
    ".B....W.....",
    ".B....W.....",
    "WWXXXXXXXXoX",
    ".B....W.....",
    ".B....W.....",
    "..B...W.....",
    "...B..W.....",
    "....BBW.....",
    "............",
  ],
  // O'rmon qadami — barg
  leaf: [
    "..........X.",
    "........XXX.",
    "......XXXXX.",
    "....XXXGXXX.",
    "...XXXGXXXX.",
    "..XXXGXXXX..",
    "..XXGXXXX...",
    ".XXGXXXX....",
    ".XGXXX......",
    ".G..........",
    "G...........",
    "............",
  ],
  // Ov o'ljasi — tish va qon tomchisi
  fang: [
    "............",
    ".WWWWWWWWWW.",
    ".WTWWWWWWTW.",
    "..WWW..WWW..",
    "..WWW..WWW..",
    "...WW..WW...",
    "...W....W...",
    "............",
    "....r.......",
    "...rrr......",
    "...ror......",
    "....r.......",
  ],
  // Tikanli plash — tikanli shox
  thorn: [
    "............",
    "....X...X...",
    "....XX.XX...",
    "BBBBBBBBBBBB",
    "TBBBBBBBBBBT",
    "...XX.XX....",
    "...X...X....",
    "............",
    "..X....X....",
    "..XX..XX....",
    "BBBBBBBBBBBB",
    "...XX..XX...",
  ],
  // Ikki karra sakrash — charm etiklar
  boots: [
    "............",
    "..BBB.......",
    "..BBB.......",
    "..BBB...BBB.",
    "..BTB...BBB.",
    "..BBB...BTB.",
    ".XBBB...BBB.",
    "XXBBBB.XBBB.",
    "XBBBBBBXBBBB",
    "XTTTTTTXBBBB",
    "........TTTT",
    "............",
  ],
  // Shifobaxsh o't — dorivor o't
  herb: [
    ".....X......",
    "....XXX..X..",
    "...XXXXXXXX.",
    "..XXGXXXGX..",
    "...XXGXGXX..",
    "..X..GGG..X.",
    ".XXX..G.XXX.",
    ".XXXX.GXXXX.",
    "..XX..G..XX.",
    "......G.....",
    ".....BBB....",
    "....BBBBB...",
  ],
  // Uch o'q — yelpig'ich
  arrows3: [
    "o....o....o.",
    "XX...X...XX.",
    ".XX..X..XX..",
    "..B..B..B...",
    "...B.B.B....",
    "...B.B.B....",
    "....BBB.....",
    "....BBB.....",
    ".....B......",
    "....WWW.....",
    "...W.W.W....",
    "............",
  ],
  // Zaharli uch — zahar tomgan o'q uchi
  venom: [
    "..........XX",
    ".........XoX",
    "........XXX.",
    ".......BBX..",
    "......BB....",
    ".....BB.....",
    "...BBB......",
    "..BB........",
    ".XX.........",
    "XoX.........",
    "XXX.........",
    ".X..........",
  ],
  // ---- Mergan kartalari: mis, jez va porox kulrangi uslubi ----
  // Qaysar yurak — temir tasma bilan bog'langan mis yurak
  gheart: [
    "............",
    ".XXX....XXX.",
    "XXYXX..XXXXX",
    "XYXXXXXXXXXX",
    "PPPPPPPPPPPP",
    "PYPPPPPPPPYP",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "....XXXX....",
    ".....XX.....",
    "............",
  ],
  // Og'ir o'q — mis uchli katta patron
  slug: [
    ".....MM.....",
    "....MMMM....",
    "....MMMM....",
    "...MMMMMM...",
    "...NNNNNN...",
    "...XYXXXX...",
    "...XYXXXX...",
    "...XYXXXX...",
    "...XYXXXX...",
    "...XXXXXX...",
    "..HHHHHHHH..",
    "..HHHHHHHH..",
  ],
  // Uzoq nishon — nishon halqasi va temir to'r
  sight: [
    "....XXXX....",
    "..XX.MM.XX..",
    ".X...MM...X.",
    ".X........X.",
    "X..........X",
    "XMM..YY..MMX",
    "XMM..YY..MMX",
    "X..........X",
    ".X........X.",
    ".X...MM...X.",
    "..XX.MM.XX..",
    "....XXXX....",
  ],
  // Tez qo'l — aylanayotgan bo'sh baraban
  cylinder: [
    "YY..XXXX....",
    "Y.XXXNNXXX..",
    ".XNNXNNXNNX.",
    ".XNNXXXXNNX.",
    "XXXXXNNXXXXX",
    "XXXXNYYNXXXX",
    "XXXXNYYNXXXX",
    "XXXXXNNXXXXX",
    ".XNNXXXXNNX.",
    ".XNNXNNXNNX.",
    "..XXXNNXXX.Y",
    "....XXXX..YY",
  ],
  // Chaqqon oyoq — shporali charm etik, ortida chang
  spur: [
    "..XXXXX.....",
    "..XHXXX.....",
    "..XXXXX.....",
    "..XXXXX.....",
    "..XXXXX.....",
    "..XXXXX.....",
    "..XXXXXX....",
    "Y.XXXXXXXX..",
    "YYXXXXXXXXX.",
    "Y.HHHHHHHHH.",
    "............",
    ".PP.PPP.PP..",
  ],
  // Ov puli — ichida yurak bo'lgan oltin hamyon
  bounty: [
    "....MMMM....",
    ".....MM.....",
    "....XXXX....",
    "...XXXXXX...",
    "..XXXXXXXX..",
    ".XXXEXXEXXX.",
    ".XXEEEEEEXX.",
    ".XXXEEEEXXX.",
    ".XXXXEEXXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "............",
  ],
  // Temir kamzul — yelkasida tikanli, mis tugmali temir kamzul
  vest: [
    ".Y.XX..XX.Y.",
    ".YXXX..XXXY.",
    ".XXXX..XXXX.",
    "XXXXXJJXXXXX",
    "XXXXXNNXXXXX",
    "XXXXXJJXXXXX",
    "XXXXXNNXXXXX",
    "XXXXXJJXXXXX",
    "XXXXXNNXXXXX",
    ".XXXXXXXXXX.",
    ".XXXX..XXXX.",
    ".XX......XX.",
  ],
  // Ikki karra sirpanish — chang qoldiradigan ikki strelka
  slide2: [
    "............",
    "X.....X.....",
    "XX....XX....",
    "PXX...PXX...",
    ".PXX...PXX..",
    "..PXX...PXX.",
    "..PXX...PXX.",
    ".PXX...PXX..",
    "PXX...PXX...",
    "XX....XX....",
    "X.....X.....",
    "............",
  ],
  // Dori shishasi — po'kakli mis shisha, ichida qizil dori
  flask: [
    ".....HH.....",
    ".....HH.....",
    "....XXXX....",
    ".....XX.....",
    ".....XX.....",
    "....XXXX....",
    "...XYXXXX...",
    "..XYEEEEEX..",
    "..XEEEEEEX..",
    "..XEEEEEEX..",
    "..XEEEEEEX..",
    "...XXXXXX...",
  ],
  // Katta baraban — 8 ta o'q joylangan baraban
  drum: [
    "...XXXXXX...",
    "..XXXYYXXX..",
    ".XYYXXXXYYX.",
    ".XYYXXXXYYX.",
    "XXXXXNNXXXXX",
    "XYYXNNNNXYYX",
    "XYYXNNNNXYYX",
    "XXXXXNNXXXXX",
    ".XYYXXXXYYX.",
    ".XYYXXXXYYX.",
    "..XXXYYXXX..",
    "...XXXXXX...",
  ],
  // Rikoshet — devordan qaytgan o'q izi va uchqun
  ricochet: [
    "..........PP",
    "YY........PP",
    "..XX......PP",
    "....XX....PP",
    "......XX.YPP",
    "........XXPP",
    "......XX.YPP",
    "....XX....PP",
    "..XX......PP",
    "XX........PP",
    "..........PP",
    "..........PP",
  ],
  // Do'kon: omad tumori — taqa ichida yurak
  luck: [
    "............",
    ".XX......XX.",
    "XoX......XXX",
    "XoX......XXX",
    "XXX.r..r.XXX",
    "XXX.rrrr.XXX",
    "XXX..rr..XXX",
    ".XXX....XXX.",
    ".XXXX..XXXX.",
    "..XXXXXXXX..",
    "...XXXXXX...",
    "............",
  ],
  // Yutuq kubogi
  trophy: [
    "............",
    ".XXXXXXXXXX.",
    "XXoXXXXXXXXX",
    "X.XoXXXXXX.X",
    "X.XoXXXXXX.X",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "....XXXX....",
    ".....XX.....",
    "....XXXX....",
    "...dddddd...",
    "...dddddd...",
  ],
  // Sovg'a qutisi (kunlik sovg'a): X — quti rangi, qizil lenta
  gift: [
    "..rr....rr..",
    ".r..r..r..r.",
    "..rrrrrrrr..",
    "XXXXXrrXXXXX",
    "XXXXXrrXXXXX",
    "dddddrrddddd",
    ".XXXXrrXXXX.",
    ".XoXXrrXXXX.",
    ".XoXXrrXXXX.",
    ".XXXXrrXXXX.",
    ".XXXXrrXXXX.",
    ".ddddrrdddd.",
  ],
  // Oltin tanga
  coin: [
    "....XXXX....",
    "..XXXXXXXX..",
    ".XXoodddXXX.",
    ".XoXXXXXXdX.",
    "XXoXXddXXXdX",
    "XXXXdXXXXXdX",
    "XXXXXddXXXdX",
    "XXXXXXXdXXdX",
    ".XXXddXXXdX.",
    ".XXXXXXXddX.",
    "..XXdddddX..",
    "....XXXX....",
  ],
};

const iconCache = new Map<string, HTMLCanvasElement>();

/** Kuch ikonkasini (x, y) chap-yuqori burchakdan size x size o'lchamda chizadi. */
export function renderUpgradeIcon(
  ctx: CanvasRenderingContext2D,
  id: string,
  color: string,
  x: number,
  y: number,
  size = 12,
) {
  const rows = UPGRADE_ICONS[id];
  if (!rows) return;
  const key = `${id}:${color}`;
  let canvas = iconCache.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = canvas.height = 12;
    const raster = canvas.getContext("2d");
    if (!raster) return;
    rows.forEach((row, py) =>
      [...row].forEach((ch, px) => {
        if (ch === ".") return;
        raster.fillStyle = ch === "X" ? color : (ICON_COLORS[ch] ?? color);
        raster.fillRect(px, py, 1, 1);
      }),
    );
    iconCache.set(key, canvas);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, Math.round(x), Math.round(y), size, size);
  ctx.restore();
}

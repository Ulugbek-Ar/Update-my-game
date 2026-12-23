/**
 * Abadiyat olami tarmoq protokoli: klient <-> server xabarlari (JSON matn) va ularning zod sxemalari.
 * Klient ham, server ham shu faylni ishlatadi — format bitta joyda.
 *
 * Klient faqat buyruq yuboradi (move, attack, ability, interact...), server RealmSim'ni tick qilib
 * holatni 10 Hz delta (faqat o'zgargan narsa) bilan qaytaradi. Tezlik, zarar va lut — serverda.
 */
import { t as tr } from "@/i18n";
import { z } from "zod";
import type { Hero } from "@/game/hero";
import type { AnimState } from "@/game/animation";
import type { RealmCommand, RealmEvent, RealmUi, QuestProgress, Stack } from "../sim";
import type { MobKind } from "../schema";
import type { Mark, MobState } from "../mobs";
import type { RaidNet } from "../raid";

/**
 * Protokol versiyasi: klient va server mos kelmasa — ulanish rad etiladi (v3: Kul tog'i, olov
 * sharlari; v4: gildiyalar — ism yonida teg va gerb, Gildiya zali, vodiydagi gildiya darvozasi)
 */
export const NET_VERSION = 4;
/** Xona sig'imi: to'lsa — avtomatik keyingi xona */
export const ROOM_CAP = 8;
/** Klient buyruqlarni ko'pi bilan shu chastotada yuboradi (va faqat o'zgarganda) */
export const SEND_HZ = 10;
/** Server holatni har shuncha tickda yuboradi (20 Hz / 2 = 10 Hz) */
export const SNAPSHOT_EVERY = 2;
/** Bitta xabarning eng katta hajmi (salomlashuvdagi saqlanish ham sig'adi: olam 2 hududli) */
export const MAX_MSG = 32_768;
/** Ping (va DO uyg'oqligi) — shuncha soniyada bir */
export const PING_EVERY = 4;
/** Holatlar yuboriladigan masofa (px): uzoqdagi moblar va lut yuborilmaydi */
export const AOI = 400;

/** Xona kodi: 6 belgi, chalkash belgilarsiz (0/O, 1/I yo'q) */
export const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const ROOM_CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;

export function makeRoomCode(rand: () => number = Math.random) {
  let s = "";
  for (let i = 0; i < 6; i++) s += ROOM_ALPHABET[Math.floor(rand() * ROOM_ALPHABET.length)];
  return s;
}

/** Foydalanuvchi yozgan kod: kichik harf, bo'shliq va chiziqcha kechiriladi. Yaroqsiz — null. */
export function normalizeRoomCode(s: string | null | undefined): string | null {
  const c = (s ?? "").toUpperCase().replace(/[\s-]/g, "");
  return ROOM_CODE_RE.test(c) ? c : null;
}

/** Tayyor iboralar (erkin matn yo'q — moderatsiyasiz xavfsiz) */
export const PHRASES = ["Salom!", "Bu yoqqa!", "Yordam bering!", "Rahmat!"] as const;

/** Mehmon ismi (kirgan o'yinchida — taxallus) */
export const guestName = (tag: string) => `Mehmon-${tag}`;

/** Kirgan o'yinchi (akkauntlar DO'si tasdiqlagan) */
export interface NetIdent {
  /** akkaunt raqami */
  id: number;
  nick: string;
  level: number;
  /** gildiyasi: raqami, tegi va gerbi (ism yonida ko'rinadi) */
  guild?: { id: number; tag: string; emblem: string };
}

/** Ism yonidagi gildiya belgisi tarmoqda: "TEG|gerb" ("" — gildiyasiz) */
export const netGuild = (g: { tag: string; emblem: string } | null | undefined) =>
  g ? `${g.tag}|${g.emblem}` : "";

export function parseNetGuild(s: string | undefined): { tag: string; emblem: string } | null {
  if (!s) return null;
  const i = s.indexOf("|");
  return i > 0 ? { tag: s.slice(0, i), emblem: s.slice(i + 1) } : null;
}

// ---------------- klient -> server ----------------

const HERO_IDS = [
  "knight",
  "mage",
  "hunter",
  "gunner",
  "paladin",
  "samurai",
  "shinobi",
  "priestess",
  "wolf",
  "moon",
  "necro",
] as const satisfies readonly Hero[];
const num = z.number().finite();
const axis = num.min(-1).max(1);
const id = z
  .string()
  .max(32)
  .regex(/^[a-z0-9_-]+$/);
const slot = z.number().int().min(0).max(7);

export const CommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("move"), x: axis, y: axis }),
  z.object({ type: z.literal("attack"), down: z.boolean() }),
  z.object({ type: z.literal("ability"), down: z.boolean() }),
  z.object({ type: z.literal("reload") }),
  z.object({ type: z.literal("aim"), x: num.min(-4096).max(4096), y: num.min(-4096).max(4096) }),
  z.object({ type: z.literal("interact") }),
  z.object({ type: z.literal("choose"), index: z.number().int().min(0).max(15) }),
  z.object({ type: z.literal("close") }),
  z.object({ type: z.literal("use"), slot }),
  z.object({ type: z.literal("buy"), item: id }),
  z.object({ type: z.literal("sell"), slot }),
  /** v3.14: super (eski klient yubormaydi; yangi klient faqat welcome.sup bo'lsa yuboradi) */
  z.object({ type: z.literal("super") }),
]) satisfies z.ZodType<RealmCommand>;

const list = z.array(id).max(64);

/** O'yinchining o'z progressi (RealmPlayerSave): server tekshiradi va cheklaydi. */
export const SaveSchema = z.object({
  hero: z.enum(HERO_IDS),
  x: num.min(-1e5).max(1e5),
  y: num.min(-1e5).max(1e5),
  hp: num.min(0).max(99),
  gold: z.number().int().min(0).max(10_000_000),
  inv: z.array(z.object({ item: id, n: z.number().int().min(1).max(999) }).nullable()).max(8),
  quests: z
    .record(
      id,
      z.object({
        status: z.enum(["active", "ready", "done"]),
        step: z.number().int().min(0).max(64),
        progress: z.number().int().min(0).max(9999),
      }),
    )
    .refine((q) => Object.keys(q).length <= 64),
  secrets: list,
  fragments: list,
  opened: list,
  torchStep: z.number().int().min(0).max(32),
  landmarks: list,
  kills: z.number().int().min(0).max(10_000_000),
  explored: z.string().max(24_000),
  starNight: z.number().int().min(-1).max(10_000_000),
  /** unvonlar (eski saqlashda yo'q) */
  titles: list.optional(),
});

export const HelloSchema = z.object({
  t: z.literal("hello"),
  v: z.number().int(),
  /** Mehmon raqami (4 xona): ism serverda yasaladi */
  tag: z.string().regex(/^\d{4}$/),
  hero: z.enum(HERO_IDS),
  save: SaveSchema.nullable(),
  /** asosiy o'yinda olingan darvoza kalitlari */
  keys: z.array(z.enum(["devil", "queen", "king"])).max(3),
  /** do'st chaqiruvi (kod/havola): xonadagi o'yinchi yoniga tushadi */
  near: z.boolean().optional(),
  /**
   * Akkaunt sessiyasi (kirgan o'yinchi): server uni akkauntlar DO'sida tekshiradi — ism o'rniga
   * taxallus va daraja ko'rinadi. Noto'g'ri yoki eskirgan bo'lsa — mehmon ismi.
   */
  acct: z
    .string()
    .regex(/^[A-Za-z0-9_-]{32,64}$/)
    .optional(),
  /** "Yoniga kirish": aynan shu akkaunt (do'st) yoniga tushish */
  nearAcc: z.number().int().positive().optional(),
  /** Skin id'si (v3.6; eski klient yubormaydi). Server faqat shu qahramonda mavjud id'ni oladi */
  skin: z
    .string()
    .max(32)
    .regex(/^[a-z0-9_-]+$/)
    .optional(),
  /**
   * Qahramonlar versiyasi (v3.8, heroCompat.ts): klient qaysi qahramonlarni chiza oladi. Eski klient
   * yubormaydi — unga yangi qahramon (Samuray) Ritsar bo'lib ko'rinadi.
   */
  hv: z.number().int().min(0).max(999).optional(),
});

export const ClientMsgSchema = z.discriminatedUnion("t", [
  HelloSchema,
  /** s — klient tick raqami (shu tickda buyruqlar klientda ham qo'llangan) */
  z.object({
    t: z.literal("cmd"),
    s: z.number().int().min(0),
    c: z.array(CommandSchema).min(1).max(16),
  }),
  z.object({ t: z.literal("ping"), id: z.number().int().min(0) }),
  z.object({
    t: z.literal("chat"),
    p: z
      .number()
      .int()
      .min(0)
      .max(PHRASES.length - 1),
  }),
]);

export type HelloMsg = z.infer<typeof HelloSchema>;
export type ClientMsg = z.infer<typeof ClientMsgSchema>;

/** Xom matnni tekshiradi: yaroqsiz bo'lsa null (server uni rad etadi). */
export function parseClientMsg(raw: unknown): ClientMsg | null {
  if (typeof raw !== "string" || raw.length > MAX_MSG) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  const r = ClientMsgSchema.safeParse(v);
  return r.success ? r.data : null;
}

// ---------------- server -> klient ----------------

export const ANIMS: readonly AnimState[] = ["idle", "walk", "attack", "hurt", "death"];
export const MOB_STATES: readonly MobState[] = [
  "idle",
  "wander",
  "chase",
  "windup",
  "attack",
  "recover",
  "flee",
  "return",
  "dormant",
  "wake",
  "cast",
  "fade",
];

/** Ogohlantirish belgilari turi (NetMark[0]) */
export const MARK_KINDS: readonly Mark["kind"][] = [
  "circle",
  "line",
  "crack",
  "cone",
  "stack",
  "meteor",
];

/** O'yinchi bayroqlari */
export const PF_DASH = 1,
  PF_GUARD = 2,
  PF_HIDDEN = 4,
  /** Paladin QASAM qilmoqda (aura chiziladi) */
  PF_VOW = 8,
  /**
   * Samuray (v3.8): IAI sirpanishi, IAI zaryadi (turish holati), parry pozasi. Eski klient bu
   * bitlarni bilmaydi va e'tiborsiz qoldiradi (IAI paytida PF_DASH ham yoqiq — dash ko'rinadi).
   */
  PF_IAI = 16,
  PF_CHARGE = 32,
  PF_PARRY = 64,
  /**
   * Ninja: chap qo'l qilichi uradi (aks holda — o'ng). Shuriken zaryadi — PF_CHARGE bilan. Eski
   * klient Ninjani Ritsar ko'radi (heroCompat.ts) — bu bitni o'qimaydi.
   */
  PF_LEFT = 128,
  /**
   * Rohiba: NUR KAFTI otilmoqda (bit PF_IAI bilan bir xil — bayroq qahramonga qarab o'qiladi).
   * Chap kaft — PF_LEFT, zaryad — PF_CHARGE. Eski klient Rohibani Ritsar ko'radi.
   */
  PF_BEAM = 16,
  /**
   * Bo'ri-qiz (qahramonlar versiyasi 4): BO'RI SAKRASHI (bit PF_IAI bilan bir xil) va G'AZAB (bit
   * PF_PARRY bilan bir xil) — bayroq qahramonga qarab o'qiladi. Chap panja — PF_LEFT, zaryad —
   * PF_CHARGE. Eski klient Varvarni Ritsar ko'radi.
   */
  PF_LEAP = 16,
  PF_FURY = 64;

/**
 * [id, qahramon, ism, x, y, jon, max jon, fx, fy, anim, kadr (-1 — klient o'zi aylantiradi), bayroqlar,
 * flash, unvon ("" — yo'q), o'yinchi darajasi (0 — mehmon), gildiya ("TEG|gerb", "" — yo'q;
 * eski server yubormaydi), skin ("" — asl ranglar; eski server yubormaydi)]
 */
export type NetPlayer = [
  string,
  Hero,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  string,
  number,
  string?,
  string?,
];
/**
 * [id, tur, x, y, jon, max, holat, anim, kadr, yuz, dirX, dirY, flash, stun (1 — gangigan,
 * 2 — Paladin OSMON HUKMIdan), paydo, nishon, faza]
 */
export type NetMob = [
  number,
  MobKind,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  string | null,
  number,
];
/** Olov shari: [x, y, vx, vy] */
export type NetFireball = [number, number, number, number];
/** [id, x, y, buyum (null — oltin), soni, oltin, miltillaydi] */
export type NetItem = [number, number, number, string | null, number, number, number];
/** [x, y, vx, vy, o'lcham, tur: 0 shar, 1 o'q-yoy, 2 o'q, 3 Paladin zarb to'lqini] */
export type NetBolt = [number, number, number, number, number, number];
/** [tur: 0 doira, 1 chiziq, 2 yoriq (lava qurti), x, y, r, dx, dy, len, t, total, egasi, zarar] */
export type NetMark = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

/** Faqat shu o'yinchiniki: inventar, topshiriqlar, sirlar (boshqalarga yuborilmaydi) */
export interface NetMe {
  gold: number;
  inv: (Stack | null)[];
  quests: Record<string, QuestProgress>;
  secrets: string[];
  fragments: string[];
  opened: string[];
  torchStep: number;
  landmarks: string[];
  kills: number;
  ui: RealmUi | null;
  starNight: number;
  titles: string[];
  /** Super zaryadi (v3.14; eski server yubormaydi, eski klient e'tiborsiz qoldiradi) */
  sp?: number;
}

/** Delta holat: maydon bo'lmasa — o'zgarmagan */
export interface SnapshotMsg {
  t: "s";
  tick: number;
  /** oxirgi qo'llangan buyruq to'plami (klient tick raqami) va undan beri o'tgan server tick'lari */
  ack: number;
  at: number;
  /** xonadagi o'yinchilar soni */
  n: number;
  p?: NetPlayer[];
  pr?: string[];
  m?: NetMob[];
  mr?: number[];
  i?: NetItem[];
  ir?: number[];
  b?: NetBolt[];
  /** moblarning olov sharlari */
  fb?: NetFireball[];
  /** reyd (Kul qiroli) holati */
  rd?: RaidNet;
  k?: NetMark[];
  tr?: [number, number][];
  sm?: [number, number, number][];
  ov?: [number, number][];
  d?: string[];
  me?: NetMe;
  ev?: RealmEvent[];
}

/** "member" — Gildiya zaliga faqat shu gildiya a'zolari kiradi */
export type ErrReason = "full" | "busy" | "version" | "bad" | "rate" | "member";

/** Gildiya zali bezagi: nom, teg, gerb, daraja (bayroqlar) va trofeylar (yengilgan bosslar) */
export interface HallInfo {
  id: number;
  name: string;
  tag: string;
  emblem: string;
  level: number;
  trophies: string[];
}

/** O'tgan hafta eng kuchli gildiyasi — bayrog'i vodiy maydonida */
export interface ChampInfo {
  name: string;
  tag: string;
  emblem: string;
  /** o'sha haftada to'plagan gildiya XP */
  xp: number;
  week: string;
}

export type ServerMsg =
  | {
      t: "welcome";
      pid: string;
      name: string;
      code: string;
      tick: number;
      n: number;
      /** Gildiya zali (faqat zal xonasida) */
      hall?: HallInfo;
      /** hafta g'olibi (vodiy xonasida) */
      champ?: ChampInfo | null;
      /** Server onlayn superlarni qabul qiladi (v3.14; eski server yubormaydi) */
      sup?: boolean;
    }
  /** zal bezagi o'zgardi (daraja, gerb, yangi trofey) */
  | { t: "hall"; hall: HallInfo }
  | SnapshotMsg
  | { t: "pong"; id: number }
  | { t: "chat"; pid: string; name: string; p: number }
  | { t: "err"; reason: ErrReason }
  | { t: "rejoin" };

/** /join javobi */
export type JoinReply = { ok: true; code: string } | { ok: false; reason: ErrReason };

/** Klientga ko'rsatiladigan xabar */
export const ERR_TEXT: Record<ErrReason, string> = {
  get full() {
    return tr("net.full");
  },
  get busy() {
    return tr("net.busy");
  },
  get version() {
    return tr("net.version");
  },
  get bad() {
    return tr("net.bad");
  },
  get rate() {
    return tr("net.rate");
  },
  get member() {
    return tr("net.member");
  },
};

/** Gildiya zali xonasining kodi (lobbi va HUD uchun) */
export const hallCode = (guild: number) => `G${guild}`;

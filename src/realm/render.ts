/**
 * Ochiq olamni chizish: kamera, ekrandan tashqarini chizmaslik (culling), tun yorug'ligi,
 * HUD, mini-xarita, tuman va oynalar. Mantiqqa ta'sir qilmaydi — faqat RealmSim holatini o'qiydi.
 */
import { t as tr } from "@/i18n";
import { renderSprite, spriteFootOffset, type SpriteKind } from "@/game/sprites";
import type { Effects } from "@/game/effects";
import { HERO_ROLE, HERO_THEME, hudBarColors, withAlpha, type Hero } from "@/game/hero";
import { DANGER } from "@/game/danger";
import { skinLook, skinPalette } from "@/game/skins";
import { DEFAULT_THEME, renderFlair, type SkinLook } from "@/game/skinFx";
import { renderShuriken } from "@/game/shinobiFx";
import { renderBeam, renderPalmStrike, renderTrail } from "@/game/priestessFx";
import { renderClaw, renderLeap } from "@/game/wolfFx";
import { renderMoonBolt, renderMoonWells } from "@/game/moonFx";
import { drawRoleIcon } from "@/game/roles";
import { VOW_TIME } from "@/game/player";
import {
  renderCrack,
  renderDazeStars,
  renderQuake,
  renderShockwave,
  renderSkyColumn,
  renderVowAura,
  renderWindupSparks,
  type Crack,
  type Quake,
} from "@/game/paladinFx";
import {
  renderCut,
  renderMoonFlash,
  renderStreak,
  type Cut,
  type MoonFlash,
  type Streak,
} from "@/game/samuraiFx";
import { actionKey, moveLabel, type KeyBinds } from "@/game/keys";
import { touchLabels } from "@/game/touchLayout";
import { PHRASES, ROOM_CAP, parseNetGuild } from "./net/protocol";
import { MINI_W, drawEmblem, drawEmblemMini, emblemColors, shade } from "@/game/emblem";
import { DUMMY_RESET } from "./mobs";
import { bubbleLook, drawWaving, renderPortal } from "./realmFx";
import type { RealmPlayer, RealmSim } from "./sim";
import { SMOKE_R, SMOKE_TIME, tileCenter } from "./sim";
import { CHUNK, CHUNK_PX, LAVA, SOLID, TILE, TILE_BY_ID, TILE_IDS, WATER } from "./tiles";
import { TILE_COLOR, drawTile } from "./tileArt";
import { drawItemIcon, RARITY_COLOR, RARITY_NAME } from "./icons";
import { MOB_STATS, RING_MAX, RING_W, WARDEN_SHIELD_ARC, type Mark, type RealmMob } from "./mobs";
import { KING_ENRAGE, KING_RESPAWN, PHASE_TEXT, TITLE_TEXT } from "./raid";
import type { GameObjectDef, RealmArea } from "./schema";

/** Gildiya zali bezagi uchun ma'lumot */
export interface HallView {
  name: string;
  tag: string;
  emblem: string;
  level: number;
  /** yengilgan bosslar: devil, queen, king, warden, ashking */
  trophies: string[];
}

export const VIEW_W = 320;
export const VIEW_H = 240;
const FONT = '"Press Start 2P", monospace';

export type Panel = "none" | "journal" | "map" | "pause" | "intro" | "invite";

export interface UiButton {
  x: number;
  y: number;
  w: number;
  h: number;
  act: () => void;
}

export interface Toast {
  text: string;
  color: string;
  t: number;
}

/** Onlayn holat (HUD belgisi) */
export interface NetView {
  mode: "online" | "offline" | "connecting";
  /** xonadagi o'yinchilar */
  n: number;
  /** ms */
  ping: number;
  code: string | null;
}

export interface RealmView {
  /** Onlayn superlar (v3.14): yer va havo qatlami (dunyo koordinatasida), ekran qatlami (karta, shar) */
  superLayer?: (
    c: CanvasRenderingContext2D,
    layer: "ground" | "air",
    view: { x: number; y: number; w: number; h: number },
  ) => void;
  superHud?: (c: CanvasRenderingContext2D) => void;
  sim: RealmSim;
  me: RealmPlayer;
  net: NetView;
  /** boshqa o'yinchilar ismi (id -> "Mehmon-1234" yoki taxallus) */
  names: Map<string, string>;
  /** kirgan o'yinchilar darajasi (id -> 12) — ism yonida */
  levels?: Map<string, number>;
  /** gildiya tegi va gerbi (id -> "TEG|gerb") — ism yonida */
  guilds?: Map<string, string>;
  /**
   * Gildiya zali bezagi (server welcome'da beradi; ulanguncha — qurilmadagi qisqacha):
   * bayroqlar gerb rangida (darajaga qarab ko'payadi va kattalashadi), trofeylar — yengilgan
   * bosslar boshlari devorda
   */
  hall?: HallView | null;
  /** o'z gildiyasi (vodiydagi gildiya darvozasida gerbi ko'rinadi) */
  myGuild?: { tag: string; emblem: string } | null;
  /** o'tgan hafta eng kuchli gildiyasi — bayrog'i vodiy maydonida (4-bosqich) */
  champ?: { name: string; tag: string; emblem: string; xp?: number } | null;
  /** mashq qo'g'irchog'iga o'zi bergan zarar: jami, boshlanishi va oxirgi zarba vaqti (view.time) */
  dps?: { total: number; start: number; last: number; hits: number } | null;
  /** chat pufakchalari (id -> ibora, qolgan vaqt) */
  bubbles: Map<string, { text: string; t: number }>;
  /** tayyor iboralar ro'yxati ochiq */
  chatOpen: boolean;
  /** do'st chaqirish havolasi (onlayn bo'lsa) */
  link: string | null;
  /** ulashish: Telegram oynasi yoki telefonning ulashish oynasi */
  share: "telegram" | "share" | null;
  /** server sozlangan (qayta ulanish mumkin) */
  canConnect: boolean;
  alpha: number;
  time: number;
  fx: Effects;
  touch: boolean;
  /** Olamda ishlaydigan (qayta belgilangan) tugmalar — ko'rsatmalar uchun */
  keys: KeyBinds;
  panel: Panel;
  /** dialog/do'kon tanlovi */
  sel: number;
  hover: { x: number; y: number } | null;
  /** Paladin SHANG yoriqlari va zarb to'lqinlari (faqat chizish, klient voqealardan to'ldiradi) */
  cracks: Crack[];
  quakes: Quake[];
  /** Samuray: IAI izlari, kechikkan kesiklar va "Qizil oy" silueti (egasining skin ranglarida) */
  streaks: Streak[];
  cuts: Cut[];
  moons: MoonFlash[];
  /** reyd boss kirish sahnasi (nom kartochkasi): qolgan ulush 0..1 */
  intro: number;
  /** o'z qahramoni halok bo'lgan vaqt (reydda qayta tug'ilish hisobi) */
  deadAt: number;
  toasts: Toast[];
  banner: { text: string; sub: string; t: number; color: string };
  shake: number;
  /** renderer har kadrda to'ldiradi (sichqoncha/sensor bosishlari uchun) */
  buttons: UiButton[];
  act: {
    choose(i: number): void;
    buy(item: string): void;
    sell(slot: number): void;
    use(slot: number): void;
    close(): void;
    panel(p: Panel): void;
    exit(): void;
    /** Pauzadagi SOZLAMALAR */
    settings(): void;
    /** DO'STNI CHAQIRISH oynasi, havolani nusxalash va ulashish */
    invite(): void;
    copy(): void;
    share(): void;
    /** tayyor iboralar: ro'yxatni ochish va ibora yuborish */
    chat(): void;
    say(i: number): void;
    reconnect(): void;
    /** Gildiya zalidan vodiyga */
    leaveHall?(): void;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mavjudot orqasida qolsa uni yopadigan baland plitkalar (devor, ustun, daraxt, tosh) */
const TALL: boolean[] = SOLID.map((solid, id) => solid && !WATER[id] && id !== TILE_IDS.fence);

/** Darvozalar nuri: har biri o'z dunyosining rangida */
const GATE_COLOR = {
  devil: { dark: "#3a0a10", mid: "#c1121f", light: "#ff9a3c" },
  queen: { dark: "#0e2a40", mid: "#45b8e0", light: "#c4f3ff" },
  king: { dark: "#10260e", mid: "#4a8a3a", light: "#a6f08e" },
} as const;

function px(c: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

export function text(
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  align: CanvasTextAlign = "left",
) {
  c.font = `${size}px ${FONT}`;
  c.textAlign = align;
  c.fillStyle = "#000";
  c.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  c.fillStyle = color;
  c.fillText(s, Math.round(x), Math.round(y));
}

/** So'zlar bo'yicha qatorlarga bo'lish (piksel shrift: belgi kengligi = o'lcham). */
export function wrap(s: string, max: number) {
  const out: string[] = [];
  let line = "";
  for (const w of s.split(" ")) {
    if (line && (line + " " + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

function heart(c: CanvasRenderingContext2D, x: number, y: number, color: string) {
  px(c, "#000", x, y + 1, 9, 5);
  px(c, "#000", x + 1, y, 3, 8);
  px(c, "#000", x + 5, y, 3, 8);
  px(c, "#000", x + 2, y + 6, 5, 2);
  px(c, color, x + 1, y + 1, 3, 4);
  px(c, color, x + 5, y + 1, 3, 4);
  px(c, color, x + 2, y + 4, 5, 2);
  px(c, color, x + 3, y + 6, 3, 1);
}

function coin(c: CanvasRenderingContext2D, x: number, y: number) {
  px(c, "#a8741a", x + 1, y, 4, 6);
  px(c, "#a8741a", x, y + 1, 6, 4);
  px(c, "#ffcc33", x + 1, y + 1, 4, 4);
  px(c, "#fff2a8", x + 1, y + 1, 1, 2);
}

function panel(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  border = "#5c4a6e",
) {
  px(c, "#000", x - 1, y - 1, w + 2, h + 2);
  px(c, border, x, y, w, h);
  px(c, "#1f1730", x + 2, y + 2, w - 4, h - 4);
}

/** Kul tog'i havosi: yog'ayotgan kul va ko'tarilayotgan cho'g' (ekran koordinatasida, faqat bezak) */
interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ember: boolean;
}

/** O'yinchining skin ko'rinishi (skin id'si RealmPlayer'da; "" — default) */
export function lookOf(rp: RealmPlayer): SkinLook {
  return skinLook(rp.hero, rp.skin || null);
}

/**
 * Egasi yuborilmaydigan effekt (o'q otilishi, tutun) uchun: shu joyga eng yaqin shu qahramondagi
 * o'yinchining skini — qo'shimcha trafiksiz. Topilmasa — default.
 */
export function nearestLook(sim: RealmSim, x: number, y: number, hero: Hero): SkinLook {
  let best: RealmPlayer | null = null,
    bd = Infinity;
  for (const rp of sim.players.values()) {
    if (rp.hero !== hero) continue;
    const d = Math.hypot(rp.p.x - x, rp.p.y - y);
    if (d < bd) {
      bd = d;
      best = rp;
    }
  }
  return best ? lookOf(best) : skinLook(hero, null);
}

export class RealmRenderer {
  private chunks = new Map<number, HTMLCanvasElement>();
  private chunkVer = -1;
  private light: HTMLCanvasElement | null = null;
  private mapCanvas: HTMLCanvasElement | null = null;
  private mapT = -1;
  /** joriy kadrdagi hudud (kamera, xarita va havo shunga qarab) */
  private area: RealmArea | undefined;
  private flakes: Flake[] = [];
  private lastT = 0;

  private chunk(sim: RealmSim, cx: number, cy: number) {
    if (sim.mapVersion !== this.chunkVer) {
      this.chunks.clear();
      this.chunkVer = sim.mapVersion;
    }
    const key = cy * 1024 + cx;
    let cv = this.chunks.get(key);
    if (cv) {
      // LRU: oxirgi ishlatilgan oxirida
      this.chunks.delete(key);
      this.chunks.set(key, cv);
      return cv;
    }
    cv = document.createElement("canvas");
    cv.width = cv.height = CHUNK_PX;
    const c = cv.getContext("2d")!;
    for (let ty = 0; ty < CHUNK; ty++)
      for (let tx = 0; tx < CHUNK; tx++) {
        const gx = cx * CHUNK + tx,
          gy = cy * CHUNK + ty;
        drawTile(c, sim.tileAt(gx, gy), tx * TILE, ty * TILE, gx, gy, (dx, dy) =>
          sim.tileAt(gx + dx, gy + dy),
        );
      }
    this.chunks.set(key, cv);
    while (this.chunks.size > 16) this.chunks.delete(this.chunks.keys().next().value!);
    return cv;
  }

  /** O'rganilgan joylar xaritasi (1 piksel = 1 plitka), tuman — qora. */
  private exploredMap(v: RealmView) {
    const { sim, me } = v;
    if (!this.mapCanvas) {
      this.mapCanvas = document.createElement("canvas");
      this.mapCanvas.width = sim.map.w;
      this.mapCanvas.height = sim.map.h;
    }
    if (v.time - this.mapT < 0.5) return this.mapCanvas;
    this.mapT = v.time;
    const c = this.mapCanvas.getContext("2d")!;
    const img = c.createImageData(sim.map.w, sim.map.h);
    const rgb = new Map<number, [number, number, number]>();
    for (let ty = 0; ty < sim.map.h; ty++)
      for (let tx = 0; tx < sim.map.w; tx++) {
        const i = (ty * sim.map.w + tx) * 4;
        img.data[i + 3] = 255;
        if (!sim.isExplored(me, tx, ty)) continue;
        const t = sim.tileAt(tx, ty);
        let col = rgb.get(t);
        if (!col) {
          const hex = TILE_COLOR[TILE_BY_ID[t] ?? "grass"];
          col = [1, 3, 5].map((o) => parseInt(hex.slice(o, o + 2), 16)) as [number, number, number];
          rgb.set(t, col);
        }
        img.data[i] = col[0];
        img.data[i + 1] = col[1];
        img.data[i + 2] = col[2];
      }
    c.putImageData(img, 0, 0);
    return this.mapCanvas;
  }

  render(c: CanvasRenderingContext2D, v: RealmView) {
    v.buttons = [];
    const { sim, me } = v;
    const scale = Math.min(c.canvas.width / VIEW_W, c.canvas.height / VIEW_H);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#0a0712";
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.translate((c.canvas.width - VIEW_W * scale) / 2, (c.canvas.height - VIEW_H * scale) / 2);
    c.scale(scale, scale);
    c.save();
    c.beginPath();
    c.rect(0, 0, VIEW_W, VIEW_H);
    c.clip();

    const ix = lerp(me.px, me.p.x, v.alpha),
      iy = lerp(me.py, me.p.y, v.alpha);
    // kamera joriy hudud ichida qoladi: qo'shni hudud (vodiy/Kul tog'i) ko'rinib qolmaydi
    const area = (this.area = sim.areaAt(me.p.x, me.p.y));
    const ax = (area?.x ?? 0) * TILE,
      ay = (area?.y ?? 0) * TILE;
    const maxX = ax + (area?.w ?? sim.map.w) * TILE - VIEW_W,
      maxY = ay + (area?.h ?? sim.map.h) * TILE - VIEW_H;
    let camX = Math.round(Math.max(ax, Math.min(maxX, ix - VIEW_W / 2)));
    let camY = Math.round(Math.max(ay, Math.min(maxY, iy - VIEW_H / 2)));
    if (v.shake > 0) {
      const s = Math.min(1, v.shake * 6) * 3;
      camX += Math.round((Math.random() - 0.5) * s);
      camY += Math.round((Math.random() - 0.5) * s);
    }

    c.save();
    c.translate(-camX, -camY);
    this.world(c, v, camX, camY, ix, iy);
    c.restore();
    if (area?.id === "ashmount") {
      this.heatHaze(c, v, camX, camY, scale);
      this.ashFall(c, v);
    } else this.flakes = [];
    this.lastT = v.time;
    this.night(c, v, camX, camY, ix, iy);
    c.save();
    c.translate(-camX, -camY);
    v.fx.renderTexts((s, x, y, color, a) => {
      c.globalAlpha = a;
      text(c, s, x, y, 6, color, "center");
      c.globalAlpha = 1;
    });
    this.prompt(c, v);
    c.restore();
    this.hud(c, v);
    v.superHud?.(c);
    this.overlays(c, v);
    c.restore();
  }

  // ---------------- dunyo ----------------

  private world(
    c: CanvasRenderingContext2D,
    v: RealmView,
    camX: number,
    camY: number,
    ix: number,
    iy: number,
  ) {
    const { sim, me } = v;
    // faqat ko'rinadigan chunk'lar
    const cx0 = Math.floor(camX / CHUNK_PX),
      cx1 = Math.floor((camX + VIEW_W - 1) / CHUNK_PX);
    const cy0 = Math.floor(camY / CHUNK_PX),
      cy1 = Math.floor((camY + VIEW_H - 1) / CHUNK_PX);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++)
        c.drawImage(this.chunk(sim, cx, cy), cx * CHUNK_PX, cy * CHUNK_PX);
    // Gildiya zali: shimoliy devorda bayroqlar, trofeylar va gildiya nomi
    if (sim.region.indoor && v.hall) drawHallDecor(c, v.hall, v.time);

    const tx0 = Math.floor(camX / TILE),
      ty0 = Math.floor(camY / TILE);
    const tx1 = tx0 + VIEW_W / TILE + 1,
      ty1 = ty0 + VIEW_H / TILE + 1;
    // suv yaltirashi (jonli)
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const t = sim.tileAt(tx, ty);
        if (t !== TILE_IDS.water && t !== TILE_IDS.pool) continue;
        const ph = Math.floor(v.time * 2 + tx * 0.7 + ty * 1.3) % 4;
        px(c, "#4a8ac0", tx * TILE + ((ph * 4 + ty * 3) % 12), ty * TILE + 4 + ph * 2, 4, 1);
      }
    // lava oqimi: siljiyotgan yorqin chiziqlar va pufakchalar (jonli)
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!LAVA[sim.tileAt(tx, ty)]) continue;
        const k = Math.floor(v.time * 3 + tx * 0.9 + ty * 1.7) % 6;
        px(c, "#ffb02e", tx * TILE + ((k * 5 + ty * 3) % 12), ty * TILE + 2 + (k % 3) * 5, 4, 1);
        const b = (v.time * 0.7 + ((tx * 13 + ty * 7) % 10) / 10) % 1;
        if (b < 0.25) {
          const bx = tx * TILE + ((tx * 7 + ty * 3) % 11) + 2,
            by = ty * TILE + ((tx * 5 + ty) % 9) + 3;
          px(c, b < 0.18 ? "#ffd36a" : "#8a1e10", bx, by, 2, 2);
        }
      }
    // yashirin sandiq ustida vaqti-vaqti bilan pufakchalar (yagona ishora)
    for (const s of sim.region.secrets) {
      if (s.type !== "riverchest") continue;
      const o = sim.object(s.chest);
      if (!o || me.opened.includes(o.id)) continue;
      const x = tileCenter(o.x),
        y = tileCenter(o.y);
      if (!inView(x, y, camX, camY)) continue;
      const k = (v.time % 3.2) / 3.2;
      // lava ostidagi sandiq — olovli pufakchalar
      const bub = LAVA[sim.tileAt(o.x, o.y)] ? "#ffd36a" : "#9fd0ef";
      if (k < 0.35) {
        px(c, bub, x - 2 + Math.sin(v.time * 9) * 2, y - k * 20, 2, 2);
        px(c, bub, x + 3, y + 2 - k * 14, 1, 1);
      }
    }

    // yerdagi hujum ogohlantirishlari (sim'dagi windup vaqtiga bog'langan)
    for (const k of sim.marks) {
      if (!inView(k.x, k.y, camX, camY, 160)) continue;
      drawMark(c, k, v.time);
    }
    // Paladin: SHANG yoriqlari va zarb to'lqinlari (oq yadro, oltin chekka)
    for (const k of v.cracks) if (inView(k.x, k.y, camX, camY, 80)) renderCrack(c, k);
    for (const q of v.quakes) if (inView(q.x, q.y, camX, camY, 80)) renderQuake(c, q);
    // Samuray: IAI izi (yerda) va Qizil oy silueti (o'yinchi ortida)
    for (const s of v.streaks) if (inView(s.x2, s.y2, camX, camY, 120)) renderStreak(c, s);
    for (const m of v.moons)
      if (inView(m.x, m.y, camX, camY, 40)) renderMoonFlash(c, m, undefined, v.fx.isReduced());
    // reyd zali: yarmi lavaga to'lmoqda (ogohlantirish — miltillovchi yoriqlar) yoki to'lgan
    const raid = sim.raid;
    if (raid && raid.lava >= 0) {
      const mid = (raid.x0 + raid.x1) / 2;
      const x0 = raid.lava === 0 ? raid.x0 : mid,
        x1 = raid.lava === 0 ? mid : raid.x1;
      if (raid.lavaWarn) {
        const blink = Math.floor(v.time * 6) % 2 === 0;
        c.globalAlpha = blink ? 0.32 : 0.18;
        px(c, "#ff3b1a", x0, raid.y0, x1 - x0, raid.y1 - raid.y0);
        c.globalAlpha = 1;
        for (let x = x0 + 8; x < x1; x += 24)
          for (let y = raid.y0 + 8; y < raid.y1; y += 20) {
            px(c, "#2a0a04", x, y, 6, 1);
            px(c, blink ? "#ffd36a" : "#ff5a1a", x + 1, y, 3, 1);
          }
        px(c, "#ffd36a", mid - 1, raid.y0, 2, raid.y1 - raid.y0);
      } else {
        px(c, "#d8451a", x0, raid.y0, x1 - x0, raid.y1 - raid.y0);
        for (let y = raid.y0; y < raid.y1; y += 6)
          for (let x = x0 + ((y / 6) % 2) * 6; x < x1; x += 12) {
            const k = Math.floor(v.time * 3 + x * 0.07 + y * 0.11) % 5;
            px(c, k < 2 ? "#ffb02e" : "#8a1e10", x + k, y + 2, 5, 1);
            if (k === 0) px(c, "#ffd36a", x + 3, y, 2, 2);
          }
        px(c, "#2a0a04", raid.lava === 0 ? mid - 1 : mid, raid.y0, 2, raid.y1 - raid.y0);
      }
    }
    // tuzoqlar
    for (const t of sim.traps) {
      px(c, "#5a3e24", t.x - 5, t.y - 1, 10, 2);
      px(c, "#9a9ea8", t.x - 5, t.y - 3, 10, 1);
      px(c, "#9a9ea8", t.x - 5, t.y + 2, 10, 1);
    }

    const all: { y: number; r: () => void }[] = [];
    // obyektlar
    for (const o of sim.region.objects) {
      const x = tileCenter(o.x),
        y = tileCenter(o.y);
      if (!inView(x, y, camX, camY) || !sim.visible(me, o)) continue;
      const tall =
        o.type === "gate" ||
        (o.type === "guild" && (o.what === "gate" || o.what === "flag" || o.what === "exit"));
      all.push({ y: y + (tall ? 14 : 4), r: () => this.object(c, v, o, x, y) });
    }
    // NPC'lar
    for (const n of sim.region.npcs) {
      const x = tileCenter(n.x),
        y = tileCenter(n.y);
      if (!inView(x, y, camX, camY)) continue;
      const frame = Math.floor(v.time * 2 + n.x) % 2;
      const flip = me.p.x < x;
      all.push({
        y: y + 8,
        r: () => {
          shadow(c, x, y + 12, 12);
          renderSprite(c, n.sprite as SpriteKind, "idle", frame, x, y, false, flip);
        },
      });
    }
    // yerdagi buyumlar va oltin
    for (const it of sim.items) {
      if (!inView(it.x, it.y, camX, camY)) continue;
      if (it.t > 110 && Math.floor(v.time * 8) % 2) continue;
      const bob = Math.round(Math.sin(v.time * 4 + it.id) * 1.5);
      all.push({
        y: it.y + 4,
        r: () => {
          shadow(c, it.x, it.y + 6, 8);
          if (it.item === null) coin(c, it.x - 3, it.y - 3 + bob);
          else {
            const def = sim.data.items[it.item];
            if (!def) return;
            const col = RARITY_COLOR[def.rarity];
            if (def.rarity === "legendary") legendaryRays(c, it.x, it.y + bob, v.time + it.id);
            c.globalAlpha = 0.35 + 0.2 * Math.sin(v.time * 5 + it.id);
            px(c, col, it.x - 7, it.y - 7 + bob, 14, 14);
            c.globalAlpha = 1;
            drawItemIcon(c, def.icon, it.x - 6, it.y - 6 + bob);
          }
        },
      });
    }
    // devor va ustunlar oldidagi mavjudotlarni yopadi: plitka pastki cheti oyoqdan pastda bo'lsa,
    // plitka mavjudotdan keyin chiziladi (katta Sardor ustun ichiga kirgandek ko'rinmaydi)
    const occluders = new Set<number>();
    const occlude = (x: number, top: number, w: number, foot: number) => {
      const ty1 = Math.floor((foot + 8) / TILE);
      for (let ty = Math.floor(top / TILE); ty <= ty1; ty++)
        for (let tx = Math.floor((x - w / 2) / TILE); tx <= Math.floor((x + w / 2) / TILE); tx++)
          if (TALL[sim.tileAt(tx, ty)] && (ty + 1) * TILE > foot)
            occluders.add(ty * sim.map.w + tx);
    };
    // Oy doiralari: yerda kumush davolash halqalari (ittifoqchi ham davolanadi)
    for (const rp of sim.players.values())
      if (rp.p.moon && rp.p.moonWells.length && inView(rp.p.x, rp.p.y, camX, camY, 120))
        renderMoonWells(c, rp.p.moonWells, v.time, lookOf(rp).theme, v.fx.isReduced());
    // Rohiba izlari: yerda yonib turuvchi oltin nuqtalar (hamma ko'radi — ittifoqchi ham davolanadi)
    for (const rp of sim.players.values())
      if (rp.p.priestess && rp.p.trail.length && inView(rp.p.x, rp.p.y, camX, camY, 120))
        renderTrail(c, rp.p.trail, rp.p.trailLife, v.time, lookOf(rp).theme, v.fx.isReduced());
    // super sahnalari: yerdagi belgilar (personajlar ostida)
    v.superLayer?.(c, "ground", { x: camX, y: camY, w: VIEW_W, h: VIEW_H });
    // moblar (tartib — oyoq bo'yicha)
    for (const m of sim.mobs) {
      const x = lerp(m.px, m.x, v.alpha),
        y = lerp(m.py, m.y, v.alpha);
      if (!inView(x, y, camX, camY, 48)) continue;
      const foot = y + m.size / 2;
      if (m.kind === "warden") occlude(x, y - 48, 56, foot);
      else if (m.kind === "ashking") occlude(x, y - 80, 90, foot);
      else if (m.kind === "sentinel" || m.kind === "obsguard") occlude(x, y - 16, 26, foot);
      all.push({ y: foot, r: () => this.mob(c, v, m, x, y) });
    }
    // o'yinchilar (silliq: oldingi va joriy tick orasida)
    const labels: (() => void)[] = [];
    for (const rp of sim.players.values()) {
      const p = rp.p;
      const x = rp === me ? ix : lerp(rp.px, p.x, v.alpha),
        y = rp === me ? iy : lerp(rp.py, p.y, v.alpha);
      if (!inView(x, y, camX, camY, 48)) continue;
      all.push({
        y: y + p.size / 2,
        r: () => {
          if (!p.dead && !(p.dashing && (p.mage || p.moon))) shadow(c, x, y + 12, 12);
          c.save();
          c.translate(Math.round(x - p.x), Math.round(y - p.y));
          // Paladin QASAMi: oltin aura (boshqalar ham ko'radi — tank bossni ushlab turibdi)
          const look = lookOf(rp);
          if (p.paladin && p.vowing && !p.dead) renderVowAura(c, p, v.time, look.theme);
          // skin: qayta tug'ilishda Player yangilanadi — har chizishda RealmPlayer'dan
          p.skin = rp.skin ? skinPalette(rp.hero, rp.skin) : undefined;
          p.render(c);
          // Rohiba NUR KAFTI va MUQADDAS KAFT izi — boshqalar ham ko'radi
          if (p.priestess && !p.dead) {
            if (p.spinning) renderBeam(c, p, v.time, look.theme);
            else renderPalmStrike(c, p, look.theme, v.fx.isReduced());
          }
          // Bo'ri-qiz: sakrash halqasi va panja izi — boshqalar ham ko'radi
          if (p.wolf && !p.dead) {
            if (p.spinning) renderLeap(c, p, look.theme);
            else renderClaw(c, p, look.theme);
          }
          // afsonaviy skin animatsiyasi — boshqalar ham ko'radi
          renderFlair(c, look, p, v.time, v.fx.isReduced());
          c.restore();
        },
      });
      // boshqa o'yinchi: ismi va jon chizig'i; har kimning chat iborasi (hamma narsa ustida)
      const name = rp === me ? null : v.names.get(rp.id);
      const bubble = v.bubbles.get(rp.id);
      const level = v.levels?.get(rp.id) ?? 0;
      const guild = parseNetGuild(v.guilds?.get(rp.id));
      if (name || bubble)
        labels.push(() =>
          playerLabel(
            c,
            rp,
            x,
            y,
            name ?? null,
            bubble?.text,
            level,
            guild,
            bubble ? bubbleLook(bubble.t, v.fx.isReduced()) : undefined,
          ),
        );
    }
    for (const i of occluders) {
      const tx = i % sim.map.w,
        ty = Math.floor(i / sim.map.w);
      const cx = Math.floor(tx / CHUNK),
        cy = Math.floor(ty / CHUNK);
      all.push({
        y: (ty + 1) * TILE,
        r: () =>
          c.drawImage(
            this.chunk(sim, cx, cy),
            (tx - cx * CHUNK) * TILE,
            (ty - cy * CHUNK) * TILE,
            TILE,
            TILE,
            tx * TILE,
            ty * TILE,
            TILE,
            TILE,
          ),
      });
    }
    all.sort((a, b) => a.y - b.y).forEach((o) => o.r());
    // belgining chegarasi mavjudotlar ustida ham ko'rinadi (katta Sardor doirani yopib qo'ymaydi)
    for (const k of sim.marks) if (inView(k.x, k.y, camX, camY, 160)) drawMark(c, k, v.time, true);
    // Sardorning to'lqin halqalari: chang ko'tarilgan yer yorig'i — ustidan dash bilan o'tiladi
    for (const g of sim.rings) {
      if (!inView(g.x, g.y, camX, camY, RING_MAX + 20)) continue;
      const a = Math.max(0, 1 - g.r / RING_MAX);
      c.strokeStyle = withAlpha(DANGER.quakeRing, 0.85 * a);
      c.lineWidth = RING_W;
      c.beginPath();
      c.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = `rgba(255,236,170,${0.9 * a})`;
      c.lineWidth = 1;
      c.stroke();
    }
    // o'z Paladini: OSMON HUKMI yorug'lik ustuni va SHANG tayyorgarligi (zaryad faqat o'zida ma'lum)
    if (me.p.paladin && !me.p.dead) {
      c.save();
      c.translate(Math.round(ix - me.p.x), Math.round(iy - me.p.y));
      const mt = lookOf(me).theme;
      renderSkyColumn(c, me.p, v.time, camY - (iy - me.p.y), mt);
      renderWindupSparks(c, me.p, v.time, mt);
      c.restore();
    }
    for (const l of labels) l();

    // Mergan tutun bombalari: sekin aylanuvchi kulrang tutun (yashiringan Mergan ustida)
    for (const sm of sim.smokes) {
      if (!inView(sm.x, sm.y, camX, camY, 40)) continue;
      const a = Math.min(1, sm.life * 1.5, (SMOKE_TIME - sm.life) * 6);
      const st = nearestLook(sim, sm.x, sm.y, "gunner").theme;
      for (let k = 0; k < 8; k++) {
        const ang = v.time * 0.6 + k * 0.8;
        const r = k === 0 ? 0 : SMOKE_R * 0.5;
        c.fillStyle = withAlpha(k % 2 ? st.inner : st.rim, 0.34 * a);
        c.beginPath();
        c.arc(sm.x + Math.cos(ang) * r, sm.y + Math.sin(ang) * r * 0.75, SMOKE_R * 0.55, 0, 7);
        c.fill();
      }
    }

    // o'q va sharlar
    for (const b of sim.projectiles) {
      // snaryad egasining skini (onlayn: boshqa o'yinchi ham)
      const owner = sim.players.get(b.owner);
      const ot = owner ? lookOf(owner).theme : null;
      if (b.wave) renderShockwave(c, b, ot ?? undefined);
      else if (b.moon) renderMoonBolt(c, b, v.time, ot ?? DEFAULT_THEME.moon);
      else if (b.bullet) {
        // Mergan o'qi: yaltiroq mis o'q, orqasida qisqa iz
        const t = ot ?? HERO_THEME.gunner;
        const l = Math.hypot(b.vx, b.vy) || 1;
        for (let k = 2; k <= 5; k++)
          px(c, k < 4 ? t.accent : t.accentDark, b.x - (b.vx / l) * k, b.y - (b.vy / l) * k, 1, 1);
        px(c, ot?.ink ?? "#0b0907", b.x - 1.5, b.y - 1.5, 3, 3);
        px(c, t.glow, b.x - 1, b.y - 1, 2, 2);
      } else if (b.shuriken) {
        // Ninja shurikeni: to'rt uchli po'lat yulduz (uchgan sari aylanadi)
        renderShuriken(c, b, 0, ot ?? DEFAULT_THEME.shinobi);
      } else if (b.arrow) {
        const a = Math.atan2(b.vy, b.vx);
        c.save();
        c.translate(b.x, b.y);
        c.rotate(a);
        px(c, ot?.core ?? "#7a4a24", -6, -0.5, 8, 1);
        px(c, ot?.glint ?? "#d9d4e0", 2, -1, 3, 2);
        px(c, ot?.accent ?? HERO_THEME.hunter.accent, -7, -1, 2, 2);
        c.restore();
      } else {
        const col =
          owner?.hero === "mage" && ot
            ? ot.accent
            : HERO_THEME[me.hero === "mage" ? "mage" : "knight"].accent;
        px(c, "#000", b.x - b.size / 2 - 1, b.y - b.size / 2 - 1, b.size + 2, b.size + 2);
        px(c, col, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
        px(c, "#ffffff", b.x - 1, b.y - 1, 2, 2);
      }
    }
    // lava qurtining olov sharlari: qora chekka, qizil-sariq o'zak va iz
    for (const f of sim.fireballs) {
      if (!inView(f.x, f.y, camX, camY)) continue;
      const l = Math.hypot(f.vx, f.vy) || 1;
      for (let k = 1; k <= 4; k++)
        px(
          c,
          k < 3 ? "#ff8a2a" : "#8a1e10",
          f.x - (f.vx / l) * k * 2 - 1,
          f.y - (f.vy / l) * k * 2 - 1,
          2,
          2,
        );
      px(c, "#120604", f.x - 3, f.y - 3, 6, 6);
      px(c, "#ff5a1a", f.x - 2, f.y - 2, 4, 4);
      px(c, "#ffd36a", f.x - 1, f.y - 1, 2, 2);
    }
    // Samuray: kechikkan IAI kesiklari (moblar ustida)
    for (const k of v.cuts) if (inView(k.x, k.y, camX, camY, 40)) renderCut(c, k);
    // super sahnalari: nurlar, o'qlar, meteorit (personajlar ustida)
    v.superLayer?.(c, "air", { x: camX, y: camY, w: VIEW_W, h: VIEW_H });
    v.fx.renderParticles(c);
  }

  /**
   * Issiq havo titrashi: lava ustidagi va undan biroz yuqoridagi qatorlar sekin to'lqinlanadi —
   * kanvasning ingichka bo'laklari yonga siljiydi (faqat ko'rinish).
   */
  private heatHaze(
    c: CanvasRenderingContext2D,
    v: RealmView,
    camX: number,
    camY: number,
    scale: number,
  ) {
    const sim = v.sim;
    const tx0 = Math.floor(camX / TILE),
      ty0 = Math.floor(camY / TILE);
    const rows = Math.ceil(VIEW_H / TILE) + 5;
    const hot: number[] = [];
    for (let r = 0; r < rows; r++) {
      let n = 0;
      for (let tx = tx0; tx <= tx0 + VIEW_W / TILE + 1; tx++)
        if (LAVA[sim.tileAt(tx, ty0 + r)]) n++;
      hot.push(Math.min(1, n / 4));
    }
    const m = c.getTransform();
    for (let y = 0; y < VIEW_H; y += 2) {
      const r = Math.floor((y + camY) / TILE) - ty0;
      // issiqlik yuqoriga ko'tariladi: pastdagi 3 qatorgacha lava ham ta'sir qiladi
      let heat = 0;
      for (let d = 0; d <= 3; d++) heat = Math.max(heat, (hot[r + d] ?? 0) * (1 - d * 0.22));
      if (heat <= 0.05) continue;
      const off = Math.sin(v.time * 6 + (y + camY) * 0.35) * heat * 1.2;
      if (Math.abs(off) < 0.25) continue;
      c.drawImage(c.canvas, m.e, m.f + y * m.d, VIEW_W * scale, 2 * m.d, off, y, VIEW_W, 2);
    }
  }

  /** Kul tog'i havosi: sekin yog'ayotgan kul parchalari va pastdan ko'tarilayotgan cho'g'lar. */
  private ashFall(c: CanvasRenderingContext2D, v: RealmView) {
    const dt = Math.min(0.1, Math.max(0, v.time - this.lastT));
    const f = this.flakes;
    const fresh = f.length === 0;
    while (f.length < 48) {
      const ember = Math.random() < 0.2;
      f.push({
        x: Math.random() * VIEW_W,
        y: fresh ? Math.random() * VIEW_H : ember ? VIEW_H + 4 : -4,
        vx: (Math.random() - 0.5) * 8 - 3,
        vy: ember ? -(14 + Math.random() * 18) : 9 + Math.random() * 10,
        ember,
      });
    }
    for (let i = f.length - 1; i >= 0; i--) {
      const p = f[i]!;
      p.x += (p.vx + Math.sin(v.time * 1.5 + p.y * 0.06) * 5) * dt;
      p.y += p.vy * dt;
      if (p.y > VIEW_H + 6 || p.y < -8 || p.x < -8 || p.x > VIEW_W + 8) {
        f.splice(i, 1);
        continue;
      }
      if (p.ember) {
        const on = Math.floor(v.time * 8 + i) % 3 !== 0;
        px(c, on ? "#ff8a2a" : "#ffd36a", p.x, p.y, 1, 1);
      } else {
        c.globalAlpha = 0.75;
        px(c, i % 3 ? "#b8b0aa" : "#8e8680", p.x, p.y, i % 4 ? 1 : 2, 1);
        c.globalAlpha = 1;
      }
    }
  }

  private object(
    c: CanvasRenderingContext2D,
    v: RealmView,
    o: GameObjectDef,
    x: number,
    y: number,
  ) {
    const { sim, me } = v;
    switch (o.type) {
      case "lamp": {
        px(c, "#2a1a10", x - 1, y - 8, 3, 14);
        px(c, "#5a3a22", x, y - 8, 1, 14);
        px(c, "#2a1a10", x - 3, y - 13, 7, 6);
        px(c, sim.darkness > 0.2 ? "#ffd87a" : "#8a7a5a", x - 2, y - 12, 5, 4);
        return;
      }
      case "sign":
        px(c, "#2a1a10", x - 1, y - 2, 3, 9);
        px(c, "#2a1a10", x - 7, y - 9, 15, 8);
        px(c, "#8a6a44", x - 6, y - 8, 13, 6);
        px(c, "#5a4026", x - 4, y - 6, 9, 1);
        px(c, "#5a4026", x - 4, y - 4, 7, 1);
        return;
      case "plate": {
        // bosim plitasi: ustida o'yinchi tursa (yoki sir ochilgan bo'lsa) cho'kadi va runasi yonadi
        const done = sim.region.secrets.some(
          (s) => s.type === "plates" && s.plates.includes(o.id) && me.secrets.includes(s.id),
        );
        const down = done || !!sim.plateBy(o.id);
        px(c, "#07060a", x - 7, y - 6, 14, 12);
        px(c, down ? "#2a2236" : "#463a66", x - 6, y - (down ? 4 : 5), 12, down ? 9 : 10);
        px(c, down ? "#1c1626" : "#9a8ac8", x - 6, y - (down ? 4 : 5), 12, 1);
        const rune = down ? (Math.floor(v.time * 4) % 2 ? "#ffd36a" : "#ff8a2a") : "#221a30";
        px(c, rune, x - 1, y - 3, 2, 6);
        px(c, rune, x - 3, y - 1, 6, 2);
        return;
      }
      case "torch": {
        const lit = sim.torchLit(me, o.id);
        px(c, "#2a2830", x - 3, y - 2, 7, 9);
        px(c, "#6e6a72", x - 2, y - 1, 5, 7);
        // tagidagi belgi: oy / quyosh / yulduz
        const m = "#c9a25a";
        if (o.mark === "moon") {
          px(c, m, x - 1, y + 1, 2, 3);
          px(c, m, x + 1, y + 1, 1, 1);
          px(c, m, x + 1, y + 3, 1, 1);
        } else if (o.mark === "sun") {
          px(c, m, x - 1, y + 1, 3, 3);
          px(c, m, x, y, 1, 1);
          px(c, m, x, y + 4, 1, 1);
        } else if (o.mark === "star") {
          px(c, m, x, y, 1, 5);
          px(c, m, x - 2, y + 2, 5, 1);
        } else if (o.mark === "flame") {
          px(c, m, x - 1, y + 2, 3, 2);
          px(c, m, x, y, 1, 2);
          px(c, m, x - 1, y + 1, 1, 1);
        } else if (o.mark === "skull") {
          px(c, m, x - 1, y, 3, 3);
          px(c, "#2a2830", x - 1, y + 1, 1, 1);
          px(c, "#2a2830", x + 1, y + 1, 1, 1);
          px(c, m, x, y + 3, 1, 1);
        } else {
          // toj
          px(c, m, x - 2, y + 2, 5, 2);
          px(c, m, x - 2, y, 1, 2);
          px(c, m, x, y + 1, 1, 1);
          px(c, m, x + 2, y, 1, 2);
        }
        px(c, "#2a2830", x - 4, y - 5, 9, 4);
        px(c, "#45414d", x - 3, y - 4, 7, 2);
        if (lit) {
          const f = Math.floor(v.time * 10) % 3;
          px(c, "#c1121f", x - 3, y - 9 - f, 7, 5 + f);
          px(c, "#ff9a3c", x - 2, y - 10 - f, 5, 5);
          px(c, "#ffe14d", x - 1, y - 8, 3, 3);
        }
        return;
      }
      case "fragment": {
        px(c, "#0d0c11", x - 5, y - 4, 10, 9);
        px(c, "#77727f", x - 4, y - 3, 8, 7);
        px(c, "#b3adb9", x - 4, y - 3, 3, 1);
        px(c, "#3b3843", x - 2, y - 1, 4, 1);
        px(c, "#3b3843", x - 1, y + 1, 3, 1);
        if (Math.floor(v.time * 1.5) % 3 === 0) px(c, "#ffffff", x + 2, y - 4, 1, 1);
        return;
      }
      case "door": {
        if (sim.doorOpen(o.id)) {
          px(c, "#0a0806", x - 8, y - 8, 16, 16);
          return;
        }
        px(c, "#1e1c24", x - 8, y - 8, 16, 16);
        px(c, "#4a4652", x - 7, y - 7, 14, 15);
        px(c, "#2e2b33", x, y - 7, 1, 15);
        // oy o'ymasi: tunda nur sochadi
        const glow = sim.night ? (Math.floor(v.time * 3) % 2 ? "#9fd0ef" : "#c4f3ff") : "#3b3843";
        px(c, glow, x - 3, y - 4, 2, 5);
        px(c, glow, x - 1, y - 5, 1, 1);
        px(c, glow, x - 1, y + 1, 1, 1);
        return;
      }
      case "gate": {
        // tosh ark (2 plitka baland), ichida o'z dunyosining rangidagi nur
        const col = GATE_COLOR[o.key];
        const open = me.keys.includes(o.key);
        px(c, "#0d0c11", x - 12, y - 22, 24, 30);
        px(c, "#5a5662", x - 11, y - 21, 22, 28);
        px(c, "#77727f", x - 11, y - 21, 22, 2);
        px(c, "#3b3843", x - 7, y - 15, 14, 22);
        if (open) {
          const f = Math.floor(v.time * 4) % 3;
          px(c, col.dark, x - 6, y - 14, 12, 21);
          px(c, col.mid, x - 5, y - 12 + f, 10, 17 - f);
          px(c, col.light, x - 2, y - 8 + f, 4, 9);
          // portal porlaydi, ichida uchqunlar aylanadi (realmFx.ts) — faqat ko'rinish
          if (!v.fx.isReduced()) renderPortal(c, x, y - 4, v.time, col.light, col.mid);
        } else {
          px(c, "#1a1820", x - 6, y - 14, 12, 21);
          for (let k = -5; k <= 4; k += 3) px(c, "#6e6a72", x + k, y - 14, 1, 21);
          // qulf
          px(c, "#0d0c11", x - 4, y - 5, 8, 7);
          px(c, "#c9a25a", x - 3, y - 4, 6, 5);
          px(c, "#0d0c11", x, y - 3, 1, 2);
          px(c, "#c9a25a", x - 2, y - 8, 1, 4);
          px(c, "#c9a25a", x + 1, y - 8, 1, 4);
          px(c, "#c9a25a", x - 2, y - 8, 4, 1);
        }
        // tepadagi belgi: dunyo rangida; ochiq darvoza qaysi hududga olib borishini yozadi
        px(c, col.mid, x - 2, y - 20, 4, 3);
        const dest = o.to ? sim.object(o.to) : undefined;
        const where = dest ? sim.areaAt(tileCenter(dest.x), tileCenter(dest.y))?.name : undefined;
        text(
          c,
          open ? (where ?? tr("rr.soon")) : tr("map.locked"),
          x,
          y - 26,
          4,
          open ? col.light : "#8a7a9a",
          "center",
        );
        return;
      }
      case "guild":
        return drawGuildObject(c, v, o.what, x, y);
      case "chest": {
        const open = me.opened.includes(o.id);
        px(c, "#1a0f08", x - 7, y - 6, 14, 12);
        px(c, open ? "#5a3a22" : "#8a5a2a", x - 6, y - 5, 12, 10);
        px(c, "#c9a25a", x - 6, y - 1, 12, 1);
        px(c, "#ffcc33", x - 1, y - 2, 2, 3);
        if (open) px(c, "#1a0f08", x - 5, y - 5, 10, 3);
        return;
      }
    }
  }

  private mob(c: CanvasRenderingContext2D, v: RealmView, m: RealmMob, x: number, y: number) {
    if (m.kind === "dummy") return drawDummy(c, v, m, x, y);
    if (m.under) {
      // yer ostidagi lava qurti ko'rinmaydi; uyidagisi — qizigan do'nglik (shu yerda qurt bor)
      if (m.state === "dormant") {
        px(c, "#2a1810", x - 6, y + 3, 12, 3);
        px(c, "#3a1810", x - 4, y + 1, 8, 3);
        if (Math.floor(v.time * 2 + m.id) % 3 === 0) px(c, "#ff5a1a", x - 1, y + 2, 2, 1);
      }
      return;
    }
    const fade = m.spawnT > 0 ? 1 - m.spawnT / 0.5 : 1;
    // hamla: orqada so'nib boruvchi tezlik chiziqlari (chang izi klientda zarrachalar bilan)
    if (m.state === "attack" && (m.kind === "warden" || m.kind === "boar") && !m.dead) {
      const big = m.kind === "warden";
      const half = m.size / 2;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(m.dirY, m.dirX));
      c.fillStyle = "#e8dcc0";
      for (let i = 0; i < (big ? 5 : 3); i++) {
        const lane = ((i * 7) % (half * 2)) - half + 2;
        const len = (big ? 18 : 10) + ((i * 5 + Math.floor(v.time * 30)) % 8);
        const back = half + ((i * 3) % 6);
        for (let s = 0; s < len; s += 2) {
          c.globalAlpha = 0.55 * (1 - s / len);
          c.fillRect(-back - s, lane, 2, 1);
        }
      }
      c.restore();
      c.globalAlpha = 1;
    }
    // yer — to'qnashuv qutisining pastki cheti: oyoq uchlari aynan soya ustida (faqat ruh havoda uchadi)
    const wisp = m.kind === "wisp";
    const ground = wisp ? y + 12 : y + m.size / 2;
    if (!m.dead)
      shadow(c, x, ground, m.kind === "warden" ? 30 : m.kind === "ashking" ? 52 : m.size);
    c.globalAlpha = Math.max(0.15, fade) * (m.evading ? 0.6 : 1);
    const sy = wisp
      ? y + Math.round(Math.sin(v.time * 3 + m.id) * 2) - 4
      : ground - spriteFootOffset(m.kind, m.anim.state, m.anim.frame);
    // haykal holatidagi qo'riqchi: tosh (runa so'ngan); qo'riqchi moxli tusini saqlaydi
    const dormant = m.state === "dormant" && m.statue;
    if (dormant)
      c.filter =
        m.kind === "warden"
          ? "grayscale(1) brightness(0.85)"
          : m.kind === "obsguard"
            ? "grayscale(0.6) brightness(0.7)"
            : "grayscale(0.4) brightness(0.8)";
    renderSprite(
      c,
      m.kind,
      m.anim.state,
      m.anim.frame,
      x,
      sy,
      m.flash > 0 && Math.floor(m.flash * 25) % 2 === 0,
      m.face < 0,
    );
    if (dormant) c.filter = "none";
    c.globalAlpha = 1;
    if (m.shieldUp) {
      // Sardor qalqoni: oldidagi bronza yoy — orqasidan urish kerak
      const a = Math.atan2(m.dirY, m.dirX);
      c.strokeStyle = m.flash > 0 ? "rgba(255,240,170,0.95)" : "rgba(201,162,90,0.7)";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y + 2, m.size / 2 + 6, a - WARDEN_SHIELD_ARC, a + WARDEN_SHIELD_ARC);
      c.stroke();
    }
    // Paladin OSMON HUKMIdan gangigan — oq-oltin yulduzchalar, boshqa gangish — sariq
    if (m.stun > 0 && !m.dead && m.holy) renderDazeStars(c, x, y - m.size / 2 - 8, v.time);
    else if (m.stun > 0 && !m.dead)
      for (let i = 0; i < 3; i++) {
        const a = v.time * 6 + (i * Math.PI * 2) / 3;
        px(c, "#ffe14d", x + Math.cos(a) * 7, y - m.size / 2 - 8 + Math.sin(a) * 2, 2, 2);
      }
    // kichik jon chizig'i (Sardordan tashqari — uniki pastda)
    if (!m.dead && m.hp < m.maxHp && m.kind !== "warden" && m.kind !== "ashking") {
      const w = 14;
      px(c, "#000", x - w / 2 - 1, y - m.size / 2 - 7, w + 2, 3);
      px(c, "#ff4d6d", x - w / 2, y - m.size / 2 - 6, (w * m.hp) / m.maxHp, 1);
    }
  }

  private prompt(c: CanvasRenderingContext2D, v: RealmView) {
    const { sim, me } = v;
    if (me.ui || v.panel !== "none" || me.p.dead) return;
    const t = sim.interactTarget(me);
    if (!t) return;
    let label = tr("rr.open");
    if (t.kind === "npc") label = tr("rr.talk");
    else {
      const o = sim.object(t.id);
      if (o?.type === "sign") label = tr("rr.read");
      else if (o?.type === "torch") label = tr("rr.light");
      else if (o?.type === "fragment") label = tr("rr.take");
      else if (o?.type === "gate") label = tr("rr.look");
      else if (o?.type === "guild")
        label =
          o.what === "gate"
            ? tr("rr.enterHall")
            : o.what === "exit"
              ? tr("rr.exit")
              : o.what === "treasury"
                ? tr("rr.treasury")
                : o.what === "quests"
                  ? tr("rr.quests")
                  : o.what === "members"
                    ? tr("rr.members")
                    : tr("rr.look");
    }
    const s = v.touch ? label : `[${actionKey(v.keys, "interact")}] ${label}`;
    const w = s.length * 5 + 6;
    const tall = t.kind === "object" ? sim.object(t.id) : undefined;
    const gate =
      tall?.type === "gate" ||
      (tall?.type === "guild" &&
        (tall.what === "gate" || tall.what === "flag" || tall.what === "exit"));
    const y = t.y - (t.kind === "npc" ? 26 : gate ? 34 : 18) + Math.round(Math.sin(v.time * 4));
    px(c, "rgba(0,0,0,0.6)", t.x - w / 2, y - 7, w, 9);
    text(c, s, t.x, y, 5, "#ffe14d", "center");
  }

  // ---------------- tun ----------------

  private night(
    c: CanvasRenderingContext2D,
    v: RealmView,
    camX: number,
    camY: number,
    ix: number,
    iy: number,
  ) {
    const { sim, me } = v;
    const d = sim.darkness;
    const t = sim.dayTime;
    // shom va tong: iliq to'q sariq tus
    if ((t > 0.5 && t < 0.62) || t > 0.93 || t < 0.04) {
      const k =
        t > 0.5 && t < 0.62
          ? 1 - Math.abs(t - 0.57) / 0.05
          : 1 - Math.min(Math.abs(t - 0.97), Math.abs(t + 0.03)) / 0.06;
      c.globalAlpha = Math.max(0, Math.min(0.22, k * 0.22));
      c.fillStyle = "#ff8a3a";
      c.fillRect(0, 0, VIEW_W, VIEW_H);
      c.globalAlpha = 1;
    }
    if (d <= 0) return;
    if (!this.light) {
      this.light = document.createElement("canvas");
      this.light.width = VIEW_W;
      this.light.height = VIEW_H;
    }
    const l = this.light.getContext("2d")!;
    l.globalCompositeOperation = "source-over";
    l.clearRect(0, 0, VIEW_W, VIEW_H);
    l.fillStyle = `rgba(6,8,26,${0.84 * d})`;
    l.fillRect(0, 0, VIEW_W, VIEW_H);
    l.globalCompositeOperation = "destination-out";
    // yumshoq yorug'lik: markazda to'liq, chetiga qarab asta qorayadi
    const glows: { x: number; y: number; r: number }[] = [];
    const hole = (x: number, y: number, r: number) => {
      const sx = Math.round(x - camX),
        sy = Math.round(y - camY);
      if (sx < -r || sy < -r || sx > VIEW_W + r || sy > VIEW_H + r) return;
      const g = l.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, "rgba(0,0,0,0.95)");
      g.addColorStop(0.45, "rgba(0,0,0,0.75)");
      g.addColorStop(0.75, "rgba(0,0,0,0.3)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      l.fillStyle = g;
      l.fillRect(sx - r, sy - r, r * 2, r * 2);
      glows.push({ x: sx, y: sy, r });
    };
    hole(ix, iy, 64 * me.light);
    for (const o of sim.region.objects) {
      const x = tileCenter(o.x),
        y = tileCenter(o.y);
      if (o.type === "lamp") hole(x, y - 10, 46);
      else if (o.type === "torch" && sim.torchLit(me, o.id)) hole(x, y - 8, 40);
      else if (o.type === "door" && !sim.doorOpen(o.id)) hole(x, y, 20);
    }
    // uylarning derazalari
    const tx0 = Math.floor(camX / TILE) - 2,
      ty0 = Math.floor(camY / TILE) - 2;
    for (let ty = ty0; ty < ty0 + VIEW_H / TILE + 4; ty++)
      for (let tx = tx0; tx < tx0 + VIEW_W / TILE + 4; tx++)
        if (sim.tileAt(tx, ty) === TILE_IDS.window) hole(tileCenter(tx), tileCenter(ty) + 6, 22);
    for (const m of sim.mobs) if (m.kind === "wisp" && !m.dead) hole(m.x, m.y, 26);
    for (const b of sim.projectiles) if (!b.arrow && !b.bullet) hole(b.x, b.y, 18);
    // Kul tog'i: lava, olov sharlari va yer ustidagi lava qurtlari yoritadi
    for (let ty = ty0; ty < ty0 + VIEW_H / TILE + 4; ty += 2)
      for (let tx = tx0 - (tx0 % 2); tx < tx0 + VIEW_W / TILE + 4; tx += 2)
        if (LAVA[sim.tileAt(tx, ty)]) hole(tileCenter(tx), tileCenter(ty), 26);
    for (const f of sim.fireballs) hole(f.x, f.y, 16);
    for (const m of sim.mobs) if (m.kind === "lavaworm" && !m.under && !m.dead) hole(m.x, m.y, 22);
    l.globalCompositeOperation = "source-over";
    c.drawImage(this.light, 0, 0);
    // iliq nur: yorug'lik doiralari ustida sarg'ish tus
    c.globalCompositeOperation = "lighter";
    for (const o of glows) {
      const g = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      g.addColorStop(0, `rgba(255,150,60,${0.1 * d})`);
      g.addColorStop(1, "rgba(255,150,60,0)");
      c.fillStyle = g;
      c.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
    }
    c.globalCompositeOperation = "source-over";
    // yulduzlar (osmonga qaragandek — ekran tepasida miltillaydi)
    if (d > 0.6)
      for (let i = 0; i < 14; i++) {
        const sx = (i * 73 + Math.floor(camX * 0.1)) % VIEW_W,
          sy = (i * 37) % 60;
        if (Math.floor(v.time * 2 + i) % 5) px(c, "rgba(220,230,255,0.5)", sx, sy, 1, 1);
      }
  }

  // ---------------- HUD ----------------

  private hud(c: CanvasRenderingContext2D, v: RealmView) {
    const { sim, me } = v;
    const p = me.p;
    for (let i = 0; i < p.maxHp; i++) heart(c, 4 + i * 10, 4, i < p.hp ? "#ff4d6d" : "#3b2a3a");
    const mt = lookOf(me).theme;
    const { on, off } = hudBarColors(mt);
    const k = Math.max(0, Math.min(1, 1 - p.dashCooldown / p.dashCd));
    px(c, "#000", 4, 14, 32, 3);
    px(c, k >= 1 ? on : off, 5, 15, 30 * k, 1);
    const sk = Math.max(0, Math.min(1, 1 - p.spinCooldown / p.spinCd));
    px(c, "#000", 4, 18, 32, 3);
    px(
      c,
      p.charged && Math.floor(v.time * 12) % 2 ? "#ffffff" : sk >= 1 ? on : off,
      5,
      19,
      30 * sk,
      1,
    );
    if (p.gunner) {
      // Mergan: barabandagi o'qlar (otilgani xira) va qayta o'qlash chizig'i — chiziqlar yonida
      const t = mt;
      for (let i = 0; i < p.ammoMax; i++) {
        const full = i < p.ammo;
        px(c, "#000", 40 + i * 5, 13, 4, 7);
        px(c, full ? t.glow : "#3a332b", 41 + i * 5, 14, 2, 1);
        px(c, full ? t.accent : "#2e2820", 41 + i * 5, 15, 2, 3);
        px(c, full ? t.accentDark : "#241f19", 41 + i * 5, 18, 2, 1);
      }
      if (p.reloading) {
        const rk = Math.max(0, Math.min(1, 1 - p.reloadT / p.reloadTime));
        px(c, "#000", 40, 21, p.ammoMax * 5 - 1, 2);
        px(c, t.glow, 41, 21, (p.ammoMax * 5 - 3) * rk, 1);
      }
    }
    if (p.paladin) {
      // Paladin: QASAM chizig'i (faol — qolgan vaqt) chiziqlar yonida
      const t = mt;
      const vk = p.vowing
        ? p.vowT / VOW_TIME
        : Math.max(0, Math.min(1, 1 - p.vowCooldown / p.vowCd));
      px(c, "#000", 40, 14, 22, 3);
      px(c, p.vowing ? t.glow : vk >= 1 ? t.accent : t.accentDark, 41, 15, 20 * vk, 1);
      drawRoleIcon(c, "tank", 40, 18, vk >= 1 || p.vowing ? t.accent : t.accentDark);
    }
    coin(c, 4, 24);
    text(c, String(me.gold), 13, 30, 6, "#ffcc33");
    // kashfiyotlar chap ustunda: mini-xarita va KUN/TUN bilan to'qnashmaydi (umumiy son ko'rsatilmaydi)
    text(c, tr("rr.secrets", { n: me.secrets.length }), 4, 40, 5, "#c9a25a");

    // faol topshiriq
    const q = Object.entries(me.quests).find(([, s]) => s.status !== "done");
    if (q) {
      const def = sim.data.quests[q[0]]!;
      const st = q[1];
      const step = def.steps[st.step];
      const line =
        st.status === "ready"
          ? (def.back ?? tr("rr.backElder"))
          : step
            ? step.type === "kill"
              ? `${step.text} ${st.progress}/${step.count}`
              : step.type === "deliver"
                ? `${step.text} ${Math.min(sim.countItem(me, step.item), step.count)}/${step.count}`
                : step.text
            : "";
      text(c, def.name, 4, 52, 5, "#ffe14d");
      wrap(line, 26).forEach((s, i) => text(c, s, 4, 61 + i * 8, 5, "#e0d6ee"));
    }

    // mini-xarita
    const mw = 60,
      mh = 44,
      mx = VIEW_W - mw - 4,
      my = 4;
    const map = this.exploredMap(v);
    const ptx = Math.floor(p.x / TILE),
      pty = Math.floor(p.y / TILE);
    const ar = this.area;
    const ax = ar?.x ?? 0,
      ay = ar?.y ?? 0;
    const sx = Math.max(ax, Math.min(ax + (ar?.w ?? sim.map.w) - mw, ptx - mw / 2)),
      sy = Math.max(ay, Math.min(ay + (ar?.h ?? sim.map.h) - mh, pty - mh / 2));
    px(c, "#000", mx - 2, my - 2, mw + 4, mh + 4);
    px(c, "#5c4a6e", mx - 1, my - 1, mw + 2, mh + 2);
    c.drawImage(map, sx, sy, mw, mh, mx, my, mw, mh);
    for (const n of sim.region.npcs)
      if (sim.isExplored(me, n.x, n.y) && n.x >= sx && n.y >= sy && n.x < sx + mw && n.y < sy + mh)
        px(c, "#ffe14d", mx + n.x - sx - 1, my + n.y - sy - 1, 2, 2);
    if (Math.floor(v.time * 3) % 2) px(c, "#ffffff", mx + ptx - sx - 1, my + pty - sy - 1, 3, 3);
    v.buttons.push({ x: mx, y: my, w: mw, h: mh, act: () => v.act.panel("map") });
    // vaqt
    const night = sim.night;
    if (night) {
      px(c, "#e6f0ff", mx, my + mh + 4, 5, 5);
      px(c, "#1f1730", mx + 2, my + mh + 4, 3, 3);
    } else {
      px(c, "#ffcc33", mx, my + mh + 4, 5, 5);
      px(c, "#fff2a8", mx + 1, my + mh + 5, 2, 2);
    }
    text(
      c,
      night ? tr("rr.night") : tr("rr.day"),
      mx + 8,
      my + mh + 9,
      5,
      night ? "#9fd0ef" : "#ffe14d",
    );
    this.netBadge(c, v, VIEW_W - 4, my + mh + 19);
    if (v.net.mode === "online" && v.panel === "none" && !me.ui)
      this.netButtons(c, v, my + mh + 32);

    // inventar (8 slot)
    const sw = 17,
      x0 = (VIEW_W - sw * 8) / 2,
      y0 = VIEW_H - 21;
    for (let i = 0; i < 8; i++) {
      const s = me.inv[i];
      const def = s ? sim.data.items[s.item] : undefined;
      const x = x0 + i * sw;
      px(c, "#000", x, y0, sw - 1, sw - 1);
      px(c, def ? RARITY_COLOR[def.rarity] : "#3b2a3a", x + 1, y0 + 1, sw - 3, sw - 3);
      px(c, "#1f1730", x + 2, y0 + 2, sw - 5, sw - 5);
      if (def?.rarity === "legendary") {
        // afsonaviy: chekka bo'ylab yugurayotgan yorqin nuqta va ichki porlash
        const per = (sw - 3) * 4,
          k = Math.floor(v.time * 24 + i * 5) % per,
          e = sw - 3;
        const [gx, gy] =
          k < e
            ? [k, 0]
            : k < e * 2
              ? [e - 1, k - e]
              : k < e * 3
                ? [e * 3 - k - 1, e - 1]
                : [0, per - k - 1];
        px(c, "#fff2c0", x + 1 + gx, y0 + 1 + gy, 1, 1);
        c.globalAlpha = 0.18 + 0.12 * Math.sin(v.time * 5 + i);
        px(c, "#ffb02e", x + 2, y0 + 2, sw - 5, sw - 5);
        c.globalAlpha = 1;
      }
      if (def && s) {
        drawItemIcon(c, def.icon, x + 2, y0 + 2);
        if (s.n > 1) text(c, String(s.n), x + sw - 3, y0 + sw - 3, 5, "#ffffff", "right");
      }
      if (!v.touch) text(c, String(i + 1), x + 2, y0 - 1, 4, "rgba(224,214,238,0.6)");
      v.buttons.push({ x, y: y0, w: sw - 1, h: sw - 1, act: () => v.act.use(i) });
    }

    // Kul qiroli: katta jon chizig'i, faza belgilari va g'azab taymeri (jangda yoki zalda bo'lsa)
    const king = sim.mobs.find((m) => m.kind === "ashking" && !m.dead);
    const raid = sim.raid;
    const inRaid = !!king && !!raid?.active && (raid.inArena(p.x, p.y) || p.dead);
    if (inRaid && king && raid && v.intro <= 0) {
      const bw = 200,
        bx = (VIEW_W - bw) / 2,
        by = VIEW_H - 36;
      const name = `${MOB_STATS.ashking.name} · ${PHASE_TEXT[king.phase] ?? ""}`;
      text(c, name, VIEW_W / 2, by - 3, 6, raid.enraged ? "#ff3b1a" : "#ffb02e", "center");
      px(c, "#000", bx - 1, by, bw + 2, 7);
      px(c, "#3b1a14", bx, by + 1, bw, 5);
      const hpCol = raid.enraged && Math.floor(v.time * 6) % 2 ? "#ffd36a" : "#ff5a1a";
      px(c, hpCol, bx, by + 1, (bw * king.hp) / king.maxHp, 5);
      // faza chegaralari (60% va 30%)
      px(c, "#ffffff", bx + bw * 0.6, by + 1, 1, 5);
      px(c, "#ffffff", bx + bw * 0.3, by + 1, 1, 5);
      // g'azab taymeri va jamoa
      const left = Math.max(0, KING_ENRAGE - raid.elapsed);
      const mm = Math.floor(left / 60),
        ss = Math.floor(left % 60);
      text(
        c,
        raid.enraged ? tr("g.fury") : tr("rr.furyT", { m: mm, s: String(ss).padStart(2, "0") }),
        bx + bw,
        by + 15,
        5,
        raid.enraged || left < 30 ? "#ff3b1a" : "#e0d6ee",
        "right",
      );
      text(c, tr("rr.party", { n: raid.party }), bx, by + 15, 5, "#e0d6ee");
    }
    // Sardor jon chizig'i
    const boss = sim.mobs.find((m) => m.kind === "warden" && m.target === me.id && !m.dead);
    if (boss) {
      const bw = 150,
        bx = (VIEW_W - bw) / 2,
        by = VIEW_H - 34;
      text(
        c,
        MOB_STATS.warden.name,
        VIEW_W / 2,
        by - 3,
        6,
        boss.raging ? "#ff7a2a" : "#e0d6ee",
        "center",
      );
      px(c, "#000", bx - 1, by, bw + 2, 6);
      px(c, "#3b2a3a", bx, by + 1, bw, 4);
      px(c, boss.raging ? "#ff7a2a" : "#c1121f", bx, by + 1, (bw * boss.hp) / boss.maxHp, 4);
      px(c, "#ffffff", bx + bw / 2, by + 1, 1, 4);
    }

    // xabarlar
    v.toasts.slice(-3).forEach((t, i, arr) => {
      const y = VIEW_H - 44 - (arr.length - 1 - i) * 9 - (boss ? 14 : inRaid ? 18 : 0);
      c.globalAlpha = Math.min(1, t.t);
      text(c, t.text, VIEW_W / 2, y, 6, t.color, "center");
      c.globalAlpha = 1;
    });
    // joy nomi / katta e'lon
    const b = v.banner;
    if (b.t > 0) {
      c.globalAlpha = Math.min(1, b.t);
      text(c, b.text, VIEW_W / 2, 74, 10, b.color, "center");
      if (b.sub) text(c, b.sub, VIEW_W / 2, 88, 6, "#e0d6ee", "center");
      c.globalAlpha = 1;
    }
    if (p.dead) {
      px(c, "rgba(0,0,0,0.5)", 0, 96, VIEW_W, 40);
      text(c, tr("rr.dead"), VIEW_W / 2, 114, 10, "#ff4d6d", "center");
      const wait = Math.max(0, Math.ceil(KING_RESPAWN - (v.time - v.deadAt)));
      text(
        c,
        inRaid
          ? tr("rr.respawn", { s: wait })
          : this.area?.id === "ashmount"
            ? "Kul darvozasi yonida o'zingizga kelasiz..."
            : "Qishloqda o'zingizga kelasiz...",
        VIEW_W / 2,
        128,
        6,
        "#e0d6ee",
        "center",
      );
    }
  }

  /** O'ng yuqorida: "ONLAYN: N" va ping yoki tr("rr.offline") */
  private netBadge(c: CanvasRenderingContext2D, v: RealmView, x: number, y: number) {
    const n = v.net;
    if (n.mode === "online") {
      const label = tr("rr.online", { n: n.n });
      px(c, "#7be07b", x - label.length * 5 - 6, y - 5, 4, 4);
      text(c, label, x, y, 5, "#7be07b", "right");
      if (n.ping > 0) {
        const ms = Math.round(n.ping);
        text(c, `${ms} ms`, x, y + 8, 4, ms > 250 ? "#ff9a3c" : "#8a7a9a", "right");
      }
    } else if (n.mode === "connecting")
      text(
        c,
        tr("rr.connecting") + ".".repeat(1 + (Math.floor(v.time * 3) % 3)),
        x,
        y,
        5,
        "#c9a25a",
        "right",
      );
    else text(c, tr("rr.offline"), x, y, 5, "#8a7a9a", "right");
  }

  /** Onlayn: DO'ST (chaqirish) va CHAT tugmalari, ochiq bo'lsa — tayyor iboralar */
  private netButtons(c: CanvasRenderingContext2D, v: RealmView, y: number) {
    const btn = (label: string, x: number, w: number, act: () => void, on = false) => {
      px(c, on ? "#7be07b" : "#5c4a6e", x, y, w, 12);
      px(c, "#2b1c3e", x + 1, y + 1, w - 2, 10);
      text(c, label, x + w / 2, y + 9, 5, on ? "#7be07b" : "#e0d6ee", "center");
      v.buttons.push({ x, y, w, h: 12, act });
    };
    btn(tr("rr.chat"), VIEW_W - 4 - 30, 30, () => v.act.chat(), v.chatOpen);
    // Gildiya zalida do'st chaqirilmaydi (faqat a'zolar) — o'rniga vodiyga qaytish
    if (v.sim?.region.indoor)
      btn(tr("rr.toValley"), VIEW_W - 4 - 30 - 4 - 38, 38, () => v.act.leaveHall?.());
    else btn(tr("rr.addFriend"), VIEW_W - 4 - 30 - 4 - 38, 38, () => v.act.invite());
    if (!v.chatOpen) return;
    PHRASES.forEach((p, i) => {
      const w = 76,
        x = VIEW_W - 4 - w,
        by = y + 16 + i * 14;
      px(c, "#9fd0ef", x, by, w, 12);
      px(c, "#1f1730", x + 1, by + 1, w - 2, 10);
      const label = v.touch ? p : `${i + 1} ${p}`;
      text(c, label, x + 4, by + 9, 5, "#e0d6ee");
      v.buttons.push({ x, y: by, w, h: 12, act: () => v.act.say(i) });
    });
  }

  // ---------------- oynalar ----------------

  /** Reyd boss kirish sahnasi: kino qatorlari, olovli chiziq, katta nom va boss surati. */
  private raidIntro(c: CanvasRenderingContext2D, v: RealmView) {
    const k = v.intro;
    if (k <= 0) return;
    const t = 1 - k;
    const a = Math.min(1, t / 0.12, k / 0.15);
    const slide = Math.round((1 - Math.min(1, t / 0.18)) * 70);
    c.globalAlpha = a;
    px(c, "rgba(0,0,0,0.88)", 0, 0, VIEW_W, 26);
    px(c, "rgba(0,0,0,0.88)", 0, VIEW_H - 26, VIEW_W, 26);
    px(c, "rgba(18,4,3,0.85)", 0, 142, VIEW_W, 56);
    px(c, "#ff6a1a", 0, 142, VIEW_W, 1);
    px(c, "#ffe08a", 0, 143, VIEW_W, 1);
    px(c, "#ff6a1a", 0, 197, VIEW_W, 1);
    renderSprite(c, "ashking", "attack", 2, 46 - slide, 150, false);
    text(c, MOB_STATS.ashking.name, VIEW_W / 2 + 22 - slide, 170, 14, "#ff6a1a", "center");
    text(c, tr("rr.kingSub"), VIEW_W / 2 + 22 + slide, 184, 5, "#e0d6ee", "center");
    text(c, tr("rr.raidTag"), VIEW_W / 2 + 22 + slide, 193, 4, "#ffb02e", "center");
    c.globalAlpha = 1;
  }

  private overlays(c: CanvasRenderingContext2D, v: RealmView) {
    this.raidIntro(c, v);
    const { sim, me } = v;
    const ui = me.ui;
    if (ui?.kind === "dialog") return this.dialog(c, v, ui.npc, ui.node);
    if (ui?.kind === "shop") return this.shop(c, v, ui.npc);
    if (ui?.kind === "lore") {
      const s = sim.region.secrets.find((s) => s.id === ui.secret);
      if (s?.type === "tablet") this.textBox(c, v, s.lore[0] ?? "", s.lore.slice(1), "#c9a25a");
      return;
    }
    if (ui?.kind === "sign")
      return this.textBox(c, v, ui.title ?? tr("rr.sign"), ui.text, "#8a6a44");
    if (v.panel === "journal") return this.journal(c, v);
    if (v.panel === "map") return this.fullMap(c, v);
    if (v.panel === "pause") return this.pause(c, v);
    if (v.panel === "invite") return this.invite(c, v);
    if (v.panel === "intro")
      return this.textBox(
        c,
        v,
        tr("rr.realm"),
        [tr("rr.intro1"), v.touch ? touchIntro(v.me.hero) : keysIntro(v.keys), tr("rr.intro2")],
        "#ffe14d",
      );
  }

  private closeBtn(
    c: CanvasRenderingContext2D,
    v: RealmView,
    x: number,
    y: number,
    label = tr("common.close"),
  ) {
    const w = label.length * 5 + 10;
    px(c, "#5c4a6e", x, y, w, 12);
    px(c, "#2b1c3e", x + 1, y + 1, w - 2, 10);
    text(c, label, x + w / 2, y + 9, 5, "#e0d6ee", "center");
    v.buttons.push({ x, y, w, h: 12, act: () => v.act.close() });
  }

  private textBox(
    c: CanvasRenderingContext2D,
    v: RealmView,
    title: string,
    lines: string[],
    color: string,
  ) {
    const body = lines.flatMap((l) => [...wrap(l, 46), ""]);
    const h = 34 + body.length * 8;
    const y = Math.max(8, (VIEW_H - h) / 2);
    panel(c, 16, y, 288, h, color);
    text(c, title, VIEW_W / 2, y + 14, 7, color, "center");
    body.forEach((l, i) => text(c, l, 26, y + 28 + i * 8, 5, "#e0d6ee"));
    this.closeBtn(
      c,
      v,
      VIEW_W / 2 - 25,
      y + h - 15,
      v.touch ? tr("rr.next") : tr("rr.nextKey", { k: actionKey(v.keys, "interact") }),
    );
  }

  private dialog(c: CanvasRenderingContext2D, v: RealmView, npcId: string, nodeId: string) {
    const { sim, me } = v;
    const npc = sim.region.npcs.find((n) => n.id === npcId);
    const node = sim.data.dialogs[npc?.dialog ?? ""]?.nodes[nodeId];
    if (!npc || !node) return;
    const lines = node.text.flatMap((t) => wrap(t, 40));
    const choices = sim.visibleChoices(me);
    const h = 26 + lines.length * 8 + choices.length * 11;
    const y = VIEW_H - h - 4;
    panel(c, 6, y, 308, h, "#c9a25a");
    px(c, "#2b1c3e", 12, y + 6, 38, 38);
    renderSprite(
      c,
      npc.sprite as SpriteKind,
      "idle",
      Math.floor(v.time * 2) % 2,
      31,
      y + 27,
      false,
    );
    text(c, npc.name, 58, y + 13, 6, "#ffe14d");
    lines.forEach((l, i) => text(c, l, 58, y + 24 + i * 8, 5, "#e0d6ee"));
    const cy0 = y + 26 + lines.length * 8;
    choices.forEach((ch, i) => {
      const yy = cy0 + i * 11;
      const sel = v.sel === i;
      const hov = v.hover && v.hover.y >= yy - 1 && v.hover.y < yy + 10 && v.hover.x > 54;
      if (sel || hov) px(c, "#3b2a55", 56, yy - 1, 252, 10);
      text(c, `${i + 1}. ${ch.text}`, 60, yy + 7, 5, sel ? "#ffe14d" : "#b8a8cc");
      v.buttons.push({ x: 54, y: yy - 1, w: 256, h: 11, act: () => v.act.choose(i) });
    });
  }

  private shop(c: CanvasRenderingContext2D, v: RealmView, npc: string) {
    const { sim, me } = v;
    const list = sim.shopList(npc);
    panel(c, 14, 16, 292, 196, "#c9a25a");
    text(c, tr("rr.merchant"), 24, 30, 7, "#ffe14d");
    coin(c, 236, 23);
    text(c, String(me.gold), 246, 30, 6, "#ffcc33");
    text(c, tr("shop.buy"), 24, 46, 5, "#c9a25a");
    list.forEach((id, i) => {
      const def = sim.data.items[id]!;
      const y = 52 + i * 20;
      const sel = v.sel === i;
      px(c, sel ? "#3b2a55" : "#261b38", 22, y, 132, 18);
      drawItemIcon(c, def.icon, 25, y + 3);
      text(c, def.name, 41, y + 8, 5, RARITY_COLOR[def.rarity]);
      text(c, def.desc, 41, y + 16, 4, "#b8a8cc");
      coin(c, 132, y + 5);
      text(c, String(def.price ?? 0), 152, y + 11, 5, "#ffcc33", "right");
      v.buttons.push({ x: 22, y, w: 132, h: 18, act: () => v.act.buy(id) });
    });
    text(c, tr("rr.sell"), 166, 46, 5, "#c9a25a");
    for (let i = 0; i < 8; i++) {
      const s = me.inv[i];
      const def = s ? sim.data.items[s.item] : undefined;
      const x = 166 + (i % 4) * 34,
        y = 52 + Math.floor(i / 4) * 34;
      const sel = v.sel === list.length + i;
      px(c, "#000", x, y, 30, 30);
      px(c, def ? RARITY_COLOR[def.rarity] : "#3b2a3a", x + 1, y + 1, 28, 28);
      px(c, sel ? "#3b2a55" : "#1f1730", x + 2, y + 2, 26, 26);
      if (s && def) {
        drawItemIcon(c, def.icon, x + 9, y + 4);
        if (s.n > 1) text(c, String(s.n), x + 27, y + 14, 4, "#ffffff", "right");
        coin(c, x + 4, y + 20);
        text(c, `+${def.sell}`, x + 12, y + 26, 4, "#ffcc33");
        v.buttons.push({ x, y, w: 30, h: 30, act: () => v.act.sell(i) });
      }
    }
    // tanlangan buyum haqida
    const selItem =
      v.sel < list.length ? list[v.sel] : (me.inv[v.sel - list.length]?.item ?? undefined);
    const def = selItem ? sim.data.items[selItem] : undefined;
    if (def) {
      text(c, def.name, 166, 132, 5, RARITY_COLOR[def.rarity]);
      text(c, RARITY_NAME[def.rarity], 166, 141, 4, RARITY_COLOR[def.rarity]);
      wrap(def.desc, 26).forEach((l, i) => text(c, l, 166, 151 + i * 7, 4, "#e0d6ee"));
    }
    if (!v.touch)
      text(
        c,
        `Strelka — tanlash, ${actionKey(v.keys, "attack")} — olish/sotish`,
        24,
        196,
        4,
        "#8a7a9a",
      );
    this.closeBtn(c, v, 250, 194);
  }

  private journal(c: CanvasRenderingContext2D, v: RealmView) {
    const { sim, me } = v;
    panel(c, 14, 10, 292, 220, "#c9a25a");
    text(c, tr("rr.journal"), VIEW_W / 2, 26, 7, "#ffe14d", "center");
    let y = 42;
    const entries = Object.entries(me.quests).sort(
      (a, b) => Number(a[1].status === "done") - Number(b[1].status === "done"),
    );
    if (!entries.length) {
      text(c, tr("rr.noQuest"), 26, y, 5, "#b8a8cc");
      text(c, tr("rr.talkElder"), 26, y + 9, 5, "#b8a8cc");
    }
    for (const [id, st] of entries) {
      const def = sim.data.quests[id];
      if (!def || y > 200) continue;
      const done = st.status === "done";
      text(c, `${done ? "✓ " : ""}${def.name}`, 24, y, 6, done ? "#6a8a5a" : "#ffe14d");
      y += 9;
      if (!done) {
        for (const l of wrap(def.desc, 46)) {
          text(c, l, 26, y, 4, "#b8a8cc");
          y += 7;
        }
        def.steps.forEach((s, i) => {
          if (i > st.step) return;
          const ok = i < st.step || st.status === "ready";
          const prog =
            !ok && s.type === "kill"
              ? ` ${st.progress}/${s.count}`
              : !ok && s.type === "deliver"
                ? ` ${Math.min(sim.countItem(me, s.item), s.count)}/${s.count}`
                : "";
          text(c, `${ok ? "+" : ">"} ${s.text}${prog}`, 30, y + 2, 5, ok ? "#6a8a5a" : "#e0d6ee");
          y += 9;
        });
        if (st.status === "ready") {
          text(c, `> ${def.back ?? tr("rr.backElder")}ing`, 30, y + 2, 5, "#ffe14d");
          y += 9;
        }
      }
      y += 6;
    }
    text(c, tr("rr.secrets", { n: me.secrets.length }), 24, 212, 5, "#c9a25a");
    text(c, tr("rr.places", { n: me.landmarks.length }), 150, 212, 5, "#c9a25a");
    // unvonlar (birinchi g'alabalar) — onlayn ism ostida ham ko'rinadi
    const titles = me.titles.map((t) => TITLE_TEXT[t]).filter(Boolean);
    if (titles.length) text(c, tr("rr.titles", { list: titles.join(", ") }), 24, 203, 5, "#ffb02e");
    this.closeBtn(
      c,
      v,
      248,
      204,
      v.touch ? tr("common.close") : tr("rr.closeKey", { k: actionKey(v.keys, "journal") }),
    );
  }

  private fullMap(c: CanvasRenderingContext2D, v: RealmView) {
    const { sim, me } = v;
    px(c, "rgba(0,0,0,0.85)", 0, 0, VIEW_W, VIEW_H);
    const map = this.exploredMap(v);
    // faqat o'yinchi turgan hudud (vodiy yoki Kul tog'i)
    const a = this.area ?? { x: 0, y: 0, w: sim.map.w, h: sim.map.h, name: sim.region.name };
    const inA = (tx: number, ty: number) =>
      tx >= a.x && ty >= a.y && tx < a.x + a.w && ty < a.y + a.h;
    const s = Math.min((VIEW_H - 30) / a.h, (VIEW_W - 20) / a.w);
    const w = a.w * s,
      h = a.h * s;
    const x0 = Math.round((VIEW_W - w) / 2),
      y0 = 20;
    px(c, "#5c4a6e", x0 - 2, y0 - 2, w + 4, h + 4);
    c.drawImage(map, a.x, a.y, a.w, a.h, x0, y0, w, h);
    text(c, a.name, VIEW_W / 2, 13, 7, "#ffe14d", "center");
    for (const l of sim.region.landmarks)
      if (me.landmarks.includes(l.id) && inA(l.x, l.y))
        text(c, l.name, x0 + (l.x - a.x) * s, y0 + (l.y - a.y) * s, 4, "#ffffff", "center");
    for (const n of sim.region.npcs)
      if (sim.isExplored(me, n.x, n.y) && inA(n.x, n.y))
        px(c, "#ffe14d", x0 + (n.x - a.x) * s - 1, y0 + (n.y - a.y) * s - 1, 3, 3);
    if (Math.floor(v.time * 3) % 2)
      px(
        c,
        "#ff4d6d",
        x0 + (me.p.x / TILE - a.x) * s - 2,
        y0 + (me.p.y / TILE - a.y) * s - 2,
        4,
        4,
      );
    v.buttons.push({ x: 0, y: 0, w: VIEW_W, h: VIEW_H, act: () => v.act.panel("none") });
  }

  private pause(c: CanvasRenderingContext2D, v: RealmView) {
    px(c, "rgba(0,0,0,0.6)", 0, 0, VIEW_W, VIEW_H);
    panel(c, 80, 48, 160, 160, "#5c4a6e");
    text(c, tr("g.pause"), VIEW_W / 2, 70, 8, "#ffe14d", "center");
    const btn = (label: string, y: number, act: () => void) => {
      px(c, "#5c4a6e", 100, y, 120, 18);
      px(c, "#2b1c3e", 101, y + 1, 118, 16);
      text(c, label, VIEW_W / 2, y + 12, 6, "#e0d6ee", "center");
      v.buttons.push({ x: 100, y, w: 120, h: 18, act });
    };
    btn(tr("rr.resume"), 82, () => v.act.panel("none"));
    btn(tr("m.settings"), 104, () => v.act.settings());
    if (v.sim?.region.indoor) btn(tr("rr.leaveHall"), 126, () => v.act.leaveHall?.());
    else btn(tr("rr.invite"), 126, () => v.act.invite());
    btn(tr("g.mainMenu"), 148, () => v.act.exit());
    text(
      c,
      v.net.mode === "online" ? tr("rr.onlineGoes") : tr("rr.saved"),
      VIEW_W / 2,
      190,
      5,
      "#8a7a9a",
      "center",
    );
  }

  /** DO'STNI CHAQIRISH: xona kodi, havola, nusxalash/ulashish; oflayn — qayta ulanish */
  private invite(c: CanvasRenderingContext2D, v: RealmView) {
    px(c, "rgba(0,0,0,0.6)", 0, 0, VIEW_W, VIEW_H);
    const x0 = 36,
      w = VIEW_W - 72,
      y0 = 28,
      h = 186;
    panel(c, x0, y0, w, h, "#7be07b");
    text(c, tr("rr.invite"), VIEW_W / 2, y0 + 18, 8, "#7be07b", "center");
    const btn = (label: string, x: number, y: number, bw: number, act: () => void, hot = false) => {
      px(c, hot ? "#7be07b" : "#5c4a6e", x, y, bw, 16);
      px(c, "#2b1c3e", x + 1, y + 1, bw - 2, 14);
      text(c, label, x + bw / 2, y + 11, 5, hot ? "#7be07b" : "#e0d6ee", "center");
      v.buttons.push({ x, y, w: bw, h: 16, act });
    };
    const close = () =>
      btn(tr("common.close"), VIEW_W / 2 - 30, y0 + h - 24, 60, () => v.act.close());
    const code = v.net.mode === "online" ? v.net.code : null;
    if (!code || !v.link) {
      const lines = v.canConnect
        ? [
            tr("rr.needOnline"),
            v.net.mode === "connecting" ? "Serverga ulanmoqda..." : tr("rr.checkNet"),
          ]
        : [tr("rr.noOnline")];
      lines
        .flatMap((l) => wrap(l, 40))
        .forEach((l, i) => text(c, l, VIEW_W / 2, y0 + 50 + i * 10, 5, "#e0d6ee", "center"));
      if (v.canConnect && v.net.mode === "offline")
        btn(tr("rr.reconnect"), VIEW_W / 2 - 50, y0 + 100, 100, () => v.act.reconnect(), true);
      close();
      return;
    }
    text(c, tr("rr.roomCode"), VIEW_W / 2, y0 + 36, 5, "#8a7a9a", "center");
    text(c, code, VIEW_W / 2, y0 + 58, 16, "#ffe14d", "center");
    text(
      c,
      tr("rr.inRoom", { n: v.net.n, cap: ROOM_CAP }),
      VIEW_W / 2,
      y0 + 72,
      5,
      "#7be07b",
      "center",
    );
    wrap(tr("rr.inviteHow"), 44).forEach((l, i) =>
      text(c, l, VIEW_W / 2, y0 + 88 + i * 9, 5, "#e0d6ee", "center"),
    );
    text(c, v.link.replace(/^https?:\/\//, ""), VIEW_W / 2, y0 + 116, 4, "#9fd0ef", "center");
    const bw = 112;
    // ulashish bo'lmasa — nusxalash markazda
    const cx = v.share ? VIEW_W / 2 - bw - 3 : VIEW_W / 2 - bw / 2;
    btn(tr("rr.copyLink"), cx, y0 + 126, bw, () => v.act.copy(), !v.share);
    if (v.share)
      btn(
        v.share === "telegram" ? tr("rr.sendTg") : tr("rr.share"),
        VIEW_W / 2 + 3,
        y0 + 126,
        bw,
        () => v.act.share(),
        true,
      );
    close();
  }
}

/** Afsonaviy buyum porlashi: sekin aylanuvchi nurlar va miltillovchi yadro (yerda va inventarda). */
export function legendaryRays(c: CanvasRenderingContext2D, x: number, y: number, t: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.globalAlpha = 0.5 + 0.25 * Math.sin(t * 4);
  c.fillStyle = "#fff2c0";
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate(t * 0.9 + (i * Math.PI) / 4);
    c.fillRect(-1, -(i % 2 ? 12 : 15), 2, i % 2 ? 4 : 6);
    c.restore();
  }
  c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 6);
  c.fillStyle = "#ffb02e";
  c.beginPath();
  c.arc(0, 0, 10, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function inView(x: number, y: number, camX: number, camY: number, pad = 32) {
  return x > camX - pad && y > camY - pad && x < camX + VIEW_W + pad && y < camY + VIEW_H + pad;
}

/** Boshqa o'yinchi ustida ism, jon chizig'i va chat iborasi */
/** Afsonaviy skin belgisi: 5x5 oltin olmos (ism yonida) */
export function legendBadge(c: CanvasRenderingContext2D, x: number, y: number) {
  px(c, "#000", x, y - 1, 3, 5);
  px(c, "#000", x - 1, y, 5, 3);
  px(c, "#ffcc33", x + 1, y, 1, 3);
  px(c, "#ffcc33", x, y + 1, 3, 1);
  px(c, "#fff6c8", x + 1, y + 1, 1, 1);
}

function playerLabel(
  c: CanvasRenderingContext2D,
  rp: RealmPlayer,
  x: number,
  y: number,
  name: string | null,
  say: string | undefined,
  level = 0,
  guild: { tag: string; emblem: string } | null = null,
  /** Pufakchaning yumshoq paydo bo'lishi/so'nishi (realmFx.ts: bubbleLook) */
  look: { alpha: number; rise: number; scale: number } = { alpha: 1, rise: 0, scale: 1 },
) {
  const p = rp.p;
  let top = y - 20;
  if (name && !p.dead && !p.hidden) {
    // unvon (masalan, "Kul qirolini yenggan") ism ostida, jon chizig'i undan pastda
    const title = rp.titles[0] ? TITLE_TEXT[rp.titles[0]] : undefined;
    const bar = top + 2;
    if (title) {
      text(c, title, x, top, 4, "#ffb02e", "center");
      top -= 6;
    }
    // gildiya: kichik gerb va [TEG] ism oldida — hammasi birga markazda
    c.font = `4px ${FONT}`;
    const tag = guild ? `[${guild.tag}]` : "";
    const tw = guild ? Math.ceil(c.measureText(tag).width) + MINI_W + 3 : 0;
    const nw = Math.ceil(c.measureText(name).width) + tw;
    const left = x - nw / 2;
    if (guild) {
      drawEmblemMini(c, guild.emblem, Math.round(left), top - 6);
      text(c, tag, left + MINI_W + 1, top, 4, "#ffd97a", "left");
    }
    // ism skin rangida; afsonaviy skin — ism o'ng tomonida kichik oltin olmos belgi
    const look = lookOf(rp);
    const badge = look.tier === "legendary" ? 6 : 0;
    text(c, name, left + tw, top, 4, look.theme.uiText, "left");
    if (badge) legendBadge(c, Math.round(x + nw / 2 + 2), top - 4);
    // rol belgisi ism yonida (TANK, JANGCHI, SEHRGAR, UZOQDAN)
    c.font = `4px ${FONT}`;
    drawRoleIcon(c, HERO_ROLE[rp.hero], x - nw / 2 - 10, top - 6);
    // o'yinchi darajasi (akkaunt bilan kirganlar) — ism o'ng tomonida sariq belgida
    if (level > 0) {
      const lt = String(level);
      const lw = Math.ceil(c.measureText(lt).width) + 2;
      const lx = Math.round(x + nw / 2 + 3 + badge);
      px(c, "#000", lx - 1, top - 6, lw + 2, 8);
      px(c, "#ffcc33", lx, top - 5, lw, 6);
      c.textAlign = "left";
      c.fillStyle = "#1f1730";
      c.fillText(lt, lx + 1, Math.round(top));
    }
    const w = 16;
    px(c, "#000", x - w / 2 - 1, bar, w + 2, 3);
    px(c, "#3b2a3a", x - w / 2, bar + 1, w, 1);
    px(c, "#ff4d6d", x - w / 2, bar + 1, (w * Math.max(0, p.hp)) / p.maxHp, 1);
    top -= 7;
  }
  if (say) {
    c.font = `5px ${FONT}`;
    const w = Math.ceil(c.measureText(say).width) + 6;
    // yumshoq paydo bo'ladi: pastdan ko'tarilib kattalashadi, oxirida so'nadi
    c.save();
    c.globalAlpha = look.alpha;
    if (look.scale !== 1 || look.rise) {
      c.translate(Math.round(x), Math.round(top + 2 + look.rise));
      c.scale(look.scale, look.scale);
      c.translate(-Math.round(x), -Math.round(top + 2));
    }
    px(c, "#000", x - w / 2 - 1, top - 9, w + 2, 11);
    px(c, "#f4efe6", x - w / 2, top - 8, w, 9);
    px(c, "#f4efe6", x - 1, top + 1, 2, 2);
    c.font = `5px ${FONT}`;
    c.textAlign = "center";
    c.fillStyle = "#1f1730";
    c.fillText(say, Math.round(x), Math.round(top - 1));
    c.restore();
  }
}

function shadow(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
  c.fillStyle = "rgba(0,0,0,0.3)";
  c.fillRect(Math.round(x - w / 2), Math.round(y - 1), Math.round(w), 2);
  c.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 2), Math.round(w - 4), 4);
}

/**
 * Hujum ogohlantirishi. Doira (yerga zarba) — ichidan qizil bo'lib to'lib boradi;
 * chiziq (hamla) — yarim shaffof qizil yo'lak, ichida harakatlanuvchi yo'nalish o'qlari.
 * To'lish darajasi sim'dagi windup vaqtidan (k.t / k.total) olinadi.
 */
export function drawMark(c: CanvasRenderingContext2D, k: Mark, time: number, edgeOnly = false) {
  const prog = Math.max(0, Math.min(1, 1 - k.t / k.total));
  // oxirgi lahzada chekka yorqinroq miltillaydi (oq to'ldirish yo'q)
  const hot = k.t < 0.2 && Math.floor(time * 16) % 2 === 0;
  const edge = hot ? "#ffb0a0" : "#ff4a3a";
  c.save();
  if (edgeOnly) {
    c.globalAlpha = 0.55;
    c.strokeStyle = edge;
    c.lineWidth = 1;
    if (k.kind === "cone") {
      const a = Math.atan2(k.dy, k.dx);
      c.beginPath();
      c.moveTo(k.x, k.y);
      c.arc(k.x, k.y, k.r, a - k.len, a + k.len);
      c.closePath();
      c.stroke();
    } else if (
      k.kind === "circle" ||
      k.kind === "crack" ||
      k.kind === "meteor" ||
      k.kind === "stack"
    ) {
      c.beginPath();
      c.arc(k.x, k.y, k.r - 0.5, 0, Math.PI * 2);
      c.stroke();
    } else {
      c.translate(k.x, k.y);
      c.rotate(Math.atan2(k.dy, k.dx));
      c.strokeRect(0.5, -k.r + 0.5, k.len - 1, k.r * 2 - 1);
    }
    c.restore();
    return;
  }
  if (k.kind === "cone") {
    // olov konusi: boss yo'nalishida yelpig'ich, chetlari qizil, ichi asta to'ladi
    const a = Math.atan2(k.dy, k.dx);
    c.globalAlpha = 0.2;
    c.fillStyle = "#ff3b1a";
    c.beginPath();
    c.moveTo(k.x, k.y);
    c.arc(k.x, k.y, k.r, a - k.len, a + k.len);
    c.closePath();
    c.fill();
    c.globalAlpha = 0.4;
    c.fillStyle = "#ff8a2a";
    c.beginPath();
    c.moveTo(k.x, k.y);
    c.arc(k.x, k.y, k.r * prog, a - k.len, a + k.len);
    c.closePath();
    c.fill();
    c.globalAlpha = 0.95;
    c.strokeStyle = edge;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(k.x, k.y);
    c.arc(k.x, k.y, k.r, a - k.len, a + k.len);
    c.closePath();
    c.stroke();
  } else if (k.kind === "stack") {
    // KUL BO'RONI: oltin-oq yig'ilish doirasi, ichiga o'qlar — "hamma shu yerga"
    const pulse = 0.5 + 0.5 * Math.sin(time * 10);
    c.globalAlpha = 0.18 + 0.12 * pulse;
    c.fillStyle = "#ffe08a";
    c.beginPath();
    c.arc(k.x, k.y, k.r, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.9;
    c.strokeStyle = hot ? "#ffffff" : "#ffb02e";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(k.x, k.y, k.r - 1, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "#ffe08a";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(k.x, k.y, k.r * (1 - prog), 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + time;
      const r = k.r + 10 - ((time * 20) % 10);
      const ax = k.x + Math.cos(a) * r,
        ay = k.y + Math.sin(a) * r;
      px(c, "#ffe08a", ax - 1, ay - 1, 3, 3);
    }
  } else if (k.kind === "meteor") {
    // meteor: yerda qizil doira, osmondan tushayotgan olov shari (yaqinlashgani sari pastlaydi)
    c.globalAlpha = 0.25;
    c.fillStyle = "#ff3b3b";
    c.beginPath();
    c.arc(k.x, k.y, k.r, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.45;
    c.fillStyle = "#e01a1a";
    c.beginPath();
    c.arc(k.x, k.y, k.r * prog, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.95;
    c.strokeStyle = edge;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(k.x, k.y, k.r - 0.5, 0, Math.PI * 2);
    c.stroke();
    const fall = (1 - prog) * 140;
    c.globalAlpha = 1;
    px(c, "#ff5a1a", k.x - 4 + fall * 0.3, k.y - 4 - fall, 8, 8);
    px(c, "#ffd36a", k.x - 2 + fall * 0.3, k.y - 2 - fall, 4, 4);
    px(c, "#ff8a2a", k.x + 4 + fall * 0.3, k.y - 8 - fall, 3, 3);
  } else if (k.kind === "crack") {
    // yer yorilmoqda: markazdan o'sib boruvchi yoriqlar, ichida lava; chetida xavf doirasi
    c.globalAlpha = 0.18 + 0.2 * prog;
    c.fillStyle = "#ff3b3b";
    c.beginPath();
    c.arc(k.x, k.y, k.r, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + (k.owner % 7) * 0.4;
      const len = k.r * (0.25 + 0.75 * prog);
      let x0 = k.x,
        y0 = k.y;
      for (let s = 1; s <= 3; s++) {
        const bend = (s % 2 ? 0.35 : -0.35) * (i % 2 ? 1 : -1);
        const x1 = k.x + (Math.cos(a + bend * 0.3) * (len * s)) / 3,
          y1 = k.y + (Math.sin(a + bend * 0.3) * (len * s)) / 3;
        c.strokeStyle = "#2a0a04";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
        c.strokeStyle = hot ? "#ffd36a" : "#ff5a1a";
        c.lineWidth = 1;
        c.stroke();
        x0 = x1;
        y0 = y1;
      }
    }
    c.globalAlpha = 0.9;
    c.strokeStyle = edge;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(k.x, k.y, k.r - 0.5, 0, Math.PI * 2);
    c.stroke();
  } else if (k.kind === "circle") {
    c.globalAlpha = 0.2;
    c.fillStyle = "#ff3b3b";
    c.beginPath();
    c.arc(k.x, k.y, k.r, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.38;
    c.fillStyle = "#e01a1a";
    c.beginPath();
    c.arc(k.x, k.y, k.r * prog, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.9;
    c.strokeStyle = edge;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(k.x, k.y, k.r - 0.5, 0, Math.PI * 2);
    c.stroke();
  } else {
    c.translate(k.x, k.y);
    c.rotate(Math.atan2(k.dy, k.dx));
    const w = k.r * 2;
    c.globalAlpha = 0.2;
    c.fillStyle = "#ff3b3b";
    c.fillRect(0, -k.r, k.len, w);
    c.globalAlpha = 0.3;
    c.fillStyle = "#e01a1a";
    c.fillRect(0, -k.r, k.len * prog, w);
    c.globalAlpha = 0.85;
    c.fillStyle = edge;
    c.fillRect(0, -k.r, k.len, 1);
    c.fillRect(0, k.r - 1, k.len, 1);
    // yo'nalish o'qlari (">"), oldinga oqadi
    const a = Math.min(k.r - 3, 6);
    c.strokeStyle = "#ffd0c8";
    c.lineWidth = 2;
    for (let d = (time * 50) % 18; d < k.len - a; d += 18) {
      c.globalAlpha = 0.35 + 0.5 * (d / k.len);
      c.beginPath();
      c.moveTo(d, -a);
      c.lineTo(d + a, 0);
      c.lineTo(d, a);
      c.stroke();
    }
  }
  c.restore();
}

/** Olamga kirish matni (telefon): tugma nomlari bilan — qahramon tugmalari ham. */
export function touchIntro(hero: Hero) {
  const l = touchLabels(hero);
  return tr("rr.touchIntro", { a: l.attack.text, d: l.dash.text });
}

/** Olamga kirish matni (kompyuter): qayta belgilangan tugmalar bilan. */
export function keysIntro(k: KeyBinds) {
  const a = (x: Parameters<typeof actionKey>[1]) => actionKey(k, x);
  return tr("rr.keysIntro", {
    M: moveLabel(k),
    A: a("attack"),
    D: a("dash"),
    I: a("interact"),
    J: a("journal"),
    P: a("map"),
  });
}

// ---------------- Gildiya (v3.3) ----------------

/** Zal markazi (plitka 15 — gilam o'rtasi) va shimoliy devor (bayroqlar shu yerda osiladi) */
const HALL_CX = 15 * TILE + TILE / 2;
const HALL_WALL_Y = 50;

/** Bayroqlar soni va kattaligi darajaga qarab: 2 → 4 → 6, 7-darajadan — ikki baravar katta */
export function hallBanners(level: number) {
  const n = level >= 7 ? 6 : level >= 4 ? 4 : 2;
  const scale = level >= 7 ? 2 : 1;
  const offs = [44, 92, 140].slice(0, n / 2);
  return { scale, xs: offs.flatMap((o) => [HALL_CX - o, HALL_CX + o]), gold: level >= 10 };
}

/** Trofeylar tartibi va devordagi joyi (bayroqlar orasida) */
export const TROPHY_ORDER = ["devil", "queen", "king", "warden", "ashking"] as const;
const TROPHY_X = [HALL_CX - 68, HALL_CX + 68, HALL_CX - 116, HALL_CX + 116, HALL_CX];

export const TROPHY_NAME: Record<string, string> = {
  get devil() {
    return tr("boss.devil.name");
  },
  get queen() {
    return tr("boss.queen.name");
  },
  get king() {
    return tr("boss.king.name");
  },
  get warden() {
    return tr("mob.warden");
  },
  get ashking() {
    return tr("mob.ashking");
  },
};

/** Yengilgan boss boshi — yog'och taxtachada (16x16) */
function trophy(c: CanvasRenderingContext2D, id: string, x: number, y: number) {
  // taxtacha (qalqon shaklida)
  px(c, "#1a0f08", x - 8, y - 8, 16, 15);
  px(c, "#6a4222", x - 7, y - 7, 14, 13);
  px(c, "#8a5a34", x - 7, y - 7, 14, 1);
  px(c, "#1a0f08", x - 5, y + 7, 10, 1);
  px(c, "#6a4222", x - 4, y + 6, 8, 1);
  switch (id) {
    case "devil":
      px(c, "#2a0a0e", x - 4, y - 4, 8, 8);
      px(c, "#c1121f", x - 3, y - 3, 6, 6);
      px(c, "#f4efe6", x - 5, y - 7, 1, 3);
      px(c, "#f4efe6", x + 4, y - 7, 1, 3);
      px(c, "#ffe14d", x - 2, y - 1, 1, 1);
      px(c, "#ffe14d", x + 1, y - 1, 1, 1);
      px(c, "#2a0a0e", x - 1, y + 2, 2, 1);
      return;
    case "queen":
      px(c, "#0e2a40", x - 4, y - 3, 8, 8);
      px(c, "#c4f3ff", x - 3, y - 2, 6, 6);
      px(c, "#45b8e0", x - 4, y - 6, 1, 3);
      px(c, "#45b8e0", x - 1, y - 7, 2, 4);
      px(c, "#45b8e0", x + 3, y - 6, 1, 3);
      px(c, "#0e2a40", x - 2, y, 1, 1);
      px(c, "#0e2a40", x + 1, y, 1, 1);
      return;
    case "king":
      px(c, "#10260e", x - 4, y - 3, 8, 8);
      px(c, "#6a4a2a", x - 3, y - 2, 6, 6);
      px(c, "#4a8a3a", x - 6, y - 6, 3, 1);
      px(c, "#4a8a3a", x - 5, y - 5, 1, 2);
      px(c, "#4a8a3a", x + 3, y - 6, 3, 1);
      px(c, "#4a8a3a", x + 4, y - 5, 1, 2);
      px(c, "#a6f08e", x - 2, y, 1, 1);
      px(c, "#a6f08e", x + 1, y, 1, 1);
      return;
    case "warden":
      px(c, "#1e1c24", x - 4, y - 5, 8, 10);
      px(c, "#8a8692", x - 3, y - 4, 6, 8);
      px(c, "#5a5662", x - 3, y - 4, 6, 2);
      px(c, "#1e1c24", x - 3, y - 1, 6, 1);
      px(c, "#5fe0c8", x - 2, y - 1, 1, 1);
      px(c, "#5fe0c8", x + 1, y - 1, 1, 1);
      return;
    case "ashking":
      px(c, "#0b0807", x - 4, y - 3, 8, 8);
      px(c, "#2e2a2c", x - 3, y - 2, 6, 6);
      px(c, "#ff5a1a", x - 4, y - 6, 1, 3);
      px(c, "#ffb02e", x - 2, y - 7, 1, 4);
      px(c, "#ff5a1a", x, y - 6, 1, 3);
      px(c, "#ffb02e", x + 2, y - 7, 1, 4);
      px(c, "#ff5a1a", x + 3, y - 6, 1, 3);
      px(c, "#ffd36a", x - 2, y, 1, 1);
      px(c, "#ffd36a", x + 1, y, 1, 1);
      return;
  }
}

/** Gildiya zali shimoliy devori: gildiya nomi lavhasi, bayroqlar (gerb rangida) va trofeylar */
export function drawHallDecor(c: CanvasRenderingContext2D, h: HallView, time: number) {
  const { scale, xs, gold } = hallBanners(h.level);
  const { bg, fg } = emblemColors(h.emblem);
  for (const [i, bx] of xs.entries()) {
    const w = 16 * scale,
      hh = 18 * scale;
    const top = HALL_WALL_Y;
    // xoda
    px(c, "#1a0f08", bx - w / 2 - 3, top - 2, w + 6, 3);
    px(c, gold ? "#e8b830" : "#8a5a34", bx - w / 2 - 2, top - 1, w + 4, 1);
    // gerbli bayroq — shamolsiz, lekin uchi biroz tebranadi
    drawEmblem(c, h.emblem.replace(/^\d+/, "1"), bx - w / 2, top + 1, scale);
    const sway = Math.round(Math.sin(time * 1.6 + i) * scale);
    px(c, shade(bg, -0.35), bx - w / 2 + 2 + sway, top + hh + 1, w - 4, 1);
    if (gold)
      for (let k = 0; k < w; k += 3) px(c, "#e8b830", bx - w / 2 + k, top + hh + 2, 1, 2 + (k % 2));
    else px(c, fg, bx - 1, top + hh + 2, 2, 2 * scale);
  }
  // trofeylar: yengilgan bosslar boshlari
  TROPHY_ORDER.forEach((id, i) => {
    if (h.trophies.includes(id)) trophy(c, id, TROPHY_X[i]!, HALL_WALL_Y + 28);
  });
  // gildiya nomi lavhasi (markazda, gilam tepasida)
  const label = `[${h.tag}] ${h.name}`;
  c.font = `5px ${FONT}`;
  const lw = Math.ceil(c.measureText(label).width) + 10;
  const ly = HALL_WALL_Y + 4;
  px(c, "#1a0f08", HALL_CX - lw / 2 - 1, ly - 1, lw + 2, 12);
  px(c, gold ? "#8a6a1a" : "#5a3a1e", HALL_CX - lw / 2, ly, lw, 10);
  px(c, gold ? "#e8b830" : "#8a5a34", HALL_CX - lw / 2, ly, lw, 1);
  text(c, label, HALL_CX, ly + 8, 5, gold ? "#fff2b0" : "#ffd97a", "center");
  text(c, tr("rr.level", { n: h.level }), HALL_CX, ly + 18, 4, "#c8c0d8", "center");
  if (gold) {
    // 10-daraja: lavha ustida oltin toj
    px(c, "#e8b830", HALL_CX - 5, ly - 6, 10, 3);
    px(c, "#e8b830", HALL_CX - 5, ly - 9, 1, 3);
    px(c, "#e8b830", HALL_CX, ly - 10, 1, 4);
    px(c, "#e8b830", HALL_CX + 4, ly - 9, 1, 3);
  }
}

/** Gildiya obyektlari: vodiydagi darvoza va bayroq, zaldagi sandiq, kitob, taxta, eshik */
function drawGuildObject(
  c: CanvasRenderingContext2D,
  v: RealmView,
  what: "gate" | "flag" | "treasury" | "quests" | "members" | "exit",
  x: number,
  y: number,
) {
  switch (what) {
    case "gate": {
      // tosh ark, ichida iliq oltin nur; tepasida o'z gildiyasining gerbi
      px(c, "#0d0c11", x - 12, y - 22, 24, 30);
      px(c, "#6a6070", x - 11, y - 21, 22, 28);
      px(c, "#8a8292", x - 11, y - 21, 22, 2);
      px(c, "#3b3443", x - 7, y - 15, 14, 22);
      const f = Math.floor(v.time * 3) % 3;
      px(c, "#3a2a10", x - 6, y - 14, 12, 21);
      px(c, "#c9a25a", x - 5, y - 12 + f, 10, 17 - f);
      px(c, "#ffe08a", x - 2, y - 8 + f, 4, 9);
      if (!v.fx.isReduced()) renderPortal(c, x, y - 4, v.time, "#fff2c0", "#c9a25a");
      if (v.myGuild) drawEmblem(c, v.myGuild.emblem, x - 8, y - 42, 1);
      else {
        px(c, "#1a1820", x - 6, y - 38, 12, 13);
        px(c, "#8a8692", x - 5, y - 37, 10, 11);
      }
      text(c, tr("rc.hall"), x, y - 46, 4, "#ffd97a", "center");
      return;
    }
    case "flag": {
      // hafta g'olibi bayrog'i: baland xoda, g'olib gildiya gerbi ikki baravar katta bayroqda
      const champ = v.champ;
      px(c, "#1a0f08", x - 1, y - 66, 3, 74);
      px(c, "#8a8692", x, y - 66, 1, 74);
      px(c, "#ffcc33", x - 2, y - 70, 5, 4);
      px(c, "#1a0f08", x - 6, y + 6, 13, 3);
      px(c, "#5a5662", x - 5, y + 6, 11, 1);
      if (champ) {
        // shamolda hilpiraydi: bayroq to'lqinlanadi (xoda yonida tinch, uchida kuchliroq)
        const emblem = champ.emblem.replace(/^\d+/, "1");
        if (v.fx.isReduced()) drawEmblem(c, emblem, x + 2, y - 64, 2);
        else
          drawWaving(c, x + 2, y - 64, MINI_W * 2 + 14, 30, v.time, () =>
            drawEmblem(c, emblem, x + 2, y - 64, 2),
          );
        text(c, `[${champ.tag}]`, x + 18, y - 72, 5, "#ffd97a", "center");
        text(c, tr("rs.weekWinner"), x + 18, y - 22, 4, "#c8c0d8", "center");
      } else {
        const blank = () => {
          px(c, "#1a1820", x + 2, y - 64, 26, 20);
          px(c, "#5c4a6e", x + 3, y - 63, 24, 18);
          text(c, "?", x + 15, y - 50, 6, "#8a7a9a", "center");
        };
        if (v.fx.isReduced()) blank();
        else drawWaving(c, x + 2, y - 64, 26, 20, v.time, blank);
      }
      return;
    }
    case "treasury": {
      // katta sandiq: oltin hoshiya, ustida tangalar
      px(c, "#1a0f08", x - 10, y - 9, 20, 16);
      px(c, "#7a4a24", x - 9, y - 8, 18, 14);
      px(c, "#5a3a1e", x - 9, y - 3, 18, 1);
      px(c, "#e8b830", x - 9, y - 8, 18, 1);
      px(c, "#e8b830", x - 9, y - 8, 1, 14);
      px(c, "#e8b830", x + 8, y - 8, 1, 14);
      px(c, "#ffcc33", x - 2, y - 4, 4, 4);
      px(c, "#1a0f08", x - 1, y - 3, 2, 2);
      const glint = Math.floor(v.time * 2) % 4 === 0;
      px(c, "#ffcc33", x - 6, y - 11, 4, 2);
      px(c, "#ffcc33", x + 2, y - 12, 4, 3);
      px(c, glint ? "#ffffff" : "#ffe08a", x + 3, y - 12, 1, 1);
      return;
    }
    case "members": {
      // minbar ustida ochiq kitob (a'zolar ro'yxati)
      px(c, "#1a0f08", x - 2, y - 2, 5, 10);
      px(c, "#6a4222", x - 1, y - 2, 3, 10);
      px(c, "#1a0f08", x - 8, y - 9, 16, 8);
      px(c, "#f4efe6", x - 7, y - 8, 7, 6);
      px(c, "#e0d6c0", x, y - 8, 7, 6);
      px(c, "#8a1e2a", x - 1, y - 8, 2, 7);
      for (let k = 0; k < 3; k++) {
        px(c, "#5a4026", x - 6, y - 7 + k * 2, 5, 1);
        px(c, "#5a4026", x + 1, y - 7 + k * 2, 5, 1);
      }
      return;
    }
    case "quests": {
      // e'lonlar taxtasi: oyoqlarda, uchta qog'oz (bajarilgani — yashil belgi)
      px(c, "#1a0f08", x - 9, y - 2, 2, 10);
      px(c, "#1a0f08", x + 7, y - 2, 2, 10);
      px(c, "#1a0f08", x - 11, y - 16, 22, 15);
      px(c, "#8a5a34", x - 10, y - 15, 20, 13);
      for (let k = 0; k < 3; k++) {
        const qx = x - 9 + k * 7;
        px(c, "#f4efe6", qx, y - 13, 5, 8);
        px(c, "#5a4026", qx + 1, y - 11, 3, 1);
        px(c, "#5a4026", qx + 1, y - 9, 3, 1);
        px(c, "#c1121f", qx + 2, y - 14, 1, 1);
      }
      return;
    }
    case "exit": {
      // devordagi ikki tabaqali eshik
      px(c, "#0d0c11", x - 12, y - 18, 24, 26);
      px(c, "#5a3a1e", x - 11, y - 17, 22, 25);
      px(c, "#3a2412", x, y - 17, 1, 25);
      px(c, "#7a4a24", x - 11, y - 17, 22, 2);
      px(c, "#c9a25a", x - 3, y - 4, 2, 2);
      px(c, "#c9a25a", x + 2, y - 4, 2, 2);
      text(c, tr("rr.toValley"), x, y - 21, 4, "#c8c0d8", "center");
      return;
    }
  }
}

/** Mashq qo'g'irchog'i (pastda — o'z zararingiz) */
function drawDummy(c: CanvasRenderingContext2D, v: RealmView, m: RealmMob, x: number, y: number) {
  const ground = y + m.size / 2;
  shadow(c, x, ground, 14);
  const wob = m.flash > 0 ? Math.round(Math.sin(v.time * 45) * 2) : 0;
  px(c, "#1a0f08", x - 7, ground - 3, 14, 3);
  px(c, "#5a3a1e", x - 6, ground - 2, 12, 1);
  px(c, "#3a2412", x - 1, ground - 16, 3, 14);
  const bx = x + wob;
  px(c, "#1a0f08", bx - 12, ground - 24, 24, 4);
  px(c, "#8a5a34", bx - 11, ground - 23, 22, 2);
  px(c, "#1a0f08", bx - 6, ground - 29, 12, 16);
  px(c, "#c8a86a", bx - 5, ground - 28, 10, 14);
  px(c, "#a8884a", bx - 5, ground - 16, 10, 2);
  px(c, "#e0c88a", bx - 7, ground - 26, 1, 2);
  px(c, "#e0c88a", bx + 6, ground - 25, 1, 2);
  px(c, "#c1121f", bx - 3, ground - 25, 6, 6);
  px(c, "#f4efe6", bx - 2, ground - 24, 4, 4);
  px(c, "#c1121f", bx - 1, ground - 23, 2, 2);
  px(c, "#1a0f08", bx - 4, ground - 37, 8, 9);
  px(c, "#d8bc80", bx - 3, ground - 36, 6, 7);
  px(c, "#3a2412", bx - 2, ground - 34, 1, 1);
  px(c, "#3a2412", bx + 1, ground - 34, 1, 1);
  px(c, "#3a2412", bx - 1, ground - 31, 2, 1);
  if (m.flash > 0 && Math.floor(m.flash * 25) % 2 === 0) {
    c.globalAlpha = 0.5;
    px(c, "#ffffff", bx - 5, ground - 36, 10, 22);
    c.globalAlpha = 1;
  }
  // o'z zararingiz: jami va soniyasiga (so'nggi zarbadan 4 s o'tsa — nollanadi)
  const d = v.dps;
  if (d && v.time - d.last < DUMMY_RESET) {
    const secs = Math.max(1, d.last - d.start + 0.5);
    text(c, tr("rr.dmg", { n: d.total }), x, ground - 48, 4, "#ffe14d", "center");
    text(
      c,
      `${(d.total / secs).toFixed(1)}/s · ${d.hits} zarba`,
      x,
      ground - 42,
      4,
      "#c8c0d8",
      "center",
    );
  } else text(c, tr("rr.training"), x, ground - 42, 4, "#c8c0d8", "center");
}

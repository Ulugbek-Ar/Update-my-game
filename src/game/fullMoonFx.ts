/** TO‘LIN OY super sahnasi — faqat chizish; zarar/davolash super.ts va Game/RealmSim da. */
import { px } from "./animation";
import { withAlpha } from "./hero";
import { MOON_SUPER_FRAME } from "./moonSprites";
import type { SuperCast, SuperStage } from "./super";
import type { SceneCtx, SceneTarget, SuperScene } from "./superScene";

interface Ray { x0: number; y0: number; x1: number; y1: number; life: number; big: boolean }
interface Flash { x: number; y: number; life: number; big: boolean }

export class FullMoonScene implements SuperScene {
  private dim = 0;
  private castOn = false;
  private t = 0;
  private cx = 0;
  private cy = 0;
  private open = 0;
  private want = 0;
  private rays: Ray[] = [];
  private flashes: Flash[] = [];
  private ring = 0;

  get alive() {
    return this.castOn || this.dim > 0.02 || this.open > 0.02 || this.rays.length > 0 || this.flashes.length > 0 || this.ring > 0;
  }

  pose(cast: SuperCast) {
    const F = MOON_SUPER_FRAME;
    if (cast.stage === "card") return F.pray;
    if (cast.stage === "prep") {
      const k = cast.t / Math.max(0.01, cast.def.stages.prep);
      return k < 0.3 ? F.pray : k < 0.65 ? F.rise : F.float;
    }
    if (cast.stage === "strike") return F.float;
    if (cast.t < 0.35) return F.float;
    if (cast.t < 0.65) return F.rise;
    return cast.t < 0.85 ? F.pray : null;
  }

  stage(s: SuperStage, _cast: SuperCast, ctx: SceneCtx) {
    if (s === "prep") {
      this.cx = ctx.x;
      this.cy = ctx.y + 10;
      this.want = 1;
    }
    if (s === "strike") ctx.shake(0.08);
    if (s === "after") {
      this.want = 0;
      this.ring = 0.8;
      if (!ctx.reduced) ctx.fx.burst(ctx.x, ctx.y, ctx.theme.glow, 10, 45, 2);
    }
  }

  mark(t: SceneTarget, boss: boolean) {
    const live = t.live ?? t;
    const a = Math.atan2(live.y - this.cy, live.x - this.cx);
    this.rays.push({
      x0: this.cx + Math.cos(a) * 10,
      y0: this.cy - 28 + Math.sin(a) * 4,
      x1: live.x,
      y1: live.y - 2,
      life: 0.55,
      big: boss,
    });
  }

  hit(t: SceneTarget, boss: boolean, _killed: boolean, _cast: SuperCast, ctx: SceneCtx) {
    const live = t.live ?? t;
    this.flashes.push({ x: live.x, y: live.y, life: boss ? 0.6 : 0.4, big: boss });
    ctx.fx.burst(live.x, live.y, ctx.theme.glow, ctx.reduced ? 2 : boss ? 12 : 5, 75, 1);
    ctx.shake(boss ? 0.22 : 0.05);
    return false;
  }

  update(dt: number, cast: SuperCast | null, _ctx: SceneCtx) {
    this.t += dt;
    this.castOn = !!cast;
    const dark = cast && cast.stage !== "card" ? 1 : 0;
    this.dim += (dark - this.dim) * Math.min(1, dt * 5);
    if (!cast) this.want = 0;
    this.open += (this.want - this.open) * Math.min(1, dt * (this.want ? 3.5 : 4.5));
    for (const r of this.rays) r.life -= dt;
    for (const f of this.flashes) f.life -= dt;
    this.rays = this.rays.filter((r) => r.life > 0);
    this.flashes = this.flashes.filter((f) => f.life > 0);
    this.ring = Math.max(0, this.ring - dt);
  }

  private moon(c: CanvasRenderingContext2D, ctx: SceneCtx) {
    if (this.open < 0.02) return;
    const T = ctx.theme;
    const r = 25 * this.open;
    const y = this.cy - 28;
    c.fillStyle = withAlpha(T.accent, 0.18 * this.open);
    c.beginPath();
    c.arc(this.cx, y, r + 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = withAlpha(T.glow, 0.96 * this.open);
    c.beginPath();
    c.arc(this.cx, y, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = withAlpha(T.accent, 0.2 * this.open);
    c.beginPath();
    c.arc(this.cx - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
    c.arc(this.cx + r * 0.28, y + r * 0.22, r * 0.12, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + this.t * 0.15;
      px(c, withAlpha(T.glint, this.open), this.cx + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), 1, 1);
    }
  }

  renderGround(c: CanvasRenderingContext2D, cast: SuperCast | null, ctx: SceneCtx) {
    if (!cast) this.moon(c, ctx);
  }

  renderAir(c: CanvasRenderingContext2D, cast: SuperCast | null, ctx: SceneCtx) {
    const T = ctx.theme, V = ctx.view;
    if (this.dim > 0.01) px(c, `rgba(3,7,24,${0.72 * this.dim})`, V.x, V.y, V.w, V.h);
    if (cast) {
      this.moon(c, ctx);
      if (ctx.drawOwner) ctx.drawOwner(c);
    }
    for (const r of this.rays) {
      const k = Math.max(0, Math.min(1, r.life / 0.55));
      c.save();
      c.lineCap = "round";
      c.strokeStyle = withAlpha(T.accent, 0.85 * k);
      c.lineWidth = r.big ? 7 : 4;
      c.beginPath(); c.moveTo(r.x0, r.y0); c.lineTo(r.x1, r.y1); c.stroke();
      c.strokeStyle = withAlpha(T.glow, k);
      c.lineWidth = r.big ? 3 : 2;
      c.beginPath(); c.moveTo(r.x0, r.y0); c.lineTo(r.x1, r.y1); c.stroke();
      c.restore();
    }
    for (const f of this.flashes) {
      const max = f.big ? 0.6 : 0.4;
      const k = f.life / max;
      const r = (f.big ? 12 : 7) * (1.2 - k * 0.5);
      c.strokeStyle = withAlpha(T.glow, k);
      c.beginPath(); c.arc(f.x, f.y, r, -1.2, 1.2); c.stroke();
      px(c, withAlpha(T.glint, k), f.x - 1, f.y - 1, 2, 2);
    }
    if (this.ring > 0) {
      const k = this.ring / 0.8;
      c.strokeStyle = withAlpha(T.glow, 0.8 * k);
      c.beginPath();
      c.ellipse(ctx.x, ctx.y + 10, (1 - k) * 70 + 8, ((1 - k) * 70 + 8) * 0.45, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
}

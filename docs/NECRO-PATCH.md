# player.ts patch

Import qatoriga qo'sh:
```ts
import { necroFrame } from "./necroPlayer";
import { drawNecro } from "./necroSprites";
```

Render funksiyasida moonFrame dan keyin:
```ts
if (this.hero === "necro") {
  const [st, fr] = necroFrame(
    this.dead,
    this.anim.state,
    this.anim.frame,
    this.dashing,
    this.spinTimer,
    this.charge,
    this.chargeTime,
    this.casting,
    this.superFrame,
  );
  drawNecro(ctx, this.x, this.y, fr, this.fx);
  return;
}
```

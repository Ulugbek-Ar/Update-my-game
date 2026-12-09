# Nekromant integratsiyasi

## player.ts ga qo'shish kerak:

```ts
import { necroFrame } from "./necroPlayer";
import { drawNecro } from "./necroSprites";
import { NECRO_MAX_HP, NECRO_SPEED } from "./necro";
```

Va render qismida:
```ts
if (this.hero === "necro") {
  const [st, fr] = necroFrame(...);
  drawNecro(ctx, this.x, this.y, fr, this.fx);
  return;
}
```

## game.ts da:
- Hero tanlashda "necro" ni qo'shish
- Hujum va super chaqiruvi

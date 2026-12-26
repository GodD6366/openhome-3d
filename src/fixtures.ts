import { GREY, INK, IVORY, SIGNS, SILVER, STEEL, WHITE, defineModels } from './kit.js';

import type { ModelKit } from './kit.js';

/** 精简时收掉风口背后的吊顶厚度，格栅位置、气流起点和点击位置保持一致。 */
function outlet({ b, w, variant, height: heightMm, depth: depthMm }: ModelKit, compact = false) {
  const height = (heightMm ?? 157) / 1000;
  const depth = (depthMm ?? 210) / 1000;
  const grille = Math.min(height * .8, .154);
  const slots = compact ? 4 : 8;
  const front = depth / 2;
  const body = compact ? Math.min(.17, depth) : depth;
  b(0, 0, front - body / 2, w, height, body, IVORY, .006);
  if (variant === 'linear') {
    // 侧送风嵌在吊顶内，通长横向叶片，底面是完整的白色封板。
    const span = w * .86;
    b(0, (height - grille) / 2 - .009, front, span + .018, grille + .018, .012, WHITE);
    b(0, (height - grille) / 2, front + .006, span, grille, .006, 0x17171a);
    for (let i = 1; i < 8; i++) {
      b(0, (height - grille) / 2 + grille * i / 8 - .003, front + .012,
        span, .006, .009, 0xd4d0c7, 0, -.18);
    }
    return;
  }
  if (compact) b(0, height, front - body * .5, w * .92, .003, body * .3, STEEL, .001);
  b(0, (height - grille) / 2, front, w * .92, grille, .01, INK, .003);
  for (let i = 0; i < slots; i++) {
    b(0, (height - grille) / 2 + grille * (i + .55) / slots, front + .006,
      w * .92, grille * .27 / slots, .015, STEEL, 0, -.24);
  }
  if (compact) return;
  for (const s of SIGNS) {
    b(w * .471 * s, (height - grille) / 2 - .006, front, w * .021, grille + .012, .018, WHITE);
    for (let i = 0; i < 3; i++) b(w * (.29 + i * .071) * s, (height - grille) / 2,
      front + .014, .004, grille, .006, GREY);
  }
  if (depth > .4) {
    b(0, -.002, -.047, w * .76, .004, .226, GREY);
    for (let i = -6; i <= 6; i++) b(0, -.005, -.047 + i * .017, w * .76, .004, .011, WHITE);
  }
}

export const fixtures = defineModels({
  networkOutlet: {
    defaults: { width: 86, height: 86, depth: 12 },
    build({ b, w, h, d }) {
      const count = Math.max(1, Math.round(w / .086));
      const pitch = w / count;
      for (let i = 0; i < count; i++) {
        const x = (i + .5) * pitch - w / 2;
        b(x, 0, 0, pitch - .001, h, d, WHITE, .003);
        b(x, h / 2 - .019, d / 2, .039, .038, .004, IVORY, .002);
        b(x, h / 2 - .008, d / 2 + .002, .017, .014, .002, INK);
        b(x, h / 2 + .006, d / 2 + .002, .007, .004, .002, INK);
        b(x, h / 2 - .016, d / 2 + .002, .021, .004, .002, 0x147bcc);
      }
    },
  },
  ethernetPlug: {
    // 局部 +Y 指向端口。护套、应力释放槽、卡扣和八个触点共用一个网格。
    build({ b, c, variant }) {
      if (variant === 'gland') {
        c(0, 0, 0, .0043, .009, 0x204573);
        c(0, .005, 0, .006, .006, 0x386d99);
        c(0, .009, 0, .0064, .003, SILVER);
        return;
      }
      c(0, 0, 0, .0037, .014, 0x0758a9);
      for (let i = 0; i < 5; i++) c(0, .001 + .0024 * i, 0, .004 + .00028 * i, .0015, 0x389ee4);
      b(0, .012, 0, .014, .012, .012, 0x147bcc, .002);
      b(0, .022, 0, .012, .019, .008, 0xb5d3df, .0008);
      b(0, .023, 0, .0124, .003, .0084, SILVER, .0004);
      b(0, .023, -.0056, .0057, .014, .0013, 0xe9f6fa, .0004, .24);
      b(0, .032, .004, .009, .008, .0005, 0x38475e);
      for (let i = 0; i < 8; i++) b((i - 3.5) * .00105, .033, .0043, .0007, .007, .0007, 0xffc65e);
    },
  },
  wiringPanel: {
    defaults: { width: 460, height: 420, depth: 12 },
    fade: true,
    build({ b, w, h, d }) {
      // 嵌墙箱体只画外露的面框、门缝与盖板。
      b(0, 0, 0, w, h, d, WHITE, .005);
      b(0, .012, d / 2, w - .024, h - .024, .003, STEEL, .001);
      b(0, .015, d / 2 + .002, w - .03, h - .03, .006, 0xf5f6f4, .003);
      b(w / 2 - .041, h * .45, d / 2 + .006, .011, h * .1, .004, SILVER, .002);
    },
  },
  vent: {
    fade: true,
    build: outlet,
    compact: kit => outlet(kit, true),
  },
  ceiling: {
    overhead: true, light: 'main',
    build({ b, c, w, variant }) {
      if (variant === 'round') {
        c(0, 0, 0, w / 2, .045, WHITE);
        c(0, .042, 0, w / 2 - .017, .013, 0xf1f4ff);
        return;
      }
      b(0, 0, 0, .639, .045, .639, SILVER, .022);
      b(0, .042, 0, .602, .014, .602, WHITE, .007);
    },
  },
  strip: {
    overhead: true, light: 'strip',
    build({ b, w }) {
      b(0, 0, 0, w, .022, .057, IVORY, .01);
    },
  },
  downlight: {
    overhead: true, light: 'single',
    build({ c }) {
      c(0, 0, 0, .081, .046, GREY);
      c(0, .046, 0, .062, .006, WHITE);
    },
  },
  spot: {
    overhead: true, light: 'pair',
    build({ c, w, d, variant }) {
      if (variant === 'recessed') {
        const spot = (x: number, z: number) => {
          c(x, .003, z, .047, .012, 0x111113);
          c(x, 0, z, .028, .005, WHITE);
        };
        for (const i of SIGNS) {
          spot(i * w / 2, 0);
          for (const j of SIGNS) spot(i * .84, j * d / 2);
        }
        return;
      }
      for (const i of SIGNS) {
        c(i * w / 2, 0, 0, .071, .053, GREY);
        c(i * w / 2, .051, 0, .058, .006, IVORY);
      }
    },
  },
});

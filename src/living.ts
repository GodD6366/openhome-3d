import * as THREE from 'three';

import { controls, disc, face, speaker } from './detail.ts';
import { BLACK, GLASS, GREY, INK, IVORY, OAK, PIPING, SAND, SIGNS, SILVER, STEEL, STONE, WALNUT, WHITE, defineModels, plainCounter } from './kit.ts';
import { sofaTable } from './sofa-table.ts';
import { speakerPro2 } from './speaker-pro2.ts';

import type { ModelDefinition, ModelKit } from './kit.ts';

function panel({ b, variant }: ModelKit) {
  b(0, 0, 0, .17, .09, .032, INK, .008);
  for (const side of SIGNS) {
    b(side * .04, .008, .017, .073, .074, .01, GREY, .004);
    if (variant === 'four') for (const y of [.012,.049]) {
      b(side * .04, y, .024, .029, .029, .007, IVORY, .004);
      b(side * .04, y + .004, .028, .021, .021, .004, STEEL, .003);
    }
  }
}

function enclosure({ b, w, d, model }: ModelKit) {
  const fence = (x: number, z: number, length: number, side: boolean) => {
    const count = Math.max(1, Math.round(length / .107));
    for (const y of [.024, .581]) b(x, y, z, side ? .039 : length, .073, side ? length : .039, IVORY, .014);
    for (let i = 0; i <= count; i++) {
      const t = length * (i / count - .5);
      b(x + (side ? 0 : t), .063, z + (side ? t : 0), .044, .55, .044, WHITE, .014);
    }
  };
  if (model === 'gate') fence(0, 0, w, false);
  else {
    b(0, 0, 0, w, .054, d, 0xebd9c9, .018);
    for (const i of SIGNS) {
      fence(0, i * d / 2, w, false);
      fence(i * w / 2, 0, d, true);
    }
  }
}

const curtainFolds = new WeakMap<THREE.BufferGeometry, { width: number; original: Float32Array; open: number }>();

/** HA 开度为 0 时两扇闭合，100 时向两侧收拢，留下约 17% 的褶皱宽度。 */
function setCurtain(geometry: THREE.BufferGeometry, width: number, position: number) {
  const vertices = geometry.getAttribute('position');
  const fold = curtainFolds.get(geometry) ?? { width, original: new Float32Array(vertices.array), open: -1 };
  const open = THREE.MathUtils.clamp(position, 0, 100);
  if (fold.open === open) return;
  for (let i = 0; i < vertices.count; i++) {
    const x = fold.original[i * 3];
    const side = i < vertices.count / 2 ? -1 : 1;
    vertices.setX(i, THREE.MathUtils.lerp(x, side * width / 2000, .0083 * open));
  }
  vertices.needsUpdate = true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  fold.open = open;
  curtainFolds.set(geometry, fold);
}

const drape: ModelDefinition = {
  defaults: { width: 2400 },
  fade: true,
  build({ add, w, model, height }) {
    const sheer = model === 'sheer';
    const h = (height ?? 2252) / 1000;
    const folds = Math.max(1, Math.round(w / (sheer ? .168 : .205)));
    // 一扇帘共用一张连续曲面。竖向褶皱在下摆略微放松，开合始终锚定两端。
    for (const side of SIGNS) {
      const cloth = new THREE.PlaneGeometry(w / 2, h, folds * 10, 10);
      const pos = cloth.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) * 2 / w + .5;
        const t = .5 - pos.getY(i) / h;
        const wave = u * folds * Math.PI * 2 + t * .58 * Math.sin(12 * u);
        const r = (sheer ? .014 : .023) * (1 + .14 * t);
        pos.setXYZ(i, pos.getX(i), pos.getY(i) + .004 * t * Math.sin(wave), r * Math.cos(wave));
      }
      cloth.computeVertexNormals();
      add(cloth, side * w / 4, .028 + h / 2, 0, sheer ? 0xf9f7f3 : 0xd3c1ac, (_, y, z) => {
        const hem = Math.min(y - .024, h + .028 - y);
        const light = .81 + .18 * z / (sheer ? .014 : .023);
        return light * (hem < .01 ? .74 : 1);
      });
    }
  },
  attach(mesh, { model, w }) {
    mesh.material.side = THREE.DoubleSide;
    mesh.material.forceSinglePass = true;
    setCurtain(mesh.geometry, w * 1000, model === 'curtain' ? 100 : 0);
  },
  sync(mesh, { opening }) {
    const fold = curtainFolds.get(mesh.geometry);
    if (fold && opening != null) setCurtain(mesh.geometry, fold.width, opening);
  },
};

function doorHandles(kit: ModelKit) {
  const { b, variant } = kit;
  if (variant === 'lock') {
    // 门锁正面一体式拉手，背面为室内屏与旋钮。
    for (const side of SIGNS) {
      b(.33, .845, side * .061, .083, .43, .044, 0x544943, .012);
      face(kit, .33, 1.06, side * .084, .075, .421, .008, .013, 0x151518);
    }
    disc(kit, .33, 1.235, .089, .031, 0x39383c);
    disc(kit, .33, 1.235, .091, .029, BLACK);
    disc(kit, .33, 1.235, .093, .007, 0x364354);
    disc(kit, .33, 1.166, .089, .01, 0x383536);
    disc(kit, .33, 1.166, .091, .006, BLACK);
    for (let i = 0; i < 4; i++) controls(kit, .33, 1.138 - .021 * i, .089, 3, .018);
    disc(kit, .33, 1.05, .09, .009, 0x383536);
    disc(kit, .33, 1.05, .092, .007, BLACK);
    b(.33, .838, .069, .039, .01, .027, INK, .004);
    disc(kit, .33, .898, .09, .007, 0xad9272);
    b(.33, 1.143, -.089, .069, .1, .005, GLASS, .002);
    disc(kit, .33, .978, -.092, .021, GREY, .02);
    b(.33, .928, -.109, .025, .094, .02, BLACK, .007);
    return;
  }
  for (const side of SIGNS) {
    b(.33, .89, side * .055, .066, .12, .04, BLACK, .017);
    b(.285, .977, side * .097, .155, .025, .043, GREY, .01);
  }
}

const VENEER = 0x56362a, CREAM = 0xffedc9;

/** 台面、侧板和踢脚线使用同一木色。每组双开门配独立的浅色护边。 */
function mediaConsole({ b, w, h, d }: ModelKit, simple = false) {
  b(0, 0, -.009, w - .016, .054, d - .026, VENEER, .004);
  b(0, .054, -.012, w, h - .08, d - .024, VENEER, .004);
  b(0, h - .026, 0, w, .026, d, VENEER, .005);
  const groups = Math.max(1, Math.round(w / .82));
  const n = simple ? groups : groups * 2;
  for (let i = 0; i < n; i++) {
    b((i + .5) * w / n - w / 2, .058, d / 2 - .011, w / n - .005, h - .088, .022, CREAM, .004);
  }
  if (simple) return;
  for (let i = 0; i < groups; i++) {
    b((i + .5) * w / groups - w / 2, h - .03, d / 2, w / groups - .012, .033, .04, IVORY, .012);
  }
  for (const side of SIGNS) b(side * (w / 2 - .015), h - .029, d / 2 - .026, .043, .038, .082, IVORY, .01);
}

export const MIRROR_SIZE = { width: 650, height: 2100, depth: 94 };

/** 黑色窄框内的净玻璃范围，独立模型和户型反射面共用。 */
export function mirrorGlass(w: number, h: number, d: number) {
  return { width: w - .029, height: h - .062, y: h / 2 + .017, z: d / 2 - .003 };
}

export const FLUSH_DOOR_HEIGHT = 2310;

/** 柜墙隐形门。门套沿柜侧向后延伸，活动门板与柜面齐平，转轴在右侧。 */
export function flushDoor(frame: ModelKit['b'], leaf: ModelKit['b'], width: number, height: number) {
  const span = width - .068;
  for (const side of SIGNS) {
    frame(side * (width / 2 - .004), 0, -.18, .008, height, .408, IVORY);
    frame(side * (width / 2 - .019), 0, .017, .022, height, .014, IVORY, .002);
    frame(side * (span / 2 + .002), 0, .012, .004, height, .008, 0x39332f);
    leaf(-span / 2 + .042, .93, side * .024, .013, .19, .003, 0x554c42, .001);
  }
  leaf(0, .008, 0, span, height - .012, .048, IVORY, .003);
  for (const y of [.16, height / 2, height - .26]) {
    leaf(span / 2 - .004, y, -.016, .008, .1, .018, BLACK);
  }
  return span;
}

function buildFlushDoor({ b, w, height }: ModelKit) {
  flushDoor(b, b, w, (height ?? FLUSH_DOOR_HEIGHT) / 1000);
}

export const living = defineModels({
  door: {
    defaults: { width: 850 },
    fade: true,
    compact(kit) {
      if (kit.variant === 'flush') return buildFlushDoor(kit);
      kit.b(.33, 0, 0, .134, 1.31, .085, STONE, .009);
      doorHandles(kit);
    },
    build(kit) {
      const { b, w, variant } = kit;
      if (variant === 'flush') return buildFlushDoor(kit);
      b(0, 0, 0, w, 2.08, .085, variant === 'oak' ? STONE : WALNUT, .012);
      for (const side of SIGNS) b(side * w / 2, 0, 0, .042, 2.12, .132, 0x533933);
      doorHandles(kit);
      b(0, 2.08, 0, w, .04, .132, 0x533933);
    },
  },
  fullMirror: {
    defaults: MIRROR_SIZE,
    landmark: true, fade: true,
    build({ b, w, h, d }) {
      const glass = mirrorGlass(w, h, d);
      const trim = 0x211f21;
      // 柜端白色收口板、深色踢脚与铝框，镜面微微内嵌。
      b(0, .01, -.011, w - .002, h - .01, d - .022, IVORY, .002);
      b(0, 0, d / 2 - .014, w, .048, .026, 0x493832, .002);
      for (const side of SIGNS) {
        b(side * (w / 2 - .007), .036, d / 2 - .013, .014, h - .036, .026, trim, .001);
        b(0, side < 0 ? .034 : h - .014, d / 2 - .013, w - .028, .014, .026, trim, .001);
      }
      b(0, .047, glass.z - .009, w - .027, h - .06, .014, 0xa2b4ba);
    },
  },
  entryCabinet: {
    landmark: true, compact: plainCounter,
    defaults: { width: 1750, depth: 350, height: 900 },
    build({ b, c, doors, w }) {
      b(0, .05, 0, w, .81, .31, WALNUT);
      doors(w, .055, .758, .161, 4);
      b(0, .856, 0, w + .012, .044, .35, IVORY, .01);
      b(0, .9, -.15, w, 1.24, .037, STONE);
      for (let i = -7; i <= 7; i++) for (let j = 0; j < 9; j++) {
        c(i * .111, 1.001 + j * .125, -.13, .011, .008, 0x917562, Math.PI / 2);
      }
      b(-.45, 1.44, -.04, .61, .025, .2, OAK);
      b(.305, 1.64, -.04, .48, .025, .2, OAK);
      b(-.115, 1.93, -.04, .37, .025, .2, OAK);
    },
  },
  panel: { build: panel },
  socket: { build: panel },
  meter: {
    build({ b }) {
      b(0, 0, 0, .106, .084, .042, WHITE, .009);
      b(0, .017, .022, .076, .048, .003, 0x7b918a);
    },
  },
  table: {
    landmark: true,
    build({ b, legs }) {
      legs(.556, .31, .722, WALNUT, .03);
      b(0, .66, 0, 1.19, .074, .691, WALNUT, .01);
      b(0, .731, 0, 1.311, .033, .769, IVORY, .014);
    },
  },
  chair: {
    landmark: true,
    build({ b, legs }) {
      legs(.18, .176, .44, WALNUT);
      b(0, .418, 0, .426, .058, .416, 0xbca892, .021);
      for (const i of SIGNS) b(i * .181, .421, -.192, .037, .431, .036, WALNUT, .007);
      for (const y of [.606,.748]) b(0, y, -.202, .396, .108, .033, WALNUT, .012);
    },
  },
  sofa: {
    landmark: true,
    build({ b, c, legs }) {
      legs(1.212, .345, .145, INK, .037);
      b(0, .103, 0, 2.437, .242, .89, PIPING, .047);
      for (const i of [-1,0,1]) {
        const x = i * .792;
        b(x, .234, .078, .79, .213, .843, SAND, .059);
        b(x, .443, -.283, .79, .374, .335, SAND, .085, -.142);
        if (i) {
          b(x, .798, -.286, .754, .236, .268, 0xebc5a2, .08, -.145);
          for (const j of SIGNS) c(x + j * .13, .598, -.11, .015, .015, PIPING, Math.PI / 2);
        } else {
          b(0, .456, .083, .743, .156, .592, SAND, .065);
          b(0, .612, .104, .646, .017, .474, 0x563c30, .008);
          for (const j of SIGNS) c(j * .236, .629, .225, .048, .004, INK);
        }
      }
      for (const i of SIGNS) b(i * 1.275, .11, .027, .178, .55, .913, 0xeac29a, .075);
    },
  },
  sheer: drape,
  curtain: drape,
  drawer: {
    landmark: true,
    compact: kit => kit.variant === 'stacked' ? sofaTable(kit, true) : plainCounter(kit),
    build(kit) {
      if (kit.variant === 'stacked') return sofaTable(kit);
      const { b, w, h, d } = kit;
      b(0, .018, 0, w, h - .025, d, STONE, .02);
      for (let i = 0; i < 3; i++) {
        b(0, .039 + i * h / 3.15, d / 2, w - .021, h / 3.15 - .012, .024, IVORY, .009);
        b(0, .054 + (i + .53) * h / 3.15, d / 2 + .016, w / 3, .019, .011, GREY);
      }
      b(0, h - .024, 0, w + .014, .024, d + .019, IVORY, .011);
    },
  },
  speaker: {
    build: kit => kit.variant === 'pro2' ? speakerPro2(kit) : speaker(kit),
    attach({ material }, { variant }) {
      if (variant !== 'pro2') return;
      material.roughness = .42;
      material.metalness = .16;
    },
  },
  console: {
    landmark: true,
    defaults: { width: 2400, depth: 400, height: 540 },
    build: mediaConsole,
    compact: kit => mediaConsole(kit, true),
  },
  sideChest: {
    defaults: { width: 480, depth: 410, height: 490 },
    build({ b, c, w, d, h }) {
      for (const x of SIGNS) for (const z of SIGNS)
        c(x * (w / 2 - .04), 0, z * (d / 2 - .04), .012, .062, INK);
      b(0, .06, 0, w, h - .06, d, IVORY, .029);
      b(0, .085, d / 2, w - .046, h - .107, .006, VENEER, .003);
      for (const y of [.086, .086 + (h - .106) / 2])
        b(0, y, d / 2 + .004, w - .048, (h - .106) / 2 - .014, .018, CREAM, .007);
      b(w / 2 - .07, .108, d / 2 + .014, .05, .012, .003, GREY);
    },
  },
  tvWall: {
    defaults: { width: 3500, depth: 440, height: 2620 },
    fade: true,
    build({ b, w, d, h, variant }) {
      // 靠墙面为局部零点，正面朝 +Z。阳台垭口的墙垛与电视机分开拾取。
      b(0, 0, 0, w, h, .038, IVORY, .004);
      b(0, 0, .026, w, .077, .014, STONE);
      b(0, h - .115, .16, w, .115, .35, IVORY, .005);
      b(0, h - .117, .306, w, .004, .016, STONE);
      if (variant === 'left' || variant === 'right') {
        const side = variant === 'left' ? -1 : 1;
        b(side * (w / 2 - .135), 0, d / 2, .27, h, d, WHITE, .005);
      }
    },
  },
  tv: {
    defaults: { width: 1620 },
    fade: true,
    build({ b, w }) {
      const h = w * 9 / 16;
      b(0, h * .32, -.044, w * .36, h * .38, .057, GREY, .008);
      b(0, .012, -.006, w - .032, h - .024, .055, INK, .011);
      b(0, 0, .026, w, h, .02, STEEL, .006);
      b(0, .009, .036, w - .009, h - .014, .004, BLACK, .002);
      b(0, .016, .038, w - .022, h - .027, .002, GLASS);
      b(0, -.004, .031, .102, .009, .014, INK, .003);
      b(.029, -.002, .039, .006, .003, .002, SILVER);
    },
  },
  gate: { build: enclosure },
  playpen: { build: enclosure },
  highchair: {
    build({ b }) {
      for (const i of SIGNS) for (const j of SIGNS) b(.225 * i, 0, .211 * j, .04, .62, .04, SILVER, .012, -.32 * j);
      b(0, .568, 0, .484, .092, .4, WHITE, .04);
      b(0, .603, -.172, .454, .466, .096, STONE, .045, -.19);
      b(0, .64, -.137, .385, .39, .083, 0x9d978f, .04, -.19);
      b(0, .747, .173, .565, .061, .315, IVORY, .03);
      b(0, .34, .222, .329, .05, .121, WHITE, .02);
    },
  },
  mat: {
    build({ b, c, w, d }) {
      b(0, .006, 0, w, .035, d, w < 1 ? 0x699d91 : 0x968578, .017);
      if (w > 1) {
        for (const i of [-1,0,1]) b(i * w / 4, .041, 0, .006, .002, d - .012, 0x66594f);
        for (const i of SIGNS) c(.67 * i, .041, .32 * i, .164, .003, 0xb5927e);
      }
    },
  },
});

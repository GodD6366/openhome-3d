import * as THREE from 'three';

import { controls, disc, shell } from './detail.js';
import { BLACK, GREY, INK, IVORY, OAK, SIGNS, SILVER, STEEL, STONE, WHITE, parts, defineModels, plainCounter } from './kit.js';

import type { ModelKit } from './kit.js';

/** 木饰面沿进深和接缝烘焙遮蔽。背板、侧板和上下沿分开受光，不增加实时光源。 */
function walnutLining({ add }: ModelKit, width: number, bottom: number, top: number, back: number, front: number) {
  const mid = (top + bottom) / 2, center = (back + front) / 2, depth = front - back;
  const half = width / 2, height = top - bottom;
  const edge = (gap: number) => .38 + .62 * (1 - Math.exp(-gap * 24));
  const along = (z: number) => .33 + .67 * (z - back) / depth;
  const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h, 24, 14);
  add(plane(width, height), 0, mid, back, 0x895439, (x, y) =>
    edge(half - Math.abs(x)) * edge(Math.min(top - y, y - bottom)) * (.56 + .4 * (top - y) / height));
  for (const side of SIGNS) {
    add(plane(depth, height).rotateY(-side * Math.PI / 2), side * half, mid, center, 0x73412a, (_, y, z) =>
      along(z) * edge(Math.min(top - y, y - bottom, z - back)));
    add(plane(width, depth).rotateX(side * Math.PI / 2), 0, side > 0 ? top : bottom, center,
      side > 0 ? 0x5b3525 : 0xa36b48, (x, _, z) => along(z) * edge(Math.min(half - Math.abs(x), z - back)));
  }
}

export const kitchen = defineModels({
  cabinet: {
    landmark: true, compact: plainCounter,
    build({ b, doors, w, d }) {
      b(0, 0, -.045, w - .02, .115, d - .12, GREY);
      b(0, .095, -.016, w, .755, d - .035, 0xa29486);
      doors(w, .1, .718, d / 2 - .02, Math.round(w / .53));
      b(0, .85, 0, w + .003, .05, d + .022, IVORY, .008);
    },
  },
  upper: {
    fade: true,
    build({ b, doors, w, h }) {
      b(0, 0, 0, w, h, .308, STONE);
      doors(w, 0, h, .165, Math.round(w / .53));
      b(0, -.009, .149, w - .012, .012, .026, 0x736c65);
      b(0, -.012, .127, w - .046, .016, .03, 0xffdc96);
    },
  },
  heaterCabinet: {
    defaults: { height: 780 },
    fade: true,
    build(kit) {
      const { b, c, w, h } = kit;
      // 与水槽上方吊柜齐平。柜内机身和管路仅用于识别，柜门另设转轴。
      b(0, 0, -.148, w, h, .012, 0x8a8073);
      for (const side of SIGNS) {
        b(side * (w / 2 - .009), 0, 0, .018, h, .308, IVORY);
        b(0, side > 0 ? h - .016 : 0, 0, w - .036, .016, .308, STONE);
      }
      b(0, -.009, .149, w - .012, .012, .026, 0x736c65);
      b(0, .133, -.017, .388, .553, .213, 0x565559, .032);
      b(0, .138, .088, .38, .543, .012, 0x656568, .006);
      b(0, .56, .094, .018, .021, .002, INK);
      disc(kit, 0, .287, .095, .054, STEEL);
      disc(kit, 0, .287, .097, .05, 0x444448);
      controls(kit, 0, .283, .099, 3, .023);
      c(0, .686, -.045, .05, .081, STEEL);
      for (const i of [-1, 0, 1]) {
        c(i * .108, .016, -.03, .011, .117, i === 0 ? OAK : SILVER);
        b(i * .108, .066, -.012, .05, .013, .026, i < 0 ? 0xba6054 : i > 0 ? 0x487ec4 : OAK);
      }
    },
    attach(mesh, { w, h }) {
      const door = parts();
      door.box(-w / 2, 0, 0, w - .009, h, .025, IVORY, .003);
      door.box(-w * .85, .015, .013, .09, .009, .006, STEEL);
      const panel = new THREE.Mesh(door.build(), mesh.material);
      panel.name = '热水器柜门';
      panel.position.set(w / 2, 0, .165);
      panel.castShadow = panel.receiveShadow = true;
      mesh.add(panel);
    },
    sync(mesh, { selected, simplified }) {
      const panel = mesh.children[0];
      panel.visible = !simplified;
      panel.rotation.y = selected && !simplified ? THREE.MathUtils.degToRad(94) : 0;
    },
  },
  tiles: {
    build({ b, w }) {
      b(0, 0, 0, w, .674, .03, STONE);
      for (let i = 0; i < 4; i++) b(w * ((i + .5) / 4 - .5), .004, .021, w / 4 - .004, .67, .015, 0xdcd9d3);
      b(-.37, .29, .04, .285, .087, .018, GREY, .008);
    },
  },
  splash: {
    build({ b, w }) {
      b(0, 0, 0, w, .72, .024, 0x46434a);
    },
  },
  diningSoffit: {
    overhead: true,
    build({ b, w, h, d }) {
      // 三边围合餐区，第四边由带侧送风口的设备封板补齐。
      const end = .52, cove = .28, duct = .8;
      const span = w - end;
      b((end - w) / 2, 0, 0, end, h, d, IVORY);
      b(end / 2, 0, (cove - d) / 2, span, h, cove, IVORY);
      b(end / 2, .154, cove - d / 2 + .065, span, h - .154, .13, STONE);
      b(end / 2, .137, cove - d / 2 + .12, span, .042, .028, IVORY);
      b(w / 2 + .08, .14, (cove - duct) / 2, .16, h - .14, d - cove - duct, IVORY);
    },
  },
  pantryEnd: {
    fade: true,
    defaults: { height: 2310, depth: 380 },
    build({ b, doors, w, h, d }) {
      b(0, .012, 0, w, h - .012, d, 0x978d80);
      doors(w, .018, h - .018, d / 2 + .006, w > .6 ? 2 : 1);
      for (const side of SIGNS) b(side * (w / 2 - .008), .012, 0, .016, h - .012, d + .002, IVORY);
    },
  },
  pantry: {
    fade: true,
    defaults: { width: 1040 },
    build(kit) {
      const { b, doors, w } = kit;
      const walnut = 0x543324;
      // 下柜、抽屉与上柜之间保留可用的深木色开架。
      b(0, .014, -.004, w, .99, .374, walnut);
      doors(w, .021, .78, .196, 3);
      doors(w, .825, .176, .196, 2);
      b(0, 1.004, .001, w, .014, .39, walnut);
      b(0, 1.018, -.18, w, .52, .02, walnut);
      for (const side of SIGNS) b(side * (w / 2 - .009), 1.018, 0, .018, .52, .38, walnut);
      b(0, 1.538, -.004, w, .772, .374, walnut);
      doors(w, 1.54, .77, .196, 3);
      walnutLining(kit, w - .038, 1.019, 1.537, -.169, .183);
      b(0, 1.003, .195, w, .016, .019, 0x875236, .003);
      for (const side of SIGNS) b(side * (w / 2 - .009), 1.018, .192, .018, .52, .02, IVORY, .002);

      // 五块 86 型五孔插座在壁龛背板上水平、垂直居中。
      const centerY = 1.018 + .52 / 2;
      for (let i = -2; i <= 2; i++) {
        const x = i * .094;
        b(x, centerY - .046, -.168, .089, .09, .002, 0x352119, .001);
        b(x, centerY - .043, -.165, .086, .086, .01, INK, .003);
        b(x, centerY - .038, -.159, .076, .076, .004, GREY, .002);
        b(x, centerY - .009, -.1565, .0036, .012, .0015, BLACK);
        for (const side of SIGNS) {
          b(x + side * .0075, centerY + .014, -.1565, .0036, .012, .0015, BLACK);
          b(x + side * .012, centerY - .03, -.1565, .0036, .012, .0015, BLACK, 0, 0, -side * Math.PI / 6);
        }
      }
    },
  },
  fridge: {
    build({ b }) {
      b(0, .019, -.005, .91, 1.916, .6, 0x626367, .012);
      b(0, .024, .298, .902, 1.903, .032, GREY);
      const graphite = 0x797b80;
      for (const s of SIGNS) {
        b(s * .227, .905, .326, .447, 1.026, .063, graphite, .007);
        b(s * .227, .895, .338, .444, .01, .037, STEEL);
        b(s * .408, 0, .26, .052, .022, .055, INK);
      }
      b(.081, 1.466, .358, .015, .2, .002, 0x45464b);
      for (let i = 0; i < 4; i++) b(.081, 1.482 + i * .04, .359, .008, .008, .002, STEEL);
      b(.387, 1.843, .358, .023, .022, .002, SILVER);
      // 法式双门下方为两个整宽抽屉，内扣拉槽比门面后退。
      for (let i = 0; i < 2; i++) {
        const y = .033 + .429 * i;
        b(0, y, .326, .901, .398, .063, graphite, .007);
        b(0, y + .397, .332, .893, .012, .035, SILVER);
        b(0, y + .407, .318, .819, .025, .019, INK);
      }
      b(0, 1.945, .01, .928, .365, .63, IVORY);
    },
  },
  applianceTower: {
    fade: true,
    defaults: { width: 614 },
    build(kit) {
      const { b, w } = kit;
      const inner = w - .044;
      // 通高侧板包住独立电器，底部开口直达地面，机器人可以沿坡道驶出。
      for (const side of SIGNS) b(side * (w / 2 - .011), 0, .005, .022, 2.31, .66, IVORY, .002);
      b(0, 0, -.318, inner, 2.31, .014, 0x372821);
      b(w / 2 + .005, 0, .316, .01, 2.31, .032, IVORY);
      for (const side of SIGNS) b(side * (inner / 2 - .004), 1.06, 0, .008, .505, .617, 0x38251e);
      b(0, .171, .319, inner - .004, .889, .026, IVORY, .002);
      b(0, 1.585, .319, inner - .004, .725, .026, IVORY, .002);
      b(0, 1.038, -.011, inner, .022, .61, 0x432f24);
      b(0, 1.565, .005, inner, .02, .65, 0x432f24);
      walnutLining(kit, inner - .018, 1.061, 1.564, -.31, .311);
      b(0, 2.288, .003, inner, .022, .65, IVORY);
      for (const side of SIGNS) b(side * .214, 0, .01, .008, .171, .6, 0x776d63);
      b(0, 0, .29, .421, .012, .09, 0x666363);
    },
  },
  oven: {
    build(kit) {
      const { b } = kit;
      b(0, 0, -.017, .505, .366, .468, 0x141414, .008);
      b(0, .043, .236, .504, .324, .038, 0x101013, .004);
      b(0, .078, .256, .416, .23, .003, 0x29292c);
      for (let i = 0; i < 13; i++) b(0, .088 + i * .017, .258, .406, .001, .001, 0x363639);
      b(-.096, .079, .259, .066, .225, .001, 0x303033, 0, 0, .13);
      b(0, .357, .256, .5, .012, .021, 0x464547, .003);
      b(0, .004, .229, .496, .034, .046, 0x212124, .003);
      disc(kit, .17, .089, .264, .027, 0x0e0e10, .012);
      disc(kit, .17, .089, .271, .023, 0x353438, .004);
      b(.17, .102, .274, .0015, .007, .001, SILVER);
    },
  },
  dishwasher: {
    build(kit) {
      const { b } = kit;
      b(0, .006, -.016, .572, .816, .04, BLACK);
      b(0, .066, 0, .594, .746, .065, 0x26262b, .007);
      b(0, .778, .032, .583, .021, .006, 0x0d0d11);
      b(0, .799, .033, .588, .031, .017, 0x404044, .003);
      b(0, .823, .041, .586, .005, .002, STEEL);
      controls(kit, 0, .811, .042, 9, .038, STEEL);
    },
  },
  sink: {
    build({ b, c, add }) {
      b(0, 0, 0, .787, .012, .42, STEEL, .006);
      b(0, .011, 0, .734, .009, .382, 0x596472, .004);
      c(-.232, .02, .052, .04, .003, SILVER);
      c(.05, .01, -.237, .017, .246, STEEL);
      add(new THREE.TorusGeometry(.097, .015, 8, 22, Math.PI).rotateY(Math.PI / 2), .05, .256, -.14, SILVER);
      c(.05, .182, -.043, .023, .08, STEEL);
      // 即热龙头独立于冷热水龙头，过滤主机藏在柜内。
      c(.255, 0, -.228, .026, .008, STEEL);
      c(.255, .008, -.228, .019, .207, GREY);
      b(.255, .196, -.161, .044, .041, .18, GREY, .016);
      b(.255, .235, -.161, .038, .004, .166, BLACK, .002);
      c(.255, .187, -.093, .013, .01, STEEL);
      for (let i = 0; i < 4; i++) c(.255, .239, -.108 - .034 * i, .004, .001, i ? SILVER : 0xe09452);
    },
  },
  hob: {
    build({ b, c, add }) {
      b(0, 0, 0, .779, .025, .427, 0x19191e, .012);
      for (const i of SIGNS) {
        const x = i * .217;
        c(x, .025, -.022, .14, .012, 0x37373a);
        c(x, .037, -.022, .119, .01, BLACK);
        c(x, .047, -.022, .073, .016, 0x655647);
        c(x, .063, -.022, .074, .006, 0x232325);
        c(x, .069, -.022, .027, .004, GREY);
        add(new THREE.TorusGeometry(.123, .007, 6, 40).rotateX(Math.PI / 2), x, .058, -.022, INK);
        for (let j = 0; j < 5; j++) {
          const a = j * Math.PI * .4;
          add(new THREE.BoxGeometry(.011, .034, .081).rotateY(a), x + .106 * Math.sin(a), .073,
            -.022 + .106 * Math.cos(a), BLACK);
        }
        c(i * .051, .025, .154, .025, .027, STEEL);
        c(i * .051, .052, .154, .024, .004, INK);
        b(i * .051, .056, .144, .002, .001, .014, SILVER);
      }
      b(0, .025, .077, .086, .002, .037, INK);
      for (const x of SIGNS) b(x * .014, .027, .077, .017, .001, .003, SILVER);
    },
  },
  hood: {
    build(kit) {
      const { b } = kit;
      shell(kit, .395, .514, .307, .024, .07, 0x535357, .006, 0, -.038);
      b(0, .294, .116, .021, .025, .002, INK);
      shell(kit, .89, .083, .49, .024, 0, 0x49494d, .005);
      b(0, .021, .246, .41, .054, .003, 0x101014);
      controls(kit, 0, .047, .249, 9, .037);
      b(0, -.308, -.155, .84, .32, .037, 0x252528, .009, -.12);
      for (const s of SIGNS) {
        b(.427 * s, -.324, -.074, .016, .334, .305, 0x39393c, .006, -.1);
        b(.416 * s, -.321, .062, .006, .317, .009, STEEL, 0, -.1);
      }
      b(0, -.012, .041, .764, .014, .205, INK);
      for (let i = -5; i <= 5; i++) b(0, -.016, .041 + i * .018, .748, .005, .003, STEEL);
      b(0, -.007, .194, .675, .009, .027, WHITE);
    },
  },
  rice: {
    build(kit) {
      const { b, c } = kit;
      shell(kit, .31, .015, .301, .056, 0, INK);
      shell(kit, .334, .139, .326, .067, .009, 0xb5b1aa, .008);
      shell(kit, .33, .008, .322, .066, .145, GREY, .001);
      shell(kit, .335, .082, .327, .067, .151, 0xbebbb5, .006);
      shell(kit, .333, .01, .325, .066, .231, 0x171719, .003);
      b(0, .091, .163, .074, .029, .005, STEEL, .002);
      b(0, .093, .166, .069, .025, .005, 0xd7d3cb, .002);
      b(0, .241, -.085, .115, .005, .077, 0x29292b, .002);
      for (let i = -3; i <= 3; i++) b(i * .01, .246, -.084, .004, .001, .049, BLACK);
      for (let i = -2; i <= 2; i++) {
        c(i * .043, .241, .093, .006, .001, i ? STEEL : 0xee944a);
        b(i * .043, .241, .111, .018, .001, .002, STEEL);
      }
    },
  },
});

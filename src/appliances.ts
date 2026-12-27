import * as THREE from 'three';

import { airer } from './airer.ts';
import { controls, disc, face, grille, lens, shell } from './detail.ts';
import { humidifier } from './humidifier.ts';
import { BLACK, GLASS, GREY, INK, IVORY, SILVER, STEEL, WHITE, defineModels } from './kit.ts';

import type { ModelKit } from './kit.ts';

/** 滚筒舱门朝 +Z，统一半径和圆心，适配独立、双区和壁挂机身。 */
function porthole({ add }: ModelKit, x: number, y: number, front: number, r: number, finish: number) {
  const disc = (scale: number, z: number, color: number) =>
    add(new THREE.CylinderGeometry(r * scale, r * scale, .021, 40).rotateX(Math.PI / 2), x, y, front + z, color);
  disc(1, .004, INK);
  disc(.956, .016, finish);
  disc(.825, .022, BLACK);
  disc(.765, .026, GLASS);
  add(new THREE.TorusGeometry(r * .683, .005, 6, 28, 1.42).rotateZ(1.01), x, y, front + .04, STEEL);
  add(new THREE.TorusGeometry(r * .611, .012, 6, 28, 1.26).rotateZ(4.45), x, y, front + .04, GREY);
}

/** 同心剖面形成外圈、凹入的门封及微凸玻璃。用顶点色表现镀膜反光。 */
function drum({ add }: ModelKit, x: number, y: number, front: number, r: number, dry: boolean, small = false) {
  const rim = small ? .69 : .975;
  const profile = (points: number[][]) => new THREE.LatheGeometry(
    points.map(([radius, z]) => new THREE.Vector2(radius * r, z)), small ? 32 : 56,
  ).rotateX(Math.PI / 2);
  add(profile([[1,0],[1,.012],[.995,.019],[rim,.022],[rim,.015]]),
    x, y, front, small ? 0xa9aaae : 0x909297, (u, v) => .72 + .25 * (v - y) / r + .19 * (u - x) / r);
  add(profile([[rim,.015],[rim,.021],[rim * .96,.023],[.61,.026],[.52,.025],[.48,.019],
    [.44,.019],[.4,.023],[.28,.025],[.12,.026],[0,.026]]), x, y, front, dry ? 0x353539 : 0x545659,
    (u, v) => {
      const dx = (u - x) / r, dy = (v - y) / r;
      const radius = Math.hypot(dx, dy);
      const reflection = Math.max(0, .25 + .45 * dx + .67 * dy);
      const seal = radius > .41 && radius < .53 ? .66 : 1;
      return seal * (.31 + reflection ** 2 * (dry ? .22 : 1.85) + .09 * (1 - radius));
    });
  if (dry) {
    // 透过深色舱门可见同心排列的风道孔。
    const xyz: number[] = [];
    for (let row = 1; row <= 6; row++) {
      const n = 8 * row;
      for (let i = 0; i < n; i++) {
        const a = (i + row * .5) * 2 * Math.PI / n;
        const u = r * row * .061 * Math.cos(a), v = r * row * .061 * Math.sin(a);
        xyz.push(u - .002,v - .002,0, u + .002,v - .002,0, u,v + .002,0);
      }
    }
    const holes = new THREE.BufferGeometry();
    holes.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    holes.computeVertexNormals();
    add(holes, x, y, front + .0265, 0x0d0e11);
  }
}

/** 星缎银洗烘套装，右上小筒、主筒和状态动效使用一致的圆心。 */
function machine(kit: ModelKit) {
  const { b, c, w, height, depth, model } = kit;
  const h = (height ?? 850) / 1000, d = (depth ?? 585) / 1000;
  const dry = model === 'dryer', front = d / 2;
  const y = h * (dry ? .535 : .43), r = w * .435;
  for (const side of [-1, 1]) for (const end of [-1, 1])
    c(side * (w / 2 - .043), 0, end * (d / 2 - .05), .029, .025, BLACK);
  b(0, .012, 0, w - .04, .022, d - .057, BLACK);
  b(0, .022, -.013, w, h - .022, d - .026, 0x545760, .012);
  b(0, .027, front - .015, w - .005, h - .03, .03, dry ? 0x676a73 : 0x575961, .008);
  const bar = dry ? .074 : .035;
  b(0, h - bar, front, w - .006, bar - .003, .012, BLACK, .005);
  if (dry) {
    face(kit, -.168, h - .037, front + .006, .25, .062, .003, .012, 0x222329);
    for (const row of [-1, 1]) controls(kit, .132, h - .033 + row * .014, front + .008, 10, .027, STEEL);
  } else controls(kit, .04, h - .016, front + .007, 15, .029, STEEL);
  b(-w * .378, h - bar * .55, front + .008, .039, .004, .001, SILVER);
  drum(kit, 0, y, front, r, dry);
  if (!dry) {
    drum(kit, w * .337, h - .157, front, .092, false, true);
    disc(kit, w * .34, .113, front + .001, .076, GREY);
    disc(kit, w * .34, .113, front + .003, .074, 0x575961);
  }
}

export const appliances = defineModels({
  washer: { build: machine },
  dryer: { build: machine },
  wallWasher: {
    build(kit) {
      const { b, add, w } = kit;
      const radius = w * .45;
      add(new THREE.CylinderGeometry(radius, radius * .95, .331, 44).rotateX(Math.PI / 2), 0, radius + .035, 0, IVORY);
      b(0, 0, .07, radius * 1.38, radius * 1.21, .193, WHITE, .09);
      porthole(kit, 0, radius + .047, .166, radius * .924, WHITE);
      b(0, .071, .207, .11, .011, .006, 0x97baf2, .003);
      if (kit.variant === 'white') {
        kit.c(0, -.73, -.125, .024, .822, IVORY);
        kit.c(0, -.424, -.125, .025, .006, SILVER);
      } else b(0, -.86, -.126, .047, .921, .04, IVORY, .01);
    },
  },
  airer,
  humidifier,
  purifier: {
    defaults: { width: 275, depth: 275, height: 680 },
    build(kit) {
      const { b, c, add, w, d, h } = kit;
      const r = Math.min(w, d);
      b(0, 0, 0, w - .049, .021, d - .047, INK, .01);
      shell(kit, w, h - .027, d, .023, .017, 0xf3f5f6);
      grille(kit, w, h * .58, d, .028, 29, 43, 0x70767c, true, true, .82);
      shell(kit, w, .009, d, .023, h - .009, WHITE, .001);
      c(0, h, 0, r * .454, .002, GREY);
      for (let i = 1; i <= 10; i++)
        add(new THREE.TorusGeometry(r * (.092 + i * .036), .0024, 4, 40).rotateX(Math.PI / 2), 0, h + .003, 0, WHITE);
      for (let i = 0; i < 4; i++)
        add(new THREE.BoxGeometry(.003, .004, r * .9).rotateY(i * Math.PI / 4), 0, h + .003, 0, WHITE);
      c(0, h, 0, r * .115, .008, WHITE);
      const screen = h * .819;
      disc(kit, 0, screen, d / 2, .036, STEEL, .003);
      disc(kit, 0, screen, d / 2 + .002, .034, BLACK);
      controls(kit, 0, screen + .008, d / 2 + .0035, 3, .012, STEEL);
      b(0, screen - .009, d / 2 + .0035, .028, .002, .001, 0x64deb1);
    },
  },
  camera: {
    build(kit) {
      const { add, c, b, variant, width, height } = kit;
      const dual = variant === 'dual';
      const h = (height ?? (dual ? 214 : 130)) / 1000;
      const r = Math.min((width ?? (dual ? 142 : 82)) / 2000, h * .34);
      const neck = Math.min(h * .8, Math.max(r * 1.58, h * (dual ? .56 : .545)));
      // 采用倒装姿态。双摄版的固定镜头与球形云台分离，单摄版使用弧形底座。
      if (dual) {
        b(0, h - .026, -.073, .06, .026, .166, IVORY, .009);
        b(0, h - .071, -.139, .053, .07, .033, SILVER, .006);
        c(0, neck, 0, r * .96, h - neck - .023, WHITE);
        const y = (h - .023 + neck) / 2;
        b(0, neck, r * .877, r * .81, y - neck + .004, r * .22, BLACK, .005);
        face(kit, 0, neck + .009, r * .991, .012, .009, .001, .003, 0x39393b);
        disc(kit, 0, y, r * .99, r * .41, BLACK, .006);
        lens(kit, y, r * 1.04, r * .237);
      } else {
        const profile = [[0,0],[.69,0],[.8,.11],[.91,.28],[.97,.48],[.98,.64],[.98,.96],[.95,.986],[0,.986]];
        c(0, h - .002, 0, r * .93, .002, SILVER);
        face(kit, 0, h - (h - neck) * .29, r * .98, r * .2, r * .2, .0005, .002, 0xc8c8ca);
        add(new THREE.LatheGeometry(profile.map(([a,t]) => new THREE.Vector2(a*r, t*(h-neck))), 36), 0, neck, 0, WHITE);
      }
      if (dual) c(0, neck - .006, 0, .83*r, .007, INK);
      add(new THREE.SphereGeometry(r, 36, 22), 0, r, 0, 0xf6f6f6);
      // 在球面上铺圆头面罩，偏转观察时没有直筒穿出外壳。
      const mask = new THREE.PlaneGeometry(2, 2, 16, 28);
      const pos = mask.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i) * (.31 + .47 * Math.sqrt(1 - x * x));
        pos.setXYZ(i, .475 * r * x, r * y, r * Math.sqrt(1.023 - .475 ** 2 * x * x - y * y));
      }
      mask.computeVertexNormals();
      add(mask, 0, r, 0, 0x111115);
      disc(kit, 0, r, .963*r, .413*r, 0x242429, .105*r);
      lens(kit, r, r * 1.02, r * .238);
      disc(kit, 0, r * .5, r * .886, .001, 0x707181);
    },
  },
  bathFan: {
    defaults: { width: 610, depth: 330, height: 50 },
    overhead: true, light: 'single',
    build({ b, w, d, h, variant }) {
      const dual = variant === 'dual';
      const color = dual ? 0xe5e6e8 : WHITE;
      b(0, .003, 0, w, h - .006, d, color, .009);
      // 上下双面细节，同时供俯视图和室内仰视使用。
      for (const side of [-1, 1]) {
        const y = side > 0 ? h - .005 : 0, z = dual ? -.135*d : -.077*d;
        b(0, y, z, w*(dual ? .905 : .962), .005, d*.587, STEEL, .002);
        b(0, y + side*.002, z, w*(dual ? .865 : .932), .005, d*(dual ? .518 : .54), 0xf4f7fa, .002);
        b(0, y, d*.326, w*(dual ? .904 : .962), .005, d*.225, dual ? INK : STEEL);
        if (dual) {
          for (let i = -2; i <= 2; i++) b(0, y + side*.002, d*.326 + i*.011, w*.9, .005, .003, GREY);
          for (let i = -2; i <= 2; i++) b(i*w*.147, y + side*.003, d*.326, .004, .005, d*.19, SILVER);
        } else b(0, y + side*.002, d*.326, w*.932, .005, d*.184, WHITE);
        const row = dual ? d * .18 : -d * .426;
        for (let i = -3; i <= 3; i++)
          b((dual ? 0 : w * .36) + i * .021, y + side * .001, row, .006, .005, .006, GREY);
        b(dual ? -.092 : -w * .426, y + side * .001, row, .013, .005, .012, STEEL);
      }
    },
  },
  occupancy: {
    overhead: true,
    build({ c }) {
      c(0, 0, 0, .053, .026, WHITE);
      c(0, .026, 0, .043, .006, 0xd6d8db);
      c(0, .032, 0, .007, .004, GREY);
    },
  },
});

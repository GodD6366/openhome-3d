import * as THREE from 'three';

import { airer } from './airer.ts';
import { controls, disc, grille, lens, shell } from './detail.ts';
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

/** 星缎银洗烘套装，右上小筒、主筒和状态动效使用一致的圆心。 */
function machine(kit: ModelKit) {
  const { b, add, w, height, depth, model } = kit;
  const h = (height ?? 850) / 1000, d = (depth ?? 585) / 1000;
  const dry = model === 'dryer', front = d / 2;
  const y = h * (dry ? .535 : .43), r = w * .435;
  b(0, 0, 0, w - .04, .034, d - .057, BLACK);
  b(0, .022, -.013, w, h - .022, d - .026, 0x545760, .012);
  b(0, .027, front - .015, w - .005, h - .03, .03, dry ? 0x676a73 : 0x575961, .008);
  const bar = dry ? .074 : .035;
  b(0, h - bar, front, w - .006, bar - .003, .012, BLACK, .005);
  controls(kit, .058, h - bar * .51, front + .007, dry ? 11 : 14, .029, STEEL);
  b(-w * .378, h - bar * .55, front + .007, .039, .004, .001, SILVER);
  disc(kit, 0, y, front + .006, r, STEEL, .014);
  disc(kit, 0, y, front + .018, r * .987, 0x17181d, .016);
  disc(kit, 0, y, front + .028, r * .78, 0x1b1c21);
  // 玻璃高光仅覆盖斜切弧段，避免与下层黑玻璃共面。
  const arc = new THREE.Shape();
  arc.absarc(0, 0, r * .97, -.66, 1.95, false);
  arc.closePath();
  add(new THREE.ShapeGeometry(arc, 28), 0, y, front + .03, 0x303138);
  if (!dry) {
    porthole(kit, w * .337, h - .157, front, .084, 0x999a9e);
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
    defaults: { width: 310, depth: 310, height: 710 },
    build(kit) {
      const { b, c, add, w, d, h } = kit;
      const r = Math.min(w, d);
      b(0, 0, 0, w - .049, .021, d - .047, INK, .01);
      shell(kit, w, h - .027, d, .029, .017, 0xf3f5f6);
      grille(kit, w, h * .536, d, .032, 26, 41, 0x9ea6ad, true);
      shell(kit, w, .009, d, .029, h - .009, WHITE, .001);
      c(0, h, 0, r * .454, .002, GREY);
      for (let i = 1; i <= 10; i++)
        add(new THREE.TorusGeometry(r * (.092 + i * .036), .0024, 4, 40).rotateX(Math.PI / 2), 0, h + .003, 0, WHITE);
      for (let i = 0; i < 4; i++)
        add(new THREE.BoxGeometry(.003, .004, r * .9).rotateY(i * Math.PI / 4), 0, h + .003, 0, WHITE);
      c(0, h, 0, r * .115, .008, WHITE);
      disc(kit, 0, h * .785, d / 2, .041, SILVER, .005);
      disc(kit, 0, h * .785, d / 2 + .003, .039, BLACK);
      b(0, h * .765, d / 2 + .005, .033, .003, .001, 0x64deb1);
    },
  },
  camera: {
    build(kit) {
      const { add, c, b, variant, width, height } = kit;
      const dual = variant === 'dual';
      const r = (width ?? (dual ? 142 : 115)) / 2000;
      const h = (height ?? (dual ? 214 : 150)) / 1000;
      const neck = r * (dual ? 1.69 : 1.77);
      // 采用倒装姿态。双摄版的固定镜头与球形云台分离，单摄版使用弧形底座。
      if (dual) {
        b(0, h - .026, -.073, .06, .026, .166, IVORY, .009);
        b(0, h - .071, -.139, .053, .07, .033, SILVER, .006);
        c(0, neck, 0, r * .96, h - neck - .023, WHITE);
        const y = (h - .023 + neck) / 2;
        b(0, neck, r * .873, r * .81, y - neck + .004, .02, BLACK, .005);
        disc(kit, 0, y, r * .99, r * .41, BLACK, .006);
        lens(kit, y, r * 1.04, r * .237);
      } else {
        const profile = [[.43,0],[.61,.06],[.82,.28],[.94,.63],[.97,.94],[.91,1],[0,1]];
        add(new THREE.LatheGeometry(profile.map(([a,t]) => new THREE.Vector2(a*r, t*(h-neck))), 36), 0, neck, 0, WHITE);
      }
      c(0, neck - .009, 0, .69*r, .01, INK);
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
      disc(kit, 0, r * .5, r * .886, .0017, 0x509df3);
    },
  },
  bathFan: {
    defaults: { width: 610, depth: 330, height: 50 },
    overhead: true, light: 'single',
    build({ b, w, d, h, variant }) {
      const dual = variant === 'dual';
      const color = dual ? 0xa8aaae : WHITE;
      b(0, .003, 0, w, h - .006, d, color, .009);
      // 上下双面细节，同时供俯视图和室内仰视使用。
      for (const side of [-1, 1]) {
        const y = side > 0 ? h - .005 : 0, z = -.105*d;
        b(0, y, z, w*.905, .005, d*.587, STEEL, .002);
        b(0, y + side*.002, z, w*.865, .005, d*.518, 0xf4f7fa, .002);
        b(0, y, d*.326, w*.904, .005, d*.193, dual ? INK : STEEL);
        if (dual) {
          for (let i = -2; i <= 2; i++) b(0, y + side*.002, d*.326 + i*.011, w*.9, .005, .003, GREY);
          for (let i = -2; i <= 2; i++) b(i*w*.147, y + side*.003, d*.326, .004, .005, d*.19, SILVER);
        } else b(0, y + side*.002, d*.326, w*.875, .005, d*.167, WHITE);
        for (let i = -3; i <= 3; i++) b(i*.027, y, d*.183, .006, .005, .006, GREY);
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

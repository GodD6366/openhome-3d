import * as THREE from 'three';

import { buildEvo } from './evo.ts';
import { BLACK, GLASS, GREY, INK, IVORY, SIGNS, SILVER, STEEL, STONE, WALNUT, WHITE, defineModels } from './kit.ts';
import { buildRtx5080Fe, RTX_5080_FE } from './rtx5080-fe.ts';

export const office = defineModels({
  board: {
    fade: true,
    build({ b, c, w }) {
      b(0, 0, 0, w, .629, .022, WHITE);
      for (let i = -4; i <= 4; i++) for (let j = 0; j < 8; j++) {
        c(i * .067, .069 + j * .07, .012, .006, .005, STEEL, Math.PI / 2);
      }
      for (const i of SIGNS) b(i * .153, .35 + i * .11, .056, .252, .025, .092, STONE);
    },
  },
  blind: {
    build({ b, w }) {
      b(0, -.965, -.055, w + .072, .977, .106, IVORY);
      for (const side of SIGNS) {
        b(side * (w / 2 - .019), 0, 0, .038, 1.328, .064, GREY);
        b(0, side > 0 ? 1.29 : 0, 0, w, .038, .064, GREY);
      }
      for (let i = 0; i < 26; i++) b(0, .227 + i * .042, .079, w + .013, .005, .04, WHITE, 0, .35);
    },
  },
  desk: {
    landmark: true,
    defaults: { width: 1500 },
    build({ b, w }) {
      for (const i of SIGNS) {
        b(.622 * i, 0, 0, .066, .043, .615, GREY, .013);
        b(.622 * i, .04, 0, .076, .695, .104, STEEL, .01);
      }
      b(0, .713, 0, w, .042, .731, WALNUT, .02);
      b(-.012, .755, .082, .909, .006, .47, 0x443044);
      b(.585, .681, .365, .14, .036, .018, INK);
    },
  },
  monitor: {
    build({ b }) {
      b(0, .084, 0, .569, .033, .231, WALNUT, .008);
      for (const i of SIGNS) b(i * .241, 0, 0, .029, .092, .197, WALNUT);
      b(0, .117, 0, .082, .21, .076, INK);
      b(0, .196, 0, .682, .396, .044, BLACK, .009);
      b(0, .213, .025, .649, .365, .008, GLASS);
      b(-.253, .219, .031, .117, .35, .004, 0x344858);
      for (let i = 0; i < 3; i++) b(.062, .246 + .025 * i, .032, .454, .0017, .003, 0x45667c);
      for (let i = 0; i < 11; i++) {
        b(-.133 + i * .039, .347, .032, .021, .04 + .045 * (1 + Math.sin(i * 2)), .002, 0x47c9b2);
      }
      b(-.015, .009, .262, .406, .025, .142, BLACK, .008);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) b(-.196 + i * .0277, .034, .212 + j * .024, .025, .008, .021, GREY);
      b(.307, .009, .282, .068, .046, .121, INK, .023);
    },
  },
  laptop: {
    build({ b, c }) {
      c(0, 0, 0, .106, .017, SILVER);
      b(0, .014, 0, .052, .147, .046, STEEL);
      b(0, .154, 0, .333, .017, .227, SILVER, .006);
      b(0, .171, -.027, .302, .004, .126, INK);
      b(0, .171, -.132, .332, .212, .016, BLACK, .007, -.23);
      b(0, .181, -.122, .312, .192, .005, 0x50768b, 0, -.23);
    },
  },
  tablet: {
    build({ b }) {
      b(0, 0, 0, .125, .011, .122, SILVER);
      b(0, .01, 0, .045, .158, .03, STEEL);
      b(0, .097, .023, .228, .159, .015, INK, .007, -.218);
    },
  },
  evo2: { defaults: { width: 114, height: 124, depth: 165 }, build: buildEvo },
  evo4: { defaults: { width: 185, height: 124, depth: 165 }, build: buildEvo },
  rtx5080Fe: { defaults: RTX_5080_FE, build: buildRtx5080Fe },
  computer: {
    build({ b, c }) {
      b(0, .011, 0, .214, .483, .446, WHITE, .015);
      b(0, .027, .224, .177, .409, .006, 0xe8e9ec);
      b(0, .495, -.034, .182, .004, .29, SILVER);
      c(.06, .495, .167, .011, .004, 0x477ca8);
      for (let i = 0; i < 3; i++) b(-.063 + .024 * i, .495, .167, .017, .004, .007, INK);
    },
  },
  officeChair: {
    landmark: true,
    build({ b, c, add }) {
      c(0, .045, 0, .039, .429, GREY);
      for (let i = 0; i < 5; i++) {
        const a = i * 2 * Math.PI / 5;
        add(new THREE.BoxGeometry(.303, .032, .042).rotateY(-a), Math.cos(a) * .15, .076, Math.sin(a) * .15, INK);
        c(Math.cos(a) * .293, 0, Math.sin(a) * .293, .033, .067, BLACK);
      }
      b(0, .408, 0, .514, .098, .494, GREY, .047);
      b(0, .479, -.233, .49, .541, .098, INK, .046, -.108);
      b(0, 1.029, -.276, .32, .15, .111, INK, .05);
      for (const i of SIGNS) {
        b(.264 * i, .439, 0, .034, .204, .057, GREY);
        b(.264 * i, .638, .028, .082, .047, .256, INK, .021);
      }
    },
  },
  shelves: {
    defaults: { width: 1200, height: 1640, depth: 340 },
    fade: true,
    build({ b, w, d, h, add, variant }) {
      const wood = 0x50362d, step = (h - .026) / 4;
      for (let i = 0; i <= 4; i++) b(0, step * i, 0, w, .026, d, wood, .004);
      for (let i = 0; i < 4; i++) {
        const y = .026 + step * i;
        for (const x of [-(w - .024) / 2, (w - .024) / 2, i % 2 ? -w * .17 : w * .17])
          b(x, y, 0, .024, step - .026, d - .006, wood, .003);
        const bin = (x: number, color: number) => {
          const width = w * .255, height = step * .61;
          b(x, y, 0, width, height, d - .04, color, .019);
          b(x, y + height - .014, 0, width + .012, .018, d - .028, color, .006);
          b(x, y + height - .055, d / 2 - .019, .08, .024, .004, INK, .002);
        };
        if (i === 3) {
          bin(.006, 0x54bfc8);
          bin(w * .336, 0xf4bf41);
        }
        if (i === 2) {
          bin(-w * .337, 0xf4bf41);
          bin(-.01, 0xedce63);
        }
        if (!i) bin(w * .33, STEEL);
      }
      if (variant !== 'bamboo') return;
      // 顶部绿植保留轮廓，不放私人物品或照片。
      const x = w * .14;
      add(new THREE.CylinderGeometry(.078, .091, .276, 20), x, h + .138, 0, 0x97b9ae);
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * .126, length = .51 + .067 * ((i * 3) % 5);
        add(new THREE.CylinderGeometry(.007, .011, length, 7).rotateZ(a), x, h + .1 + length / 2, 0, 0x4e7e40);
        for (let j = 0; j < 7; j++) {
          const angle = i + j * 2.4;
          const leaf = new THREE.SphereGeometry(1, 8, 5).scale(.115, .007, .026)
            .rotateZ(.2 + j * .084).rotateY(angle);
          add(leaf, x - Math.sin(a) * length / 2 + Math.cos(angle) * .076,
            h + length - .046 + j * .029, -Math.sin(angle) * .076, j % 2 ? 0x3b693d : 0x608552);
        }
      }
    },
  },
});

import * as THREE from 'three';

import { bathDetails, ceramicVanity, haloMirror, handShower } from './bath-details.ts';
import { BLACK, GREY, INK, IVORY, OAK, SIGNS, SILVER, STEEL, STONE, WHITE, defineModels } from './kit.ts';

export const bathroom = defineModels({
  ...bathDetails,
  vanity: {
    landmark: true,
    defaults: { width: 840, depth: 480, height: 840 },
    build(kit) {
      const { b, c, w, d, h, variant } = kit;
      if (variant === 'ceramic') return ceramicVanity(kit);
      const finish = variant === 'dark' ? 0x675d56 : 0xded3b8;
      b(0, .217, 0, w, h - .286, d - .027, GREY, .009);
      for (let i = 0; i < 2; i++) {
        const step = (h - .28) / 2;
        b(0, .214 + i * step, d / 2 - .008, w - .006, step - .009, .027, finish, .006);
        b(0, .215 + (i + .67) * step, d / 2 + .009, w * .19, .015, .024, variant === 'dark' ? GREY : OAK, .007);
      }
      b(0, h - .064, 0, w + .016, .036, d + .022, WHITE, .009);
      b(0, h - .032, .036, w * .746, .017, d - .138, SILVER, .008);
      b(0, h - .023, .036, w * .704, .012, d - .151, 0xe9f1f2, .005);
      c(0, h - .011, -.021, .023, .006, STEEL);
      for (const side of SIGNS) {
        b(side * w * .434, h - .033, 0, w * .148, .033, d + .019, WHITE, .009);
        b(0, h - .033, side > 0 ? d / 2 - .013 : -d / 2 + .049, w * .744, .033, side > 0 ? .047 : .115, WHITE, .009);
      }
      c(0, h, -.5 * d + .071, .024, .134, STEEL);
      b(0, h + .096, -.5 * d + .14, .038, .029, .159, SILVER, .007);
      b(0, h + .14, -.5 * d + .09, .043, .014, .096, STEEL, .005);
    },
  },
  mirrorCabinet: {
    defaults: { width: 840, depth: 150, height: 880 },
    fade: true,
    build(kit) {
      const { b, w, h, d, variant } = kit;
      if (variant === 'halo') return haloMirror(kit);
      const shelf = variant === 'shelf' ? .168 : 0;
      b(-shelf / 2, 0, 0, w - shelf, h, d, STONE, .01);
      b(-shelf / 2, .011, d / 2, w - shelf - .02, h - .022, .019, 0x9ab3bd, .008);
      for (const i of [0, 1]) b(-w * .281 + i * .056, h * .141, d / 2 + .011,
        i ? .015 : .048, h * .722, .004, 0xbdd1d6, 0, 0, -.247);
      b(0, .042, d / 2 + .012, .052, .016, .004, 0x637dfd);
      if (shelf) {
        b((w - shelf) / 2, 0, -d / 2, shelf, h, .02, OAK);
        b(w / 2, 0, 0, .015, h, d, IVORY);
        for (let i = 0; i < 4; i++) b((w - shelf) / 2, i * (h - .018) / 3, 0, shelf, .018, d, IVORY);
      }
    },
  },
  toilet: {
    build({ b, c, add, variant }) {
      const smart = variant === 'smart';
      const body = new THREE.CylinderGeometry(.193, .144, .358, 36).scale(1, 1, 1.54);
      add(body, 0, .19, .016, IVORY);
      b(0, .024, -.162, .319, .348, .244, WHITE, .056);
      b(0, .366, -.209, .37, .091, .204, WHITE, .043);
      add(new THREE.CylinderGeometry(.197, .189, .052, 40).scale(1, 1, 1.41), 0, .387, .049, SILVER);
      if (smart) {
        add(new THREE.CylinderGeometry(.193, .197, .039, 40).scale(1, 1, 1.455), 0, .427, .048, WHITE);
        b(0, .457, -.246, .082, .003, .018, GREY, .001);
      } else {
        add(new THREE.CylinderGeometry(.141, .123, .013, 36).scale(1, 1, 1.413), 0, .414, .061, 0x94a9b6);
        add(new THREE.TorusGeometry(.167, .032, 10, 40).rotateX(Math.PI / 2).scale(1, .517, 1.354),
          0, .423, .055, WHITE);
        b(0, .445, -.174, .376, .448, .041, WHITE, .02, -.112);
        for (const i of SIGNS) c(i * .133, .746, -.168, .016, .018, STONE, Math.PI / 2);
        // 门窗传感器 2 的磁铁跟随盖板，主件固定在后座。
        b(.131, .49, -.145, .014, .035, .012, 0xe5e6e8, .004, -.112);
        b(.131, .457, -.221, .025, .014, .035, 0xe5e6e8, .004);
        c(.137, .471, -.231, .0015, .001, STEEL);
      }
    },
  },
  shower: {
    landmark: true,
    build(kit) {
      const { b, c, add, variant } = kit;
      if (variant === 'hand') return handShower(kit);
      const rain = variant === 'rain';
      c(0, .915, .049, .017, rain ? 1.209 : 1.048, INK);
      c(0, .927, .07, .033, .317, GREY, 0, Math.PI / 2);
      for (const i of SIGNS) c(i * .119, .926, .028, .03, .056, SILVER, Math.PI / 2);
      if (rain) {
        b(0, 2.096, .235, .027, .032, .409, STEEL, .011);
        b(0, 2.025, .403, .236, .036, .19, INK, .016);
        b(0, 2.019, .403, .206, .012, .16, GREY);
      } else b(0, .882, .101, .33, .036, .174, WHITE, .013);
      const y = rain ? 1.474 : 1.968;
      b(.064, y - .194, .1, .029, .231, .041, GREY, .012, .33);
      b(.064, y, .144, .104, .161, .036, INK, .017, .477);
      b(.064, y + .009, .159, .082, .135, .016, STEEL, .006, .477);
      const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-.08, .917, .079),
        new THREE.Vector3(-.103, .546, .116), new THREE.Vector3(.014, .449, .172),
        new THREE.Vector3(.159, .623, .184), new THREE.Vector3(.064, y - .172, .072)]);
      add(new THREE.TubeGeometry(path, 26, .009, 6, false), 0, 0, 0, BLACK);
      b(-.233, .006, .338, .103, .009, .103, STEEL, .004);
      for (let i = -2; i <= 2; i++) b(-.233, .016, .338 + i * .017, .081, .001, .008, GREY);
    },
  },
  showerRail: {
    defaults: { width: 1170, depth: 50, height: 2090 },
    fade: true,
    build({ b, c, w }) {
      c(0, 2.024, 0, .011, w, STEEL, 0, Math.PI / 2);
      b(0, 0, 0, w, .032, .045, GREY);
      for (let i = 0; i < 9; i++) {
        const x = w / 2 - .037 * (i + 1);
        b(x, .064, (i % 2) * .021, .042, 1.928, .026, i % 2 ? 0xe5decf : WHITE, .009);
        c(x, 1.987, .01, .006, .046, STEEL);
        b(x, .584, .03, .041, .041, .008, 0x92babe);
      }
    },
  },
  threshold: {
    landmark: true,
    build({ b, w }) { b(0, 0, 0, w, .024, .041, 0x554e4d); },
  },
  bathMat: {
    build({ b, w, d }) {
      const nx = Math.max(1, Math.round(w / .292)), nz = Math.max(1, Math.round(d / .292));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        b(w * ((i + .5) / nx - .5), .003, d * ((j + .5) / nz - .5), w / nx - .003, .013, d / nz - .003,
          (i + j) % 2 ? 0xa2a3a3 : IVORY);
      }
    },
  },
  glassDoor: {
    defaults: { width: 820, depth: 40, height: 2090 },
    fade: true,
    build({ b, w, h, variant }) {
      const matte = variant === 'matte';
      b(0, .022, 0, w - .048, h - .043, .015, matte ? 0xc7c5bd : 0xdfe6ed);
      for (const i of SIGNS) {
        b(i * (w / 2 - .015), 0, 0, .03, h, .045, BLACK);
        b(0, (i + 1) * (h - .025) / 2, 0, w, .025, .045, BLACK);
        b(-w * .379, .978, i * .037, .164, .021, .043, INK);
      }
    },
  },
});

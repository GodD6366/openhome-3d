import * as THREE from 'three';

import { BLACK, GREY, INK, IVORY, OAK, SIGNS, SILVER, STEEL, STONE, WHITE, defineModels } from './kit.js';

const FLAX = 0xe1d9c8, SEAM = 0xbcb09d;
const LINENS = {
  mist: { cloth: 0x8fa9bf, edge: 0xe9ddc9, trim: 0xfff9ee, pillow: 0xfffbf4, seam: 0xc1cdd4 },
  sage: { cloth: 0x97a277, edge: 0x667b51, trim: 0xbac69f, pillow: 0xb5bf98, seam: 0x667b51 },
};

/** 床头朝局部 -Z。床架、床垫和棉被共享外宽与长度。 */
export const bedroom = defineModels({
  bed: {
    landmark: true,
    defaults: { width: 1800, depth: 2150, height: 1080 },
    build({ b, c, w, d, variant, add }) {
      const arched = variant === 'mist' || variant === 'rose';
      const { cloth, edge, trim, pillow, seam } = arched ? LINENS.mist : LINENS.sage;
      const back = -d / 2;
      for (const i of SIGNS) for (const j of SIGNS) c((w / 2 - .1) * i, 0, (d / 2 - .13) * j, .035, .12, GREY);
      b(0, .065, 0, w, .24, d, FLAX, .065);
      b(0, .292, .064, w - .057, .223, d - .16, IVORY, .055);
      b(0, .435, .064, w - .05, .087, d - .156, cloth, .035);
      if (arched) {
        const profile = new THREE.Shape();
        const r = w * .49;
        profile.moveTo(-r, .22);
        profile.lineTo(-r, .76);
        profile.bezierCurveTo(-r, 1.36, r, 1.36, r, .76);
        profile.lineTo(r, .22);
        profile.closePath();
        add(new THREE.ExtrudeGeometry(profile, { depth: .103, bevelSegments: 4, bevelThickness: .029,
          bevelSize: .027, curveSegments: 24 }), 0, 0, back + .025, IVORY);
        b(0, .797, back + .16, w * .36, .019, .018, 0x65504a);
        for (const i of SIGNS) c(w * .18 * i, .788, back + .162, .023, .04, 0x574840, Math.PI / 2);
      } else {
        b(0, .18, back + .068, w, .82, .14, FLAX, .066);
        for (const i of SIGNS) {
          b(w * .248 * i, .64, back + .111, w * .493, .376, .186, 0xe9e5ca, .086, -.12);
          b(w * .248 * i, .46, back + .12, w * .493, .198, .14, 0xdddcc5, .056);
        }
      }
      for (const i of SIGNS) {
        const px = i * w * .224;
        b(px, .512, back + .444, w * .42, .146, .385, pillow, .072, .13, i * .035);
        b(px, .54, back + .452, w * .427, .022, .39, seam, .01, .13, i * .035);
      }
      // 在圆角被面叠加微小起伏，避免细密纹理影响远距离显示。
      const blanket = new THREE.BoxGeometry(w - .038, .087, Math.max(.08, d - .757), 32, 2, 23);
      const p = blanket.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        const drop = .097 * Math.pow(2 * x / Math.max(.01, w - .038), 12);
        p.setY(i, p.getY(i) - drop + .008 * Math.sin(18 * x - 3 * z) + .005 * Math.cos(15 * z + 8 * x));
      }
      blanket.computeVertexNormals();
      add(blanket, 0, .553, .362, cloth);
      b(0, .564, back + .83, w - .058, .09, .231, edge, .043);
      b(0, .601, back + .91, w - .074, .025, .031, trim, .01);
    },
  },
  bedRail: {
    defaults: { width: 2000, depth: 40, height: 700 },
    fade: true,
    build({ b, w, h }) {
      for (const i of SIGNS) {
        b(i * (w - .036) / 2, 0, 0, .036, h, .045, IVORY, .009);
        b(i * (w - .036) / 2, h - .13, 0, .055, .093, .06, 0xd8c2ac, .013);
      }
      for (const y of [.13, h - .055]) b(0, y, 0, w, .05, .048, IVORY, .015);
      for (let i = 0; i < 7; i++) b(0, .19 + i * (h - .28) / 7, 0, w - .04, .027, .012, 0xe1d2c5);
    },
  },
  wardrobe: {
    defaults: { width: 1800, depth: 600, height: 2400 },
    fade: true,
    build({ b, w, h, d, variant }) {
      if (h < .7 || w < .12) {
        b(0, 0, 0, w, h, d, IVORY, .004);
        return;
      }
      const n = Math.max(1, Math.round(w / .48));
      b(0, 0, -.02, w, h, d - .04, SEAM);
      for (let i = 0; i < n; i++) {
        const x = (i + .5) * w / n - w / 2;
        for (const [y, height] of [[.056, .596], [.668, h - .679]]) {
          b(x, y, d / 2 - .019, w / n - .007, height, .038, variant === 'warm' ? FLAX : IVORY, .004);
        }
        b(x, .653, d / 2 - .024, w / n - .009, .012, .02, GREY);
      }
    },
  },
  niche: {
    defaults: { width: 760, depth: 600, height: 2400 },
    fade: true,
    build({ b, add, w, h, d, variant }) {
      const house = variant === 'house';
      const pink = 0xdb9b9d;
      const floor = .78, top = house ? 1.66 : 1.68;
      const front = d / 2;
      b(0, .015, -d / 2 + .02, w, h - .015, .04, house ? 0xad656c : 0x84604a);
      for (const side of SIGNS) b(side * (w / 2 - .014), .01, 0, .028, h - .01, d, IVORY);
      b(0, .012, 0, w, floor - .012, d, IVORY);
      b(0, top, 0, w, h - top, d, IVORY);
      b(0, .35, front, w - .02, .01, .01, SEAM);
      for (const y of [floor, floor + .37]) b(0, y, 0, w - .056, .031, d, house ? pink : OAK);
      if (house) {
        for (const side of SIGNS) {
          const gable = new THREE.Shape();
          gable.moveTo(0, top);
          gable.lineTo(side * w / 2, top);
          gable.lineTo(side * w / 2, top - .32);
          gable.closePath();
          add(new THREE.ExtrudeGeometry(gable, { depth: d, bevelEnabled: false }), 0, 0, -front, IVORY);
          b(side * (w / 2 - .039), floor, 0, .024, .593, d, pink);
        }
        b(0, floor + .031, .066, w * .69, .167, d * .56, 0xf9d1d2, .012);
      } else {
        b(0, floor + .62, 0, w - .05, .034, d, OAK);
      }
    },
  },
  portal: {
    defaults: { width: 2400, depth: 110, height: 2440 },
    fade: true,
    build({ b, w, h, d }) {
      for (const side of SIGNS) b(side * (w - .046) / 2, 0, 0, .046, h, d, INK, .004);
      b(0, h - .087, 0, w, .087, d, INK, .005);
      b(0, h - .01, 0, w, .046, d + .034, IVORY, .006);
    },
  },
  windowFrame: {
    defaults: { width: 2400, depth: 88, height: 2250 },
    fade: true,
    build({ b, w, h, variant }) {
      const n = variant === 'frosted' ? 1 : 3;
      for (const i of SIGNS) b(0, (i + 1) * (h - .042) / 2, 0, w, .042, .086, INK);
      for (let i = 0; i <= n; i++) b(w * (i / n - .5), 0, 0, .039, h, .088, INK);
      if (n === 3) {
        for (const i of SIGNS) {
          b(w * i / 3, h * .51, 0, w / 3, .042, .087, INK);
          b(w * i * .19, h * .58, .048, .02, .131, .036, BLACK);
        }
      } else {
        for (let i = 1; i < 13; i++) b(0, i * h / 13, .022, w - .056, h * .029, .035, SILVER, 0, -.19);
      }
      b(0, 0, .039, w + .036, .04, .166, STONE, .009);
    },
  },
  tvStand: {
    defaults: { width: 1230, depth: 390, height: 1550 },
    fade: true,
    build({ b, w, c }) {
      b(0, .022, 0, .702, .039, .39, INK, .017);
      for (const i of SIGNS) {
        c(i * .307, 0, .12, .035, .03, GREY);
        b(i * .09, .053, -.058, .034, 1.238, .044, STEEL);
      }
      b(0, .574, .087, .449, .034, .32, WHITE, .013);
      b(0, .86, 0, w, w * .5625, .057, BLACK, .012);
      b(0, .873, .03, w - .025, w * .5625 - .026, .006, 0x1e2d3b);
      b(.09, .86, .034, .019, .004, .005, SILVER);
    },
  },
  stool: {
    defaults: { width: 385, depth: 340, height: 450 },
    build({ b, w, d }) {
      b(0, .017, 0, w, .198, d, 0xd18a91, .068);
      b(0, .196, 0, w, .073, d, 0xe9b3b9, .035);
      b(0, .134, -d * .39, w, .314, .105, 0xe2a8ae, .052, -.11);
    },
  },
  planter: {
    build({ c, add }) {
      add(new THREE.CylinderGeometry(.127, .094, .205, 20), 0, .105, 0, IVORY);
      c(0, .197, 0, .116, .012, 0x715038);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        const leaf = new THREE.SphereGeometry(1, 8, 6).scale(.05, .19, .014);
        leaf.rotateZ(.25 + (i % 4) * .23).rotateY(a);
        add(leaf, -.074 * Math.cos(a), .303 + .052 * (i % 3), .074 * Math.sin(a), i % 2 ? 0x52835d : 0x86ac61);
      }
    },
  },
});

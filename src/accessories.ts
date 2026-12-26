import * as THREE from 'three';

import { controls, disc, shell } from './detail.ts';
import { BLACK, GREY, INK, SIGNS, SILVER, STEEL, WHITE, defineModels } from './kit.ts';

import type { ModelKit } from './kit.ts';

/** 插座的设备版本决定外壳和插孔，不替换它供电的电器。 */
function smartPlug(kit: ModelKit) {
  const { b, variant } = kit;
  const narrow = variant === 'four', rounded = variant === 'wifi' || variant === 'gateway';
  const w = narrow ? .044 : .052, h = narrow ? .056 : .065;
  b(0, 0, 0, w, h, .033, 0xf6f6f6, .009);
  for (const s of SIGNS) {
    const x = s * .007;
    b(x, h * .57, .0166, .0026, .009, .001, GREY);
    b(x, h * .27, .0166, .0026, .009, .001, GREY, 0, 0, -s * .51);
    b(x, h * .3, -.025, .0016, .006, .018, STEEL, 0, 0, -s * .51);
    if (rounded) disc(kit, x * 1.35, h * .65, .0167, .0034, STEEL, .0006);
  }
  b(0, h * .56, .0166, .0023, .008, .001, GREY);
  b(0, h * .58, -.026, .0015, .006, .02, STEEL);
  disc(kit, 0, .004, .0166, .0008, 0x529bc8, .0007);
  b(w / 2, h * .66, 0, .002, variant === 'two' ? .013 : .008, .006, SILVER, .001);
}

export const accessories = defineModels({
  smartPlug: { build: smartPlug },
  meshRouter: {
    build({ b, c, variant }) {
      const main = variant === 'main';
      const w = main ? .223 : .086, h = main ? .088 : .086;
      b(0, 0, 0, w, h, .036, 0xf0f1f2, .006);
      c(0, h, 0, .006, .0006, 0x8cd4fb);
      c(0, h + .0006, 0, .005, .0003, WHITE);
      b(0, h / 2, .018, .022, .0025, .001, STEEL);
      if (main) for (let i = -2; i <= 2; i++) {
        b(i * .022, .033, -.018, .017, .015, .002, STEEL);
        b(i * .022, .034, -.019, .014, .011, .002, INK);
        b(i * .022, .045, -.019, .007, .002, .001, BLACK);
      }
    },
  },
  waterUnit: {
    build(kit) {
      shell(kit, .165, .41, .423, .024, 0, 0xf5f5f6, .012);
      kit.b(0, .082, .211, .153, .315, .008, 0xd8d9dd, .004);
      kit.b(0, .038, .212, .017, .016, .002, STEEL);
      for (const i of [-1, 0, 1]) disc(kit, .044 * i, .057, -.218, .011, STEEL, .024);
    },
  },
  vacuum: {
    build(kit) {
      const { b, c } = kit;
      // 基站底部留出回充凹槽，前方露出机器人和坡道。
      shell(kit, .405, .02, .47, .03, 0, 0xd8dadf);
      shell(kit, .405, .55, .155, .029, .018, 0xe6e6e9, .005, 0, -.157);
      for (const s of SIGNS) b(.191 * s, .015, -.016, .022, .156, .17, WHITE, .009);
      shell(kit, .405, .147, .328, .032, .16, 0xebebed, .004, 0, -.071);
      shell(kit, .405, .264, .328, .032, .309, WHITE, .007, 0, -.071);
      shell(kit, .396, .011, .317, .031, .574, SILVER, .002, 0, -.071);
      b(0, .454, .093, .014, .014, .002, SILVER);
      c(0, .023, .096, .17, .025, GREY);
      c(0, .048, .096, .175, .069, WHITE);
      c(0, .117, .096, .162, .003, 0xe8e8ea);
      c(0, .12, .152, .041, .008, INK);
      c(0, .128, .152, .034, .002, STEEL);
      b(0, .054, .268, .111, .052, .012, BLACK, .006);
      for (const s of SIGNS) disc(kit, s * .033, .08, .275, .011, 0x363741);
      disc(kit, 0, .08, .275, .007, GREY);
    },
  },
  safe: {
    build(kit) {
      const { b } = kit;
      b(0, 0, 0, .4, .3, .3, 0x38383b, .016);
      b(0, .02, .15, .36, .26, .004, BLACK, .002);
      b(0, .024, .153, .352, .252, .004, 0x414145, .002);
      b(.023, .113, .157, .175, .074, .008, 0x28282a, .004);
      for (let i = -1; i <= 1; i++) controls(kit, .022, .15 + i * .019, .162, 4, .013);
      disc(kit, .084, .15, .162, .021, STEEL);
      disc(kit, .084, .15, .164, .018, BLACK);
    },
  },
  labelPrinter: {
    build(kit) {
      shell(kit, .088, .032, .089, .024, 0, 0xe6e6e9, .004);
      shell(kit, .088, .019, .089, .024, .033, WHITE, .005);
      kit.b(0, .027, .044, .047, .004, .002, GREY);
      kit.b(0, .028, .052, .039, .001, .018, WHITE);
      kit.c(0, .052, 0, .005, .001, SILVER);
    },
  },
  thermometer: {
    build({ b, variant }) {
      const mini = variant === 'mini', w = mini ? .053 : .08, h = mini ? .045 : .07;
      b(0, 0, 0, w, h, .014, WHITE, .005);
      b(0, .004, .007, w - .008, h - .008, .002, 0xa3a7a1, .001);
      b(w / 2, h * .39, 0, .001, .011, .005, SILVER);
      // LCD 未绑定读数时保留分段与单位，不写死温湿度。
      for (const s of SIGNS) {
        b(s * w * .114, h * .606, .008, w * .146, h * .04, .0005, GREY);
        b(s * w * .191, h * .267, .008, w * .084, h * .023, .0005, GREY);
      }
      b(w * .261, h * .704, .008, .0014, .0014, .0006, INK);
      for (const s of SIGNS) b(w * .34, h * (.64 + s * .044), .008, .003, .0007, .0005, GREY);
      b(w * .34 - .0015, h * .596, .008, .0007, h * .1, .0005, GREY);
    },
  },
  massager: {
    build(kit) {
      const { add, b, c, variant } = kit;
      if (variant === 'neck') {
        const pad = new THREE.TorusGeometry(.108, .048, 18, 56, Math.PI * 1.75);
        add(pad.rotateZ(Math.PI * .625).rotateX(Math.PI / 2).scale(.96, .87, 1), 0, .043, 0, 0x37373a);
        for (const s of SIGNS) {
          add(new THREE.SphereGeometry(.047, 18, 12).scale(.96, .87, 1), s * .0397, .043, .1, 0x37373a);
        }
        b(0, .031, .144, .147, .02, .008, INK, .004);
        b(.032, .029, .149, .037, .024, .012, BLACK, .004);
      } else {
        b(0, 0, 0, .26, .178, .083, 0x353537, .041);
        b(0, .007, .044, .239, .163, .047, GREY, .023);
        for (const x of SIGNS) for (const y of SIGNS)
          add(new THREE.SphereGeometry(.034, 16, 10).scale(1, 1, .66), x * .061, .089 + y * .033, .052, GREY);
        for (let i = -1; i <= 1; i++) c(-.13, .087 + .022 * i, 0, .008, .003, STEEL, 0, Math.PI / 2);
      }
    },
  },
  motionSensor: {
    build({ c, add }) {
      c(0, 0, 0, .014, .004, WHITE);
      add(new THREE.CylinderGeometry(.004, .01, .019, 20), 0, .013, 0, 0xe8e9eb);
      c(0, .022, 0, .015, .041, WHITE);
      c(0, .029, 0, .0154, .027, 0xd5d7db);
      c(0, .061, 0, .0155, .003, 0xf3f3f4);
    },
  },
  contactSensor: {
    build(kit) {
      kit.b(-.009, 0, 0, .025, .035, .012, WHITE, .003);
      kit.b(.013, 0, 0, .012, .035, .012, WHITE, .003);
      disc(kit, -.014, .03, .006, .0012, SILVER, .0005);
    },
  },
});

import * as THREE from 'three';

import { controls, disc, face, shell } from './detail.ts';
import { BLACK, GREY, INK, SIGNS, SILVER, STEEL, WHITE, defineModels, parts } from './kit.ts';

import type { ModelKit } from './kit.ts';

/** 插座的设备版本决定外壳和插孔，不替换它供电的电器。 */
function smartPlug(kit: ModelKit) {
  const { b, variant } = kit;
  const narrow = variant === 'four', rounded = variant === 'wifi' || variant === 'gateway' || variant === 'two';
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

/** 腰靠按横截面逐圈放样，按摩头的起伏在织物下连续过渡。 */
function lumbar(kit: ModelKit) {
  const { add, b, c } = kit;
  const count = 48, mid = .1405;
  function surface(x: number, y: number) {
    const distance = (Math.abs(x) - .073) ** 2 + (Math.abs(y - .024) - .034) ** 2;
    return .052 - .006 * ((x / .144) ** 4 + (y / .1152) ** 4) + .009 * Math.exp(-distance / .00053);
  }
  function pad(profile: number[][], color: number, fabric: boolean) {
    const xyz: number[] = [], indices: number[] = [];
    for (const [a, h, z] of profile) {
      for (let i = 0; i < count; i++) {
        const angle = i * 2 * Math.PI / count;
        const u = Math.cos(angle), v = Math.sin(angle);
        const scale = (u ** 4 + v ** 4) ** -.25;
        const x = a * u * scale, y = h * v * scale;
        const n = xyz.length / 3, next = i === count - 1 ? n + 1 - count : n + 1;
        xyz.push(x, y, fabric && z > .04 ? surface(x, y) : z);
        if (n >= count) indices.push(n - count, n, next, n - count, next, next - count);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(geo, 0, mid, 0, color, fabric ? (x, y, z) =>
      .78 + .19 * Math.min(1, z / .05) + .055 * Math.sin(x * 830) * Math.cos(y * 760) : undefined);
  }
  pad([[0,0,.02],[.151,.12,.02],[.165,.134,.014],[.172,.14,.001],[.172,.1405,-.025],
    [.165,.134,-.046],[.143,.115,-.058],[0,0,-.061]], 0x52565c, false);
  const front = Array.from({ length: 13 }, (_, i) => [i * .012, i * .0096, .052]);
  pad([...front,[.15,.121,.04],[.154,.125,.029],[.154,.125,.019],[.15,.121,.014]], 0x696d74, true);
  // 网布孔沿同一曲面错排，仅生成面向外侧的小三角形。
  const weave: number[] = [];
  for (let row = -16; row <= 16; row++) {
    for (let col = -20; col <= 20; col++) {
      const x = (col + row % 2 * .5) * .007, y = row * .007;
      if ((x / .142) ** 4 + (y / .113) ** 4 > 1) continue;
      for (const [u,v] of [[-.0017,-.001],[.0017,-.001],[0,.002]])
        weave.push(x + u, y + v, surface(x + u, y + v) + .001);
    }
  }
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute('position', new THREE.Float32BufferAttribute(weave, 3));
  cloth.computeVertexNormals();
  add(cloth, 0, mid, 0, 0x3b3f47);
  // 侧面长条按键区和独立旋钮。
  b(-.171, mid - .051, -.012, .004, .102, .031, 0x323439);
  for (const s of SIGNS) c(-.171, mid + s * .051 - .002, -.012, .0155, .004, 0x323439, 0, Math.PI / 2);
  for (const y of [-.044, -.019, .005, .037]) {
    const r = y > .03 ? .012 : .0075;
    c(-.174, mid + y - .002, -.012, r, .004, STEEL, 0, Math.PI / 2);
    c(-.176, mid + y - .001, -.012, r * .75, .002, GREY, 0, Math.PI / 2);
  }
}

/** 两种 LCD 共用七段笔画。温度、湿度分别处理缺测值。 */
function readings(mini: boolean, temperature?: number, humidity?: number) {
  const { box, build } = parts();
  const w = mini ? .053 : .08, h = mini ? .045 : .07;
  const ink = 0x232721;
  const masks = [63,6,91,79,102,109,125,7,127,111];
  function digits(value: string, right: number, center: number, height: number) {
    const unit = height / 4;
    let x = right;
    for (const char of [...value].reverse()) {
      if (char === '.') {
        box(x - unit * .57, center - unit * 2, .0083, unit * .55, unit * .55, .0002, ink);
        x -= unit * 1.17;
        continue;
      }
      const mask = char === '-' ? 64 : masks[Number(char)];
      x -= unit;
      [[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]].forEach(([u,v], i) => {
        if (!(mask & (1 << i))) return;
        const dy = u ? 1.76 : .37;
        box(x + u * unit, center + (v - dy / 2) * unit, .0083, (u ? .37 : 1.8) * unit, dy * unit, .0002, ink);
      });
      x -= 1.78 * unit;
    }
  }
  const t = temperature != null && Math.abs(temperature) < 99.95 ? temperature.toFixed(1) : '--.-';
  const rh = humidity != null && humidity >= 0 && humidity <= 100 ? String(Math.round(humidity)) : '--';
  digits(t, w * .201, h * .577, h * (t.length > 4 ? .215 : .268));
  digits(rh, w * .286, h * (mini ? .268 : .215), h * (mini && rh.length < 3 ? .135 : .096));
  return build();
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
      if (main) for (const s of SIGNS) {
        for (let i = -3; i <= 3; i++) b(s * w / 2, .013, i * .003, .0006, .062, .0011, 0xa7a9b0);
      }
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
      for (const s of SIGNS) {
        b(s * .143, .02, .17, .006, .001, .123, 0xb2b5bd);
        b(s * .116, .02, .17, .002, .001, .123, SILVER);
      }
      c(0, .023, .096, .17, .025, GREY);
      c(0, .048, .096, .175, .069, WHITE);
      c(0, .117, .096, .162, .003, 0xe8e8ea);
      face(kit, 0, .081, .272, .119, .055, .007, .015, 0x28292b);
      shell(kit, .079, .009, .098, .037, .12, 0x35363b, .001, 0, .141);
      c(0, .128, .152, .034, .002, STEEL);
      face(kit, 0, .081, .275, .107, .043, .003, .011, BLACK);
      for (const s of SIGNS) disc(kit, s * .033, .08, .277, .011, 0x363741);
      disc(kit, 0, .08, .277, .007, GREY);
    },
  },
  safe: {
    build(kit) {
      const { b } = kit;
      b(0, 0, 0, .4, .3, .3, 0x38383b, .016);
      b(0, .02, .15, .36, .26, .004, BLACK, .002);
      b(0, .024, .153, .352, .252, .004, 0x414145, .002);
      face(kit, .023, .15, .157, .19, .074, .008, .037, 0x28282a);
      face(kit, -.142, .24, .156, .013, .012, .001, .003, 0x24252a);
      for (let i = -1; i <= 1; i++) controls(kit, .022, .15 + i * .019, .162, 4, .013);
      disc(kit, .084, .15, .162, .021, STEEL);
      disc(kit, .084, .15, .164, .018, BLACK);
    },
  },
  labelPrinter: {
    build(kit) {
      shell(kit, .088, .032, .089, .031, 0, 0xeeedef, .009);
      shell(kit, .088, .019, .089, .031, .033, WHITE, .008);
      kit.b(0, .027, .044, .047, .004, .002, GREY);
      kit.b(0, .028, .052, .039, .001, .018, WHITE);
      kit.add(new THREE.TorusGeometry(.003, .00055, 4, 16, Math.PI).rotateX(Math.PI / 2), 0, .0523, 0, SILVER);
      for (const s of SIGNS) kit.b(s * .0016, .052, -.001, .004, .0006, .0009, SILVER);
    },
  },
  thermometer: {
    build(kit) {
      const { b, variant } = kit;
      const mini = variant === 'mini', w = mini ? .053 : .08, h = mini ? .045 : .07;
      face(kit, 0, h / 2, 0, w, h, .014, .005, 0xf6f6f5);
      face(kit, 0, h / 2, .0071, w * .85, h * .83, .001, .0025, 0xcdd0cc);
      face(kit, 0, h / 2, .0078, w * .81, h * .78, .0006, .002, 0xa9afa4);
      b(w / 2, h * .39, 0, .001, .011, .005, SILVER);
      const ink = 0x30352f;
      const y = h * (mini ? .268 : .215);
      const icon = mini ? -.14 : .256, row = mini ? .268 : .811;
      for (const s of SIGNS) {
        b(w * .334, h * (.66 + s * .047), .0083, w * .057, .0006, .0002, ink);
        b(w * (.343 + s * .023), y - s * h * .03, .0083, .0008, .0008, .0002, ink);
        for (const i of SIGNS)
          b(w * (icon + s * .061 + i * .011), h * (row + .008), .0083, .00055, .0016, .0002, ink, 0, 0, i * .73);
        b(w * (icon + s * .12), h * (row - .04), .0083, .0006, h * .083, .0002, ink);
      }
      b(w * icon, h * (row - .027), .0083, w * .058, .00065, .0002, ink);
      b(w * .304, h * .613, .0083, .0006, h * .094, .0002, ink);
      b(w * .27, h * .67, .0083, .001, .001, .0002, ink);
      b(w * .343, y - .0018, .0083, .00055, .004, .0002, ink, 0, 0, -.56);
      if (!mini) {
        // 无时钟数据时保留日期和时间的位置。
        for (const i of [-3, -2, -1, 0]) b(w * (.05 + i * .107), y, .0083, .004, .0009, .0002, ink);
        for (const s of SIGNS) b(0, y + s * .0015, .0083, .0007, .0007, .0002, ink);
      }
    },
    attach(mesh, { variant }) {
      const mini = variant === 'mini';
      const screen = new THREE.Mesh(readings(mini), mesh.material);
      screen.userData.mini = mini;
      mesh.add(screen);
    },
    sync(mesh, { temperature, humidity }) {
      const screen = mesh.children[0] as THREE.Mesh<THREE.BufferGeometry>;
      const last = screen.userData;
      if (Object.is(last.temperature, temperature) && Object.is(last.humidity, humidity)) return;
      last.temperature = temperature;
      last.humidity = humidity;
      screen.geometry.dispose();
      screen.geometry = readings(last.mini, temperature, humidity);
    },
  },
  massager: {
    build(kit) {
      const { add, b, variant } = kit;
      if (variant === 'neck') {
        const pad = new THREE.TorusGeometry(.108, .048, 18, 56, Math.PI * 1.75);
        add(pad.rotateZ(Math.PI * .625).rotateX(Math.PI / 2).scale(.96, .87, 1), 0, .043, 0, 0x37373a);
        for (const s of SIGNS) {
          add(new THREE.SphereGeometry(.047, 18, 12).scale(.96, .87, 1), s * .0397, .043, .1, 0x37373a);
        }
        // 束带从两侧沿枕体外缘绕至前方插扣。
        const strap = new THREE.CylinderGeometry(.159, .159, .023, 48, 1, true, -1.94, 3.88);
        add(strap.scale(.96, 1, .99), 0, .043, 0, 0x25252a);
        b(.014, .029, .156, .042, .028, .011, 0x1f2025, .003);
        b(.014, .033, .162, .013, .02, .003, GREY);
      } else lumbar(kit);
    },
  },
  motionSensor: {
    build({ c, add }) {
      c(0, 0, 0, .014, .004, WHITE);
      add(new THREE.CylinderGeometry(.004, .01, .019, 20), 0, .013, 0, 0xe8e9eb);
      c(0, .021, 0, .003, .004, STEEL);
      c(0, .024, 0, .0155, .005, WHITE);
      // 菲涅尔窗只覆盖正面，两侧与背面保留白色壳体。
      c(0, .029, 0, .0142, .028, 0xe4e6e9);
      add(new THREE.CylinderGeometry(.0155, .0155, .028, 24, 1, true, 1.12, 2 * Math.PI - 2.24),
        0, .043, 0, WHITE);
      for (const s of SIGNS) c(s * .0133, .029, .0065, .00085, .028, WHITE);
      c(0, .057, 0, .0155, .004, WHITE);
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

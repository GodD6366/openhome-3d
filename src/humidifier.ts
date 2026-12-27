import * as THREE from 'three';

import { shell } from './detail.ts';
import { SIGNS, parts } from './kit.ts';

import type { ModelDefinition, ModelKit } from './kit.ts';

export const MAX_SIZE = { width: 330, depth: 330, height: 850 };
const WHITE = 0xf4f4f3, ALLOY = 0xb7b9bb;
const HALF = .165, RADIUS = .028, EDGE = HALF - RADIUS;
const TANK = .18, DECK = .72, LID = .85;

function rounded(width: number, bottom: number, top: number, r: number) {
  const points: THREE.Vector2[] = [];
  for (let corner = 0; corner < 4; corner++) {
    const x = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - r);
    const y = corner < 2 ? top - r : bottom + r;
    for (let i = 0; i <= 6; i++) {
      const a = (corner + i / 6) * Math.PI / 2;
      points.push(new THREE.Vector2(x + Math.cos(a) * r, y + Math.sin(a) * r));
    }
  }
  return points;
}

/** 四面都有开口。外框和内框之间逐段连接，让下沿斜面和侧壁具有真实深度。 */
function surround({ add }: ModelKit, base: boolean) {
  const low = base ? .009 : .662, high = base ? TANK : LID;
  const finish = base ? 0xd3d4d5 : WHITE;
  const face = new THREE.Shape([
    new THREE.Vector2(-EDGE, low), new THREE.Vector2(EDGE, low),
    new THREE.Vector2(EDGE, high), new THREE.Vector2(-EDGE, high),
  ]);
  const outer = base ? rounded(.256, .035, .168, .017) : rounded(.266, .683, .817, .019);
  const inner = base ? rounded(.241, .051, .16, .012) : rounded(.252, DECK, .806, .013);
  const depth = base ? .025 : .021;
  face.holes.push(new THREE.Path(outer));
  const xyz: number[] = [];
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const a = outer[i], b = outer[j], c = inner[j], d = inner[i];
    xyz.push(a.x,a.y,0, b.x,b.y,0, c.x,c.y,-depth, a.x,a.y,0, c.x,c.y,-depth, d.x,d.y,-depth);
  }
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const place = (geo: THREE.BufferGeometry, color: number) =>
      add(geo.translate(0, 0, HALF).rotateY(angle), 0, 0, 0, color);
    place(new THREE.ShapeGeometry(face), finish);
    const rim = new THREE.BufferGeometry();
    rim.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    rim.computeVertexNormals();
    place(rim, base ? 0xb2b6bc : 0xeeeeed);
    const corner = new THREE.CylinderGeometry(RADIUS, RADIUS, high - low, 12, 1, true, 0, Math.PI / 2);
    add(corner.translate(EDGE, 0, EDGE).rotateY(angle), 0, (low + high) / 2, 0, finish);
    if (!base) {
      // 透过相邻两面能看到立柱内侧。
      const back = new THREE.Shape(rounded(.288, low, high, .001));
      back.holes.push(new THREE.Path(inner));
      place(new THREE.ShapeGeometry(back).rotateY(Math.PI).translate(0, 0, -depth), 0xbbbec2);
    }
  }
}

function intake({ add, b }: ModelKit) {
  // 两侧交错的冲孔只生成表面三角形，正面保留整块白面板。
  const xyz: number[] = [];
  for (const side of SIGNS) {
    for (let row = 0; row < 46; row++) {
      for (let col = 0; col < 33; col++) {
        const z = (col - 16 + (row % 2) * .5) * .008;
        const y = .197 + row * .007;
        const r = .0026 - Math.max(0, row - 37) * .00017;
        for (const [u,v] of [[0,-1],[1,0],[0,1],[0,1],[-1,0],[0,-1]]) {
          xyz.push(side * (HALF + .0003), y + v * r, z - side * u * r);
        }
      }
    }
    b(side * HALF, TANK, .132, .0006, LID - TANK, .0009, 0xbabbbb);
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  mesh.computeVertexNormals();
  add(mesh, 0, 0, 0, 0x797b7d);
  // 右侧铭牌与标贴。
  b(HALF, .552, .096, .0008, .087, .043, 0xe2e3e3);
  for (const y of [.562, .63]) b(HALF + .0005, y, .096, .0004, .008, .043, 0x486185);
  for (let i = 0; i < 6; i++) b(HALF + .0005, .574 + i * .008, .096, .0004, .0013, .033, 0x7d8186);
}

/** 四面窗口分别表现水箱内胆和滤芯，用顶点色模拟折光，保持单一不透明材质。 */
function reservoir(kit: ModelKit) {
  const { add, b } = kit;
  shell(kit, .285, .036, .285, .017, .015, 0xb9c0c8, .004);
  shell(kit, .284, .024, .284, .017, .156, 0xbfc6cc, .004);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const panel = new THREE.PlaneGeometry(.25, .11, 18, 2);
    add(panel.translate(0, .104, .114).rotateY(angle), 0, 0, 0, 0xbac6d3,
      (x,y,z) => .79 + .18 * Math.cos(77 * (i % 2 ? z : x) + y * 11) + .6 * y);
    add(new THREE.BoxGeometry(.237, .005, .013).translate(0, .12, .123).rotateY(angle), 0, 0, 0, 0x99a6b4);
    add(new THREE.CylinderGeometry(.034, .03, .102, 20).translate(0, .105, .102).rotateY(angle), 0, 0, 0, 0xa1b0c0);
    add(new THREE.BoxGeometry(.012, .093, .007).translate(0, .104, .135).rotateY(angle), 0, 0, 0, 0xc1cedb);
  }
  for (const x of SIGNS) for (const z of SIGNS) b(x * .123, .049, z * .123, .016, .11, .016, 0xb4bfcc);
}

function outlet({ add, c, b }: ModelKit) {
  // 向下收窄的导流锥和水平环形风栅。
  const cone = [[.066, DECK], [.073, .724], [.105, .776], [.123, .797], [.14, .806]];
  add(new THREE.LatheGeometry(cone.map(([x,y]) => new THREE.Vector2(x,y)), 64), 0, 0, 0, 0xe5e6e7);
  b(0, .662, 0, .288, DECK - .662, .288, 0xbdbec3);
  c(0, DECK, 0, .139, .001, 0x090a0d);
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    add(new THREE.BoxGeometry(.002, .004, .067).translate(0, 0, .104).rotateY(angle), 0, DECK + .002, 0, 0x48484c);
  }
  for (const r of [.073,.138]) add(new THREE.TorusGeometry(r, .0016, 5, 64).rotateX(Math.PI / 2), 0, DECK + .004, 0, 0x434347);
  add(new THREE.PlaneGeometry(.288, .288).rotateX(Math.PI / 2), 0, .806, 0, 0xc1c4c6);
}

/** 顶部注水盘采用旋转剖面，中心圆屏略高于盘底。 */
function basin({ add, c, b }: ModelKit) {
  const cover = new THREE.Shape(rounded(.33, -HALF, HALF, RADIUS));
  const hole = new THREE.Path();
  hole.absarc(0, 0, .144, 0, 2 * Math.PI, true);
  cover.holes.push(hole);
  add(new THREE.ShapeGeometry(cover, 48).rotateX(-Math.PI / 2), 0, LID, 0, 0xe3e4e4);
  const profile = [[.144,.85],[.14,.849],[.134,.845],[.096,.811],[.08,.805],[.067,.803],[.059,.803]];
  add(new THREE.LatheGeometry(profile.map(([x,y]) => new THREE.Vector2(x,y)), 96), 0, 0, 0, 0xd0d2d3);
  c(0, .8, 0, .062, .011, ALLOY);
  add(new THREE.CylinderGeometry(.063, .064, .006, 64), 0, .814, 0, 0x111114);
  add(new THREE.CylinderGeometry(.062, .063, .001, 64), 0, .8175, 0, 0x060708);
  c(0, LID, -.154, .0026, .0005, 0x232327);
  const print = 0x898b8c;
  for (let i = -2; i <= 2; i++) {
    const x = i * .036, z = Math.sqrt(.152 ** 2 - x * x);
    const icon = new THREE.TorusGeometry(.0035, .00045, 4, 18, i ? 2 * Math.PI : 5);
    add(icon.rotateZ(2.2).rotateX(-Math.PI / 2), x, LID + .0003, z, print);
    if (!i) b(x, LID, z - .0033, .0009, .0006, .0045, print);
    else if (i === -2) {
      for (let n = 0; n < 8; n++) {
        const a = n * Math.PI / 4;
        c(x + Math.cos(a) * .0054, LID, z + Math.sin(a) * .0054, .0006, .0004, print);
      }
    } else c(x, LID, z, .0011, .0006, print);
    b(x, LID, z + .008, .008, .0004, .001, print);
  }
}

function build(kit: ModelKit) {
  const { b, add } = kit;
  for (const x of SIGNS) for (const z of SIGNS) b(.115*x, 0, .115*z, .032, .012, .032, 0x39393a);
  shell(kit, .329, .009, .329, .028, .006, ALLOY, .002);
  reservoir(kit);
  surround(kit, true);
  shell(kit, .33, .482, .33, RADIUS, TANK, WHITE, .0001);
  intake(kit);
  surround(kit, false);
  outlet(kit);
  basin(kit);
  // 正面浅灰色米家标识。
  const mark = 0xaaaeb0;
  add(new THREE.TorusGeometry(.006, .001, 4, 18, Math.PI).rotateZ(Math.PI), 0, .263, .1653, mark);
  for (const s of SIGNS) {
    b(s * .006, .263, .1653, .002, .006, .0005, mark);
    b(s * .003, .266, .1653, .008, .002, .0005, mark, 0, 0, s * .37);
  }
}

/** 只在有有效读数时点亮数字，屏幕和主机共享材质。 */
function readout(humidity?: number) {
  const { add, box, build } = parts();
  const green = 0x27cc77;
  add(new THREE.TorusGeometry(.047, .00065, 5, 64).rotateX(Math.PI / 2), 0, 0, 0, 0x25ae68);
  if (humidity === undefined) return build();
  const masks = [0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
  const digits = String(humidity);
  for (let i = 0; i < digits.length; i++) {
    const mask = masks[Number(digits[i])];
    const x = (i - (digits.length - 1) / 2) * .016 - .003;
    const segments = [[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1],[0,0]];
    segments.forEach(([u,v], n) => {
      if (mask & (1 << n)) box(x + u * .005, 0, v * .005, u ? .0024 : .01, .0004, u ? .01 : .0024, green);
    });
  }
  const x = digits.length * .008 + .002;
  add(new THREE.BoxGeometry(.001, .0005, .009).rotateY(-.5), x, 0, .005, green);
  for (const s of SIGNS) add(new THREE.TorusGeometry(.001, .0004, 4, 9).rotateX(Math.PI / 2),
    x + s * .0025, 0, .005 + s * .0026, green);
  return build();
}

export const humidifier: ModelDefinition = {
  defaults: MAX_SIZE,
  build,
  attach(mesh, { w, h, d }) {
    mesh.scale.set(w / .33, h / LID, d / .33);
    const screen = new THREE.Mesh(readout(), mesh.material);
    screen.position.y = .819;
    mesh.add(screen);
  },
  sync(mesh, { powered, humidity }) {
    const screen = mesh.children[0] as THREE.Mesh<THREE.BufferGeometry>;
    screen.visible = powered !== false;
    const value = humidity !== undefined && humidity >= 0 && humidity <= 100 ? Math.round(humidity) : undefined;
    if (screen.userData.humidity === value) return;
    screen.userData.humidity = value;
    screen.geometry.dispose();
    screen.geometry = readout(value);
  },
};

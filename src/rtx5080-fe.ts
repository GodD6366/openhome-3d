import * as THREE from 'three';

import { STEEL } from './kit.ts';

import type { ModelKit } from './kit.ts';

export const RTX_5080_FE = { width: 304, height: 137, depth: 40 };
const FRAME = 0x9c9691, EDGE = 0xc4bfba, GRAPHITE = 0x3b3b3f, DARK = 0x18181b, VOID = 0x08090c;
const SIDES = [-1, 1];
const FAN = 90.4;
const HALF = Math.PI / 2;
type Place = (geometry: THREE.BufferGeometry, color: number, x?: number, y?: number, z?: number,
  shade?: (x: number, y: number, z: number) => number) => void;

// 以下剖面用毫米表示，以 X 形框架交点为原点，风扇朝 +Z。
function plate(shape: THREE.Shape, thickness: number) {
  const segments = 7;
  // 镜像的轮廓有相反的绕序。内壁统一朝向风道，避免斜视时被背面剔除。
  shape.holes = shape.holes.map(hole => {
    const points = hole.getPoints(segments);
    return new THREE.Path(THREE.ShapeUtils.isClockWise(points) ? points.reverse() : points);
  });
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: segments })
    .translate(0, 0, -thickness / 2);
}

function polygon(points: number[][]) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

/** 两个风道复用同一截面，内收的尖角与外侧圆角分别放样。 */
function windowProfile(side: number, inset = 0) {
  const edge = 149.9 - inset, h = 59.9 - inset, tip = 5 + inset * 1.42;
  const s = new THREE.Shape();
  s.moveTo(side * (tip + 4), 4);
  s.lineTo(side * (tip + h - 6), h - 6);
  s.quadraticCurveTo(side * (tip + h), h, side * (tip + h + 9), h);
  s.lineTo(side * 133, h);
  s.quadraticCurveTo(side * edge, h, side * edge, 43);
  s.lineTo(side * edge, -43);
  s.quadraticCurveTo(side * edge, -h, side * 133, -h);
  s.lineTo(side * (tip + h + 9), -h);
  s.quadraticCurveTo(side * (tip + h), -h, side * (tip + h - 6), -h + 6);
  s.lineTo(side * (tip + 4), -4);
  s.quadraticCurveTo(side * tip, 0, side * (tip + 4), 4);
  return s;
}

function frame(put: Place) {
  const rim = new THREE.Shape();
  // 顶部缺口留给下沉的供电插座。中间盖板在两块贯穿的散热排之间。
  rim.moveTo(-55.5, 61.25);
  rim.lineTo(-46, 52.3);
  rim.lineTo(46, 52.3);
  rim.lineTo(55.5, 61.25);
  rim.absarc(133.15, 43, 18.25, HALF, 0, true);
  rim.absarc(133.15, -43, 18.25, 0, -HALF, true);
  rim.absarc(-133.25, -43, 18.25, -HALF, -Math.PI, true);
  rim.absarc(-133.25, 43, 18.25, Math.PI, HALF, true);
  rim.closePath();
  const cap = new THREE.Shape();
  cap.moveTo(-57, 61.5);
  cap.lineTo(-4, 7);
  cap.quadraticCurveTo(0, 3.6, 4, 7);
  cap.lineTo(57, 61.5);
  cap.closePath();
  for (const side of SIDES) {
    rim.holes.push(windowProfile(side));
    const collar = windowProfile(side);
    collar.holes.push(windowProfile(side, 1.15));
    put(plate(collar, 38.8), DARK);
    // 细窄的切削亮边从圆角一直延伸到 X 形交点。
    const bevel = windowProfile(side);
    bevel.holes.push(windowProfile(side, .54));
    put(plate(bevel, 39.24), EDGE, 0, 0, 0, (u, v) => .83 + .34 * Math.cos(.056 * u + .06 * v));
    // 将风道中层的遮光网烘焙为暗面，避免远景出现贯穿的白边。
    put(plate(windowProfile(side, .52), .4), VOID);
    // 前罩切出两个完整圆孔，后罩沿 X 形边缘留下窄倒角。
    const front = windowProfile(side, 1.15);
    const opening = new THREE.Path().absarc(side * FAN, 0, 57.75, 0, 2 * Math.PI, false);
    front.holes.push(new THREE.Path(opening.getPoints(36)));
    put(plate(front, 3), GRAPHITE, 0, 0, 17.55, (_, v) => .8 + v * .005);
    const back = windowProfile(side, 1.15);
    back.holes.push(windowProfile(side, 2.45));
    put(plate(back, 1.5), 0x28282a, 0, 0, -18.25);
    for (const face of SIDES) {
      const cover = plate(cap, 1.25);
      if (side < 0) cover.rotateZ(Math.PI);
      put(cover, GRAPHITE, 0, 0, face > 0 ? 19.375 : -19.265, (u, v) =>
        .82 + .26 * Math.cos(u * .05) + .39 * Math.exp(-((Math.abs(v) - 57) ** 2) / 8));
    }
  }
  put(plate(rim, 39.08), FRAME, 0, 0, 0, (x, y) =>
    .86 + .18 * Math.cos(.044 * x + .02 * y) + .32 * Math.exp(-((Math.abs(x) - 144) ** 2) / 19));
  put(new THREE.BoxGeometry(114, .9, 38.4), GRAPHITE, 0, -61.05, 0);
  put(plate(polygon([[-151.5,-41],[-144,-48],[-131,-61.1],[-151.5,-61.1]]), 37.5), GRAPHITE);
  for (const y of [-22, 22]) {
    put(new THREE.RingGeometry(1.45, 2.2, 16).rotateY(HALF), STEEL, 151.5, y, 0);
    put(new THREE.CircleGeometry(1.45, 16).rotateY(HALF), DARK, 151.5, y, 0);
  }
}

/** 贯穿风道的倾斜薄片共用顶点缓冲。两端根据框架内轮廓逐片裁短。 */
function heatsink(put: Place) {
  const positions: number[] = [], edges: number[] = [];
  for (const side of SIDES) {
    for (let i = 0; i < 82; i++) {
      const x = 11 + i * 1.66;
      const curve = Math.max(0, x - 131);
      const h = Math.min(x - 8, 42 + Math.sqrt(16 ** 2 - curve ** 2));
      // 前后折边朝向相反，侧壁让斜视时仍能读出散热排的纵深。
      const strip = (target: number[], a: number, z: number, b: number, end: number) => {
        const u = x * side + a, v = x * side + b;
        target.push(u,-h,z, v,-h,end, v,h,end, u,-h,z, v,h,end, u,h,z);
      };
      strip(positions, -.3, 5, .3, 5);
      strip(positions, .3, 5, 2.1, -17.7);
      strip(positions, 1.5, -17.7, -.3, 5);
      strip(edges, 2.1, -17.7, 1.5, -17.7);
    }
  }
  for (const array of [positions, edges]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(array, 3));
    g.computeVertexNormals();
    put(g, array === edges ? 0x656467 : 0x17181c, 0, 0, 0, (x, y) =>
      .7 + .48 * Math.cos(.026 * x + .012 * y) ** 2);
  }
}

function fan(put: Place, x: number) {
  const cylinder = (r: number, z: number, thickness: number, color: number) =>
    put(new THREE.CylinderGeometry(r, r, thickness, 48).rotateX(HALF), color, x, 0, z);
  for (let i = 0; i < 7; i++) {
    // 叶根到叶尖的偏转和攻角连续变化，叶片的迎风面与尾缘分开受光。
    const blade = new THREE.PlaneGeometry(1, 1, 9, 5);
    const pos = blade.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const t = pos.getX(j) + .5, v = pos.getY(j) + .5;
      const r = 19.3 + 37 * t;
      const a = i * Math.PI * 2 / 7 + .48 * t ** 1.52 + (.78 - .098 * t) * v;
      const z = 18.3 - (11 - 2 * t) * v + 1.55 * Math.sin(v * Math.PI) - .68 * t;
      pos.setXYZ(j, r * Math.cos(a), r * Math.sin(a), z);
    }
    blade.computeVertexNormals();
    put(blade, 0x505156, x, 0, 0, (_u, _v, z) => .08 + 1.13 * ((z - 6) / 13) ** 2.3);
  }
  for (const r of [20, 56.45]) {
    put(new THREE.CylinderGeometry(r, r, 11.4, 64, 1, true).rotateX(HALF), DARK, x, 0, 12.75);
    put(new THREE.TorusGeometry(r, .79, 6, 64), 0x5b5d61, x, 0, 18.45);
  }
  cylinder(19.9, 12.6, 12, VOID);
  cylinder(18.45, 18.57, .67, 0x19191e);
  put(new THREE.RingGeometry(17.65, 18.26, 52), STEEL, x, 0, 19.04);
  // 轮毂的径向车纹用顶点色烘焙，避免额外贴图和材质。
  put(new THREE.CircleGeometry(17.7, 80), 0x616166, x, 0, 19.06, (u, v) => {
    const angle = Math.atan2(v, u - x);
    return .22 + 2.25 * Math.cos(angle + .24) ** 10 + .73 * Math.sin(2 * angle) ** 6;
  });
}

// 只绘制卡身上的两组丝印。线条直接并入几何，在无 DOM 的宿主中也可用。
const STROKES: Record<string, string> = {
  G: '413010010314344442 4222', E: '40000444 0222', F: '040040 0232',
  O: '103041433414030110', R: '04003041423202 2244', C: '4130100103143443',
  T: '0040 2024', X: '0044 0440', '5': '40000232434404',
  '0': '103041433414030110', '8': '103041320110 12324334140312',
};

function inscription(put: Place, top: boolean) {
  const label = top ? 'GEFORCE RTX' : 'RTX 5080';
  const xyz: number[] = [];
  for (let i = 0; i < label.length; i++) {
    const letter = label[i];
    if (letter === ' ') continue;
    const half = top || i < 3 ? .43 : .25;
    const x = (i - label.length / 2) * 6.45 + 1.22;
    for (const path of STROKES[letter].split(' ')) {
      for (let k = 2; k < path.length; k += 2) {
        const u = x + Number(path[k - 2]), v = 2 - Number(path[k - 1]);
        const a = x + Number(path[k]), b = 2 - Number(path[k + 1]);
        const length = Math.hypot(a - u, b - v);
        const dx = (a - u) * half / length, dy = (b - v) * half / length;
        const p = [u + dy - dx * .45, v - dx - dy * .45, 0];
        const q = [a + dy + dx * .45, b - dx + dy * .45, 0];
        const r = [a - dy + dx * .45, b + dx + dy * .45, 0];
        const s = [u - dy - dx * .45, v + dx - dy * .45, 0];
        xyz.push(...p, ...q, ...r, ...p, ...r, ...s);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.computeVertexNormals();
  if (top) put(g.scale(.84, 1.1, 1).rotateX(-HALF), 0xf3ffff, 100, 61.5, 0);
  else put(g.scale(.59, .79, 1).rotateZ(Math.PI / 4).rotateY(Math.PI), 0xcccac7, -31, 41, -20);
}

function power(put: Place) {
  // 从上方观察供电槽，局部 +Y 指向背板。
  const cover = polygon([[-57,-19.23],[57,-19.23],[57,19.23],[-57,19.23]]);
  cover.holes.push(polygon([[32,-10],[33,-11],[51,-11],[52,-10],[52,10],[51,11],[33,11],[32,10]]));
  for (const y of [-9, -3]) {
    const slot = new THREE.Path();
    slot.absarc(-50, y, 1.65, HALF, 3 * HALF, false);
    slot.absarc(26, y, 1.65, -HALF, HALF, false);
    slot.closePath();
    cover.holes.push(slot);
  }
  put(plate(cover, 9.2).rotateX(-HALF), GRAPHITE, 0, 56.9, 0);
  put(new THREE.BoxGeometry(110, .3, 32), VOID, 0, 55.95, 0);
  const socket = new THREE.BoxGeometry(9, 3.7, 19.8);
  put(socket.rotateZ(-.28), 0x3a3a3e, 38.5, 56.55, 0);
  for (let i = 0; i < 6; i++) {
    for (const sign of SIDES) {
      put(new THREE.BoxGeometry(2.59, .26, 2.5).rotateZ(-.28), VOID,
        39 + 1.56 * sign, 58.38 - .448 * sign, (i - 2.5) * 3.08);
    }
  }
  for (let i = 0; i < 4; i++) put(new THREE.BoxGeometry(1, .25, 1), DARK, 35.4, 59.44, (i - 1.5) * 1.3);
  inscription(put, true);
  inscription(put, false);
}

function edgeConnector(put: Place) {
  const pcb = polygon([[-151,-59],[-10,-59],[-10,-64],[-6,-64],[-7,-67],[-16,-67],
    [-16,-63],[-19,-63],[-19,-75.5],[-88,-75.5],[-88,-67],[-90,-67],
    [-90,-75.5],[-103,-75.5],[-103,-61.5],[-151,-61.5]]);
  put(plate(pcb, 1.5), 0x3a3939, 0, 0, -6);
  const contacts: number[] = [];
  for (let i = 0; i < 82; i++) {
    const x = -102.3 + i + (i >= 12 ? 1.8 : 0);
    const y = i === 11 || i === 80 ? -73 : -74.2;
    contacts.push(x,y,0, x+.68,y,0, x+.68,-70,0, x,y,0, x+.68,-70,0, x,-70,0);
  }
  const pads = new THREE.BufferGeometry();
  pads.setAttribute('position', new THREE.Float32BufferAttribute(contacts, 3));
  pads.computeVertexNormals();
  const rear = pads.clone();
  const reverse = [];
  for (let j = 0; j < contacts.length / 3; j += 3) reverse.push(j, j + 2, j + 1);
  rear.setIndex(reverse);
  rear.computeVertexNormals();
  put(pads, 0xd5ad62, 0, 0, -5.21);
  put(rear, 0xd5ad62, 0, 0, -6.79);
}

/** 左端双槽挡板。沿板面从上往下依次为三个 DP 和一个 HDMI。 */
function bracket(put: Place) {
  const face = polygon([[-19,30],[19,30],[19,-65],[16,-68],[16,-75],[6,-75],
    [6,-70],[0,-66],[-6,-70],[-6,-75],[-16,-75],[-16,-68],[-19,-65]]);
  const port = (shape: THREE.Shape, x: number, y: number, color: number) =>
    put(new THREE.ShapeGeometry(shape).rotateY(-HALF), color, x, y, -6.1);
  for (let i = 0; i < 4; i++) {
    const y = 18 - 20 * i;
    const outline = i === 3
      ? [[-7.8,2.2],[7.8,2.2],[7.8,-2.2],[5.5,-3.7],[-5.5,-3.7],[-7.8,-2.2]]
      : [[-8.5,3.6],[8.5,3.6],[8.5,-1.4],[6.3,-3.6],[-8.5,-3.6]];
    face.holes.push(polygon(outline.map(([u, v]) => [v - 6.1, y - u])));
    port(polygon(outline.map(([u,v]) => [v, -u])), -151.66, y, 0xb1a691);
    port(polygon(outline.map(([u,v]) => [v * .85, -u * .935])), -151.77, y, VOID);
    put(new THREE.BoxGeometry(.5, 12, .77), STEEL, -151.96, y, -4.95);
  }
  put(plate(face, .88).rotateY(-HALF), 0x414147, -152, 0, 0);
  for (const y of [25,-52]) for (const z of [-15,15]) {
    put(new THREE.CylinderGeometry(2.1, 2.1, .5, 12).rotateZ(HALF), STEEL, -152.25, y, z);
    put(new THREE.CircleGeometry(1.03, 6).rotateY(-HALF), DARK, -152.5, y, z);
  }
  put(new THREE.BoxGeometry(2, 1.8, 38), 0x535258, -151.5, 29.9, 0);
}

/** RTX 5080 公版。简化挡板的折耳以适配卡体包围盒，保留底部 PCIe 金手指。 */
export function buildRtx5080Fe({ add, w, h, d }: ModelKit) {
  const sx = w / RTX_5080_FE.width, sy = h / RTX_5080_FE.height, sz = d / RTX_5080_FE.depth;
  const put: Place = (geometry, color, x = 0, y = 0, z = 0, shade) => {
    geometry.translate(x + .5, y + 75.5, z).scale(sx, sy, sz);
    add(geometry, 0, 0, 0, color, shade && ((u, v, t) => shade(u / sx - .5, v / sy - 75.5, t / sz)));
  };
  frame(put);
  heatsink(put);
  for (const side of SIDES) fan(put, side * FAN);
  power(put);
  edgeConnector(put);
  bracket(put);
}

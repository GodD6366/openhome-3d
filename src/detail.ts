import * as THREE from 'three';

import { BLACK, INK, SILVER } from './kit.ts';

import type { ModelKit } from './kit.ts';

/** 按水平截面放样，立面转角和上下沿可以有不同的圆角。 */
export function shell({ add }: ModelKit, width: number, height: number, depth: number, radius: number,
  y: number, color: number, bevel = .003, x = 0, z = 0) {
  const shape = new THREE.Shape();
  const a = width / 2 - bevel, b = depth / 2 - bevel;
  const r = Math.min(a, b, Math.max(.0001, radius - bevel));
  shape.moveTo(-a + r, -b);
  shape.lineTo(a - r, -b);
  shape.quadraticCurveTo(a, -b, a, -b + r);
  shape.lineTo(a, b - r);
  shape.quadraticCurveTo(a, b, a - r, b);
  shape.lineTo(-a + r, b);
  shape.quadraticCurveTo(-a, b, -a, b - r);
  shape.lineTo(-a, -b + r);
  shape.quadraticCurveTo(-a, -b, -a + r, -b);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2, curveSegments: 6, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel,
  });
  add(geo.rotateX(-Math.PI / 2), x, y + bevel, z, color);
}

/** 沿 +Z 挤出圆角面板。平面转角半径独立于面板厚度。 */
export function face({ add }: ModelKit, x: number, y: number, z: number, w: number, h: number,
  depth: number, radius: number, color: number) {
  const a = w / 2, b = h / 2, r = Math.min(a, b, radius);
  const profile = new THREE.Shape();
  for (let i = 0; i < 4; i++) {
    profile.absarc((i === 0 || i === 3 ? 1 : -1) * (a - r), (i < 2 ? 1 : -1) * (b - r),
      r, i * Math.PI / 2, (i + 1) * Math.PI / 2, false);
  }
  const geometry = new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled: false, curveSegments: 4 });
  add(geometry, x, y, z - depth / 2, color);
}

/** 正面圆片以圆心定位，便于让镜筒、镜片和镶边同轴。 */
export function disc({ add }: ModelKit, x: number, y: number, z: number, r: number, color: number, depth = .002) {
  add(new THREE.CylinderGeometry(r, r, depth, r > .06 ? 56 : 24).rotateX(Math.PI / 2), x, y, z, color);
}

export function lens(kit: ModelKit, y: number, z: number, r: number) {
  disc(kit, 0, y, z, r, 0xb59869, .004);
  disc(kit, 0, y, z + .002, r * .88, BLACK);
  disc(kit, 0, y, z + .003, r * .59, 0x343951);
  disc(kit, 0, y, z + .004, r * .39, 0x080b18);
  disc(kit, -r * .24, y + r * .24, z + .005, r * .105, 0xabc5f4, .0006);
}

/** 等距排孔只在可见面生成三角形，避免为每个小孔创建独立网格。 */
export function grille({ add }: ModelKit, w: number, h: number, d: number, y: number, cols: number,
  rows: number, color: number, sides = false, fade = false, coverage = .78) {
  const xyz: number[] = [];
  for (const side of sides ? [-1, 0, 1] : [0]) {
    for (let row = 0; row < rows; row++) {
      const span = (side ? d : w) * coverage;
      const r = .33 * Math.min(span / cols, h / rows);
      for (let col = 0; col < cols; col++) {
        if (fade && row > rows - 5 && (col * 3 + row) % 5 < row - rows + 5) continue;
        const u = (col + .38 + row % 2 * .24) * span / cols - span / 2;
        const v = y + (row + .5) * h / rows;
        for (const [dx, dy] of [[0,-1],[1,0],[0,1],[0,1],[-1,0],[0,-1]]) {
          const a = u + dx * r;
          xyz.push(side ? side * (w / 2 + .00045) : a, v + dy * r, side ? -side * a : d / 2 + .00045);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geo.computeVertexNormals();
  add(geo, 0, 0, 0, color);
}

/** 丝印、触控键及指示灯。只画图形，避免静态模型给出虚假实时读数。 */
export function controls({ b }: ModelKit, x: number, y: number, z: number, count: number, pitch: number, color = SILVER) {
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * pitch;
    b(u, y, z, pitch * .17, pitch * .18, .001, color);
    b(u, y - pitch * .14, z, pitch * .36, pitch * .044, .001, color);
  }
}

// 每个织孔贴住圆角放样面，四周共用一次几何合并。
function fabricWeave(kit: ModelKit, w: number, r: number, h: number) {
  const xyz: number[] = [];
  const side = w - 2 * r;
  const quarter = side + Math.PI * r / 2;
  const columns = 22, rows = 32;
  const pitch = quarter / columns;
  const step = (h - .023) / rows;
  function point(u: number, y: number) {
    const index = Math.floor(u / quarter);
    const t = u - index * quarter;
    const a = Math.max(0, t - side) / r;
    const radius = r + .0012;
    const x = Math.min(t, side) - side / 2 + Math.sin(a) * radius;
    const z = side / 2 + Math.cos(a) * radius;
    const rot = index * Math.PI / 2;
    xyz.push(x * Math.cos(rot) + z * Math.sin(rot), y, z * Math.cos(rot) - x * Math.sin(rot));
  }
  for (let row = 0; row < rows; row++) {
    const y = .012 + (row + .5) * step;
    for (let col = 0; col < columns * 4; col++) {
      const u = (col + (row % 2) / 2) * pitch;
      point(u, y - step * .45);
      point(u + pitch * .39, y);
      point(u, y + step * .45);
      point(u, y + step * .45);
      point(u - pitch * .39, y);
      point(u, y - step * .45);
    }
  }
  const fabric = new THREE.BufferGeometry();
  fabric.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  fabric.computeVertexNormals();
  kit.add(fabric, 0, 0, 0, 0x58585f);
}

export function speaker(kit: ModelKit) {
  const { b, c, variant } = kit;
  const fabric = variant === 'pro', play = variant === 'play';
  const w = (kit.width ?? (fabric ? 132 : play ? 95 : 88)) / 1000;
  const h = (kit.height ?? (fabric ? 175 : play ? 140 : 150)) / 1000;
  const r = fabric ? .044 : .021;
  shell(kit, w - .009, .006, w - .009, r, 0, BLACK, .001);
  shell(kit, w, h - .009, w, r, .004, fabric ? 0x78787d : play ? 0xefeeec : 0x29292d, .005);
  if (fabric) {
    fabricWeave(kit, w, r, h);
  } else {
    grille(kit, w, .078, w, .011, 14, 20, play ? 0x666971 : 0x090a0b, true, true, .54);
    b(0, .116, w / 2, .009, .004, .001, play ? SILVER : 0x46464c);
  }
  shell(kit, w - .006, .003, w - .006, r, h - .006, fabric ? 0xafa0df : 0x58b5df, .0005);
  shell(kit, w - .009, .004, w - .009, r, h - .003, play ? 0xfafafa : INK, .001);
  for (const i of [-1, 0, 1]) {
    b(i * .021, h + .001, 0, .009, .0006, .0015, SILVER);
    if (i === 1) b(.021, h + .001, 0, .0015, .0006, .009, SILVER);
    if (!i) c(0, h + .001, 0, .004, .001, SILVER);
  }
}

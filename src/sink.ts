import * as THREE from 'three';

import { BLACK, GREY, INK, IVORY, SILVER, STEEL, plainCounter } from './kit.ts';

import type { ModelDefinition, ModelKit } from './kit.ts';

// 台面为 Y=0，+Z 朝向使用者。水槽外沿与龙头安装台共用一块折边板。
const dimensions = { width: 787, depth: 490, height: 210 };
const deck = .005;
const offset = .031;
const graphite = 0x44464b;
type Loop = THREE.Vector3[];

function rim(w: number, d: number, y: number, radius: number, z = offset) {
  const points: Loop = [];
  for (let corner = 0; corner < 4; corner++) {
    const x0 = (corner === 1 || corner === 2 ? -1 : 1) * (w / 2 - radius);
    const z0 = z + (corner > 1 ? -1 : 1) * (d / 2 - radius);
    for (let step = 0; step <= 5; step++) {
      const angle = (corner + step / 5) * Math.PI / 2;
      points.push(new THREE.Vector3(x0 + radius * Math.cos(angle), y, z0 + radius * Math.sin(angle)));
    }
  }
  return points;
}

/** 从外向内连接各道折边。内壁和外壳分别朝向槽内和柜内，保持单面渲染。 */
function basin({ w, h, d, add, c }: ModelKit) {
  const width = w - .048, depth = d - .110;
  const bottom = deck - h;
  const drain = new THREE.Vector3(w * .28, bottom, offset);
  function join(a: Loop, b: Loop, color: number, shade?: (x: number, y: number, z: number) => number) {
    const geometry = new THREE.BufferGeometry().setFromPoints([...a, ...b]);
    const indices: number[] = [];
    const n = a.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      indices.push(i, n + i, j, j, n + i, n + j);
    }
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    add(geometry, 0, 0, 0, color, shade);
  }

  const outside = rim(w, d, .002, .012, 0);
  const lip = rim(w - .005, d - .005, deck, .010, 0);
  const mouth = rim(width, depth, deck, .019);
  const ledge = rim(width - .008, depth - .008, -.001, .016);
  const wall = rim(width - .012, depth - .012, -.026, .015);
  const step = rim(width - .030, depth - .030, -.032, .013);
  const heel = rim(width - .042, depth - .042, bottom + .030, .014);
  const floor = rim(width - .068, depth - .068, bottom + .015, .018);
  join(rim(w, d, -.002, .012, 0), outside, graphite);
  join(outside, lip, 0x909498);
  join(lip, mouth, 0x515357, x => .87 + .24 * Math.cos(8 * x));
  join(mouth, ledge, 0xa4a7aa);
  join(ledge, wall, 0x303237);
  join(wall, step, 0x75777b);
  join(step, heel, 0x55585d, (_, y) => .32 + .72 * (y - bottom) / h);
  join(heel, floor, 0x414449);

  // 每个直边形成一块斜面，折线一路收至右侧落水口。四面分别受光。
  for (let i = 0; i < floor.length; i++) {
    const a = floor[i], b = floor[(i + 1) % floor.length];
    const face = new THREE.BufferGeometry().setFromPoints([a, drain, b]);
    face.computeVertexNormals();
    const light = [1.06, .76, .94, 1.18][Math.floor(i / 6)];
    add(face, 0, 0, 0, 0x73767b, (_, y) => light * (1 - .42 * (y - bottom) / .015));
  }
  // 槽背与底板在独立预览时也要闭合，不用实心盒盖住内腔。
  const shell = rim(width + .006, depth + .006, -.002, .021);
  const base = rim(width - .032, depth - .032, bottom - .003, .018);
  join(base, shell, graphite);
  join(shell, rim(w, d, -.002, .012, 0), 0x36383d);
  const underside = new THREE.Shape(base.map(p => new THREE.Vector2(p.x, p.z)));
  add(new THREE.ShapeGeometry(underside).rotateX(Math.PI / 2), 0, bottom - .003, 0, graphite);

  const x = drain.x;
  c(x, bottom, offset, .057, .005, STEEL);
  c(x, bottom + .005, offset, .052, .002, 0x1a1c20);
  c(x, bottom + .007, offset, .046, .004, SILVER);
  add(new THREE.CylinderGeometry(.003, .046, .003, 32), x, bottom + .0125, offset, 0xdfe1e2,
    (px, _, z) => .68 + .32 * Math.cos(2 * Math.atan2(z - offset, px - x)));
}

/** OL-CFL009 的弧顶和出水口分别高出台板 476、263 毫米。 */
function taps({ add, b, c, d, w }: ModelKit) {
  const back = -d / 2 + .043, reach = .216, neck = reach / 2;
  const arc = deck + .476 - neck - .012;
  const nozzle = back + reach;
  const chrome = 0xc4c7cb;
  const shine = (x: number) => .42 + .82 * Math.cos(145 * x + .4) ** 2;
  c(0, deck, back, .030, .006, INK);
  c(0, deck + .006, back, .029, .009, SILVER);
  c(0, deck + .015, back, .022, .107, STEEL);
  c(0, deck + .122, back, .018, .014, SILVER);
  add(new THREE.CylinderGeometry(.012, .017, arc - deck - .136, 24), 0, (arc + deck + .136) / 2, back, chrome, shine);
  add(new THREE.TorusGeometry(neck, .012, 12, 32, Math.PI).rotateY(Math.PI / 2), 0, arc, back + neck, chrome, shine);
  add(new THREE.CylinderGeometry(.012, .019, arc - deck - .274, 24), 0, (arc + deck + .274) / 2, nozzle, chrome, shine);
  c(0, deck + .272, nozzle, .019, .002, INK);
  c(0, deck + .265, nozzle, .020, .007, SILVER);
  c(0, deck + .263, nozzle, .015, .002, BLACK);
  add(new THREE.CylinderGeometry(.018, .018, .029, 18).rotateZ(-Math.PI / 2), .029, deck + .066, back, SILVER);
  c(.040, deck + .066, back, .005, .098, SILVER, -.17);

  // 独立保留 Q1000 净水龙头及其触控面板。
  const x = w * .33;
  c(x, deck, back, .026, .008, STEEL);
  c(x, deck + .008, back, .019, .207, GREY);
  b(x, deck + .196, back + .067, .044, .041, .18, GREY, .016);
  b(x, deck + .235, back + .067, .038, .004, .166, BLACK, .002);
  c(x, deck + .187, back + .135, .013, .01, STEEL);
  for (let i = 0; i < 4; i++) c(x, deck + .239, back + .12 - .034 * i, .004, .001, i ? SILVER : 0xe09452);
}

export const sink: ModelDefinition = {
  defaults: dimensions,
  build(kit) {
    basin(kit);
    taps(kit);
  },
};

interface SinkMount {
  /** 水槽安装中心相对橱柜中心的毫米偏移，转角为相对柜体的度数。 */
  x: number;
  z: number;
  yaw: number;
  width?: number;
  depth?: number;
}

/** 从台面贯穿到柜体，开孔比盆壁略宽、比外沿窄。无水槽的柜子仍使用原来的圆角台面。 */
export function cabinetWithSinks(mounts: readonly SinkMount[]): ModelDefinition {
  function build(kit: ModelKit, simple: boolean) {
    const { b, add, doors, w, d, h } = kit;
    const holes: THREE.Path[] = [];
    const boxes: THREE.Box2[] = [];
    for (const mount of mounts) {
      const width = (mount.width ?? dimensions.width) / 1000;
      const depth = (mount.depth ?? dimensions.depth) / 1000;
      const angle = THREE.MathUtils.degToRad(mount.yaw);
      const origin = new THREE.Vector2();
      const center = new THREE.Vector2(mount.x / 1000, -mount.z / 1000);
      const points = rim(width - .032, depth - .094, 0, .021).map(p =>
        new THREE.Vector2(p.x, -p.z).rotateAround(origin, angle).add(center));
      const bounds = new THREE.Box2().setFromPoints(points);
      if (bounds.min.x < -w / 2 + .022 || bounds.max.x > w / 2 - .022 ||
          bounds.min.y < -d / 2 + .038 || bounds.max.y > d / 2 - .022 ||
          boxes.some(box => box.intersectsBox(bounds))) continue;
      boxes.push(bounds);
      holes.push(new THREE.Path(points));
    }
    if (!holes.length && simple) return plainCounter(kit);
    const top = simple ? h : .9;
    const thickness = simple ? .042 : .05;
    const bottom = simple ? .025 : .095;
    const bodyW = simple ? w - .014 : w;
    const bodyD = d - (simple ? .022 : .035);
    const bodyZ = simple ? 0 : -.016;
    const bodyH = top - thickness - bottom;
    const color = simple ? 0xbab6b0 : 0xa29486;
    if (!simple) {
      b(0, 0, -.045, w - .02, .115, d - .12, GREY);
      doors(w, .1, .718, d / 2 - .02, Math.round(w / .53));
    }
    if (!holes.length) {
      b(0, bottom, bodyZ, bodyW, bodyH, bodyD, color);
      b(0, top - thickness, 0, w + .003, thickness, d + .022, IVORY, .008);
      return;
    }
    b(0, bottom, bodyZ, bodyW, .018, bodyD, color);
    for (const side of [-1, 1]) {
      b(side * (bodyW / 2 - .009), bottom + .018, bodyZ, .018, bodyH - .018, bodyD, color);
      b(0, bottom + .018, bodyZ + side * (bodyD / 2 - .009), bodyW - .036, bodyH - .018, .018, color);
    }
    const outline = rim(w + (simple ? 0 : .003), d + (simple ? 0 : .022), 0, .008, 0);
    const slab = new THREE.Shape(outline.map(p => new THREE.Vector2(p.x, -p.z)));
    slab.holes = holes;
    add(new THREE.ExtrudeGeometry(slab, { depth: thickness, bevelEnabled: false })
      .rotateX(-Math.PI / 2), 0, top - thickness, 0, IVORY);
  }
  return { landmark: true, build: kit => build(kit, false), compact: kit => build(kit, true) };
}

import * as THREE from 'three';

import { SIGNS } from './kit.js';

import type { ModelKit } from './kit.js';

// 音箱外包尺寸为 165 × 165 × 158.7 mm，底面削平。
export const PRO2_HEIGHT = .1587;
const R = .0825, CENTER = PRO2_HEIGHT - R;
const TILT = Math.PI / 6, FACE = .0605;
const CUT = Math.sqrt(R * R - FACE * FACE);
const GRAPHITE = 0x585557, GLASS = 0x101015;

/** 将交错的声孔投到球面上。每面只生成一组顶点，不为每个孔单独构造网格。 */
function perforations(add: ModelKit['add'], rear: boolean) {
  const points: number[] = [];
  const rows = rear ? 12 : 5, cols = rear ? 12 : 8;
  const spacing = rear ? .0041 : .00345;
  const pitch = rear ? .57 : .62;
  const project = (x: number, y: number) => {
    points.push(x, y, Math.sqrt(R * R - x * x - y * y) + .00022);
  };
  for (let j = -rows; j <= rows; j++) {
    for (let i = -cols; i <= cols; i++) {
      const u = i + Math.abs(j % 2) * .5;
      if ((u / cols) ** 2 + (j / rows) ** 2 > 1.02) continue;
      const x = u * spacing, y = j * spacing * .88, r = spacing * .32;
      for (let k = 1; k < 5; k++) {
        project(x + r, y);
        for (const n of [k, k + 1]) project(x + r * Math.cos(n * Math.PI / 3), y + r * Math.sin(n * Math.PI / 3));
      }
    }
  }
  const holes = new THREE.BufferGeometry();
  holes.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  holes.computeVertexNormals();
  add(holes.rotateX(pitch).rotateY(rear ? Math.PI : 0), 0, CENTER, 0, 0x0e0d10);
}

/** 深空灰球壳按斜屏圆周截断，触控标记与表情使用同一个局部坐标系。 */
export function speakerPro2({ add, c }: ModelKit) {
  const start = Math.acos(CUT / R);
  const body = new THREE.SphereGeometry(R, 64, 36, 0, 2 * Math.PI, start, Math.PI - start);
  body.rotateX(Math.PI / 2 - TILT);
  const pos = body.getAttribute('position');
  for (let i = 0; i < pos.count; i++) pos.setY(i, Math.max(pos.getY(i), .001 - CENTER));
  add(body, 0, CENTER, 0, GRAPHITE);
  c(0, 0, 0, .034, .003, 0x262527);
  for (const rear of [false, true]) perforations(add, rear);

  const face = (geo: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0) =>
    add(geo.translate(x, y, CUT + z).rotateX(-TILT), 0, CENTER, 0, color);
  face(new THREE.TorusGeometry(FACE, .0011, 8, 64), 0x797679);
  face(new THREE.CircleGeometry(FACE, 64), GLASS);
  face(new THREE.CircleGeometry(.035, 56), 0x171820, 0, 0, .00024);
  // 屏幕内的笑眼为平面轮廓，避免斜看时像突起的按键。
  const eye = new THREE.Shape();
  eye.absarc(0, 0, .0076, 0, Math.PI, false);
  eye.absarc(-.00555, 0, .00205, Math.PI, 2 * Math.PI, false);
  eye.absarc(0, 0, .0035, Math.PI, 0, true);
  eye.absarc(.00555, 0, .00205, Math.PI, 2 * Math.PI, false);
  for (const side of SIGNS) {
    // 两侧红外窗口和顶部拾音孔。
    add(new THREE.SphereGeometry(.0034, 16, 10).scale(1.45, .7, .24)
      .translate(0, 0, R).rotateX(.6).rotateY(side * 1.02), 0, CENTER, 0, 0x1e1c1e);
    add(new THREE.SphereGeometry(.00082, 8, 6), side * .026, CENTER + .074, .025, 0x141417);
    face(new THREE.BoxGeometry(.005, .00065, .00035), 0x868187, side * .049, 0, .00032);
    face(new THREE.ShapeGeometry(eye, 8), 0xd6f3ff, side * .014, -.002, .0006);
  }
  const icon = 0x868187;
  face(new THREE.BoxGeometry(.00065, .005, .00035), icon, .049, 0, .00032);
  face(new THREE.RingGeometry(.00145, .002, 16), icon, 0, .049, .00032);
  face(new THREE.BoxGeometry(.006, .0006, .00035).rotateZ(.8), icon, 0, .049, .00036);
  face(new THREE.CircleGeometry(.00195, 3), icon, -.0013, -.049, .00032);
  for (const x of [.0015, .0027]) face(new THREE.BoxGeometry(.0006, .003, .00035), icon, x, -.049, .00032);
}

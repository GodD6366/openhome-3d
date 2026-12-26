import * as THREE from 'three';

import { BLACK, SIGNS } from './kit.js';

import type { ModelKit } from './kit.js';

const CREAM = 0xfff5df, PANEL = 0xede2cc, RECESS = 0x302821;

function rounded(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2;
  const path = new THREE.Shape();
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.quadraticCurveTo(x, -y, x, -y + r);
  path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y);
  path.lineTo(-x + r, y);
  path.quadraticCurveTo(-x, y, -x, y - r);
  path.lineTo(-x, -y + r);
  path.quadraticCurveTo(-x, -y, -x + r, -y);
  return path;
}

/** 正面镂空的连通拉手，内沿与抽屉外沿一起倒角。 */
function drawer({ w, d, b, add }: ModelKit, bottom: number, height: number, upper: boolean, simple: boolean) {
  const y = bottom + height / 2;
  const frame = rounded(w - .008, height - .008, .019);
  frame.holes.push(rounded(w - .035, height - .035, .009));
  add(new THREE.ExtrudeGeometry(frame, { depth: d - .008, bevelSize: .004, bevelThickness: .004,
    bevelSegments: 3, curveSegments: 5 }), 0, y, -.5 * d + .004, CREAM);
  b(0, bottom + .018, -.01, w - .036, height - .036, d - .024, RECESS);
  const seam = rounded(w - .034, height - .034, .009);
  seam.holes.push(rounded(w - .049, height - .049, .007));
  add(new THREE.ShapeGeometry(seam, 6), 0, y, d / 2 - .005, RECESS);
  const front = rounded(w - .051, height - .051, .006);
  if (upper) {
    const x = w * .22, r = w * .05, a = Math.asin(.003 / r);
    const handle = new THREE.Path();
    handle.absarc(-x, 0, r, a, 2 * Math.PI - a, false);
    handle.absarc(x, 0, r, Math.PI + a, 3 * Math.PI - a, false);
    handle.closePath();
    front.holes.push(handle);
    b(0, y - .002, d / 2 - .008, 2 * (x - r) + .003, .004, .005, RECESS);
  }
  add(new THREE.ExtrudeGeometry(front, { depth: .012, bevelSize: .002, bevelThickness: .002,
    bevelSegments: 2, curveSegments: 10 }), 0, y, d / 2 - .018, PANEL);
  if (!upper && !simple) {
    const x = w / 2 - .078, z = d / 2 - .0036;
    add(new THREE.RingGeometry(.032, .0355, 40), x, y + .031, z, BLACK);
    const mark = [[-.033,0],[-.018,0],[-.01,.009],[.01,.009],[.018,0],[.033,0]];
    for (let i = 1; i < mark.length; i++) {
      const [x0, y0] = mark[i - 1], [x1, y1] = mark[i];
      b(x + (x0 + x1) / 2, y + .027 + (y0 + y1) / 2, z, Math.hypot(x1 - x0, y1 - y0) + .001,
        .0018, .0005, BLACK, 0, 0, Math.atan2(y1 - y0, x1 - x0));
    }
  }
}

// 底部收纳盒上的小字直接并入几何，不加载字体或贴图。
function lettering({ b, w, d }: ModelKit, y: number) {
  const a = [[0,0],[.45,1],[.55,1],[1,0]], bar = [[.21,.38],[.79,.38]];
  const glyphs = [
    [[[0,0],[0,1],[.66,1],[.91,.88],[.91,.64],[.68,.52],[0,.52]],[[.68,.52],[.96,.4],[.96,.14],[.7,0],[0,0]]],
    [a,bar], [[[0,1],[.5,.49],[1,1]],[[.5,.49],[.5,0]]],
    [[[0,0],[0,1],[.5,.38],[1,1],[1,0]]], [a,bar], [[[0,1],[1,0]],[[0,0],[1,1]]],
  ];
  glyphs.forEach((letter, index) => {
    for (const line of letter) for (let i = 1; i < line.length; i++) {
      const [x0,y0] = line[i - 1], [x1,y1] = line[i];
      const dx = (x1 - x0) * .014, dy = (y1 - y0) * .017;
      b(w / 2 - .202 + index * .024 + .007 * (x0 + x1), y + .0085 * (y0 + y1), d / 2 - .0046,
        Math.hypot(dx, dy) + .002, .003, .0006, BLACK, 0, 0, Math.atan2(dy, dx));
    }
  });
}

/** 沙发边几由两层独立圆角抽屉、下方开放式收纳盒与脚轮组成。 */
export function sofaTable(kit: ModelKit, simple = false) {
  const { b, c, w, h, d } = kit;
  const lower = h * .32, upper = h * .683;
  drawer(kit, upper, h - upper, true, simple);
  drawer(kit, lower, h * .32, false, simple);
  b(0, h * .64, -.025, w - .078, upper - h * .64, d - .094, 0x8d7c66, .009);
  for (const side of SIGNS) {
    for (const end of SIGNS) {
      const x = side * (w / 2 - .015), z = end * (d / 2 - .026);
      c(x, .022, z, .012, lower - .022, CREAM);
      c(x, .014, z, .014, .01, BLACK);
      c(x, -.001, z, .011, .024, BLACK, Math.PI / 2);
      c(x, .008, z, .004, .026, 0x66615c, Math.PI / 2);
    }
    b(side * (w / 2 - .043), .028, 0, .014, lower - .047, d - .026, PANEL, .005);
  }
  b(0, .027, 0, w - .078, .016, d - .03, PANEL, .005);
  b(0, .028, -d / 2 + .019, w - .084, lower - .049, .014, PANEL, .005);
  b(0, .025, d / 2 - .016, w - .063, h * .165, .022, CREAM, .006);
  if (!simple) lettering(kit, .043);
}

import * as THREE from 'three';

import { disc } from './detail.ts';
import { BLACK, GREY, INK, SIGNS, STEEL } from './kit.ts';

import type { ModelKit } from './kit.ts';

const ALUMINIUM = 0xb4b4bc;
const EVO = [
  '  ####   #     #    ###  ',
  ' ##  ##  #     #   ## ## ',
  ' #        #   #    #   # ',
  ' # ###    #   #    #   # ',
  ' #         # #     #   # ',
  ' ##  ##    # #     ## ## ',
  '  ####      #       ###  ',
];

/** 将两侧的字样按各自的阅读方向排孔，只生成外侧可见的面。 */
function vents({ add, w, h }: ModelKit, side: number) {
  const points: number[] = [];
  EVO.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] !== '#') continue;
      const y = h / 2 + .0015 + (3 - row) * .0029;
      const z = side * (12 - col) * .0028;
      for (let i = 0; i < 6; i++) {
        points.push(0, y, z);
        for (const n of [i, i + 1]) {
          const a = n * Math.PI / 3;
          points.push(0, y + .001 * Math.cos(a), z + side * .001 * Math.sin(a));
        }
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.computeVertexNormals();
  add(geo, side * (w / 2 + .00015), 0, 0, INK);
}

function badge({ add }: ModelKit, y: number, z: number) {
  const mark = new THREE.Shape();
  mark.moveTo(-4, -8);
  mark.lineTo(-4, 2);
  mark.quadraticCurveTo(-4, 4, -2, 4);
  mark.lineTo(8, 4);
  mark.quadraticCurveTo(11, 4, 9, 9);
  mark.quadraticCurveTo(15, 3, 9, 1);
  for (const [x, v] of [[-1,1],[-1,-5],[1,-5],[1,-2],[4,-2],[4,0],[9,0],[6,-3],[4,-3],[4,-6],[2,-6],[2,-8]]) {
    mark.lineTo(x, v);
  }
  const horn = new THREE.Shape();
  horn.moveTo(-6, 1);
  horn.quadraticCurveTo(-14, 3, -8, 9);
  horn.quadraticCurveTo(-10, 5, -5, 4);
  const geo = new THREE.ShapeGeometry([mark, horn], 6).scale(.001, .001, 1);
  add(geo, 0, y, z, 0x34343b);
}

/** 从背面观察，左侧是磁吸防尘网，右侧是五段风道和独立接口列。 */
function rear(kit: ModelKit) {
  const { b, w, h, d } = kit;
  const z = -d / 2;
  const ports = -w / 2 + .012;
  const fan = ports + .019;
  const screen = (w / 2 + fan + .008) / 2;
  const span = w - .043;
  b(screen, .006, z + .001, span, h - .009, .001, STEEL);
  for (let i = 1; i < span / .0016; i++) {
    b(screen - span / 2 + i * .0016, .006, z + .0004, .00065, h - .009, .0003, GREY);
  }
  for (let y = .008; y < h - .004; y += .0016) {
    b(screen, y, z + .00025, span, .0005, .0002, GREY);
  }
  b(screen, h - .026, z + .00012, .014, .013, .0002, INK);
  b(screen, h - .025, z + .00005, .013, .011, .0001, ALUMINIUM);
  for (let i = 0; i < 5; i++) {
    const y = .009 + i * (h - .013) / 5;
    b(fan, y, z + .001, .015, (h - .013) / 5 - .002, .001, BLACK);
    for (let j = 1; j <= 6; j++) b(fan, y + j * (h - .013) / 35, z + .0004, .015, .0005, .0003, GREY);
  }
  for (const x of [-w / 2 + .004, fan + .01, w / 2 - .004]) {
    for (const y of [.007, h - .004]) disc(kit, x, y, z + .001, .0017, INK);
  }
  for (const y of [.017, .111]) disc(kit, ports, y, z + .001, .0029, BLACK);
  for (const y of [.025, .043]) {
    b(ports, y, z + .001, .014, .015, .001, INK);
    b(ports, y + .011, z + .0004, .01, .0013, .0003, 0xb49759);
  }
  b(ports, .064, z + .001, .014, .006, .001, BLACK);
  for (const side of SIGNS) {
    b(ports + side * .004, .076, z + .001, .006, .014, .001, BLACK);
    b(ports + side * .004 + .0015, .077, z + .0004, .0015, .012, .0003, STEEL);
  }
  b(ports, .1, z + .001, .009, .003, .001, INK);
}

/** EVO 2 / 4 共用前面板布局，机身高 121 mm，另计约 3 mm 脚垫。 */
export function buildEvo(kit: ModelKit) {
  const { b, c, w, h, d, model } = kit;
  const front = d / 2;
  const x = -w / 2 + .013;
  b(0, .003, -.0006, w, h - .003, d - .003, ALUMINIUM, .004);
  b(0, .004, front - .002, w - .002, h - .005, .001, GREY, .0005);
  b(0, .0045, front - .0013, w - .003, h - .006, .0014, 0xbdbdc5, .0007);
  for (const i of SIGNS) for (const j of SIGNS) {
    c(i * (w / 2 - .015), 0, j * (d / 2 - .015), .009, .003, GREY);
  }
  disc(kit, x, .018, front - .0004, .005, 0x972937, .0006);
  disc(kit, x, .018, front - .00025, .0046, 0xff4242, .0004);
  disc(kit, x, .018, front - .00005, .00085, BLACK, .0001);
  b(x, .029, front - .0004, .006, .014, .0006, BLACK);
  b(x - .0016, .03, front - .0001, .0015, .012, .0002, GREY);
  for (const y of [.048, .055]) disc(kit, x, y, front - .0003, .00095, INK, .0006);
  badge(kit, h / 2 + .0015, front - .00035);
  vents(kit, -1);
  if (model === 'evo4') vents(kit, 1);
  rear(kit);
}

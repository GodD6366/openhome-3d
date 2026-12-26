import * as THREE from 'three';

import { disc } from './detail.js';
import { GREY, INK, IVORY, SIGNS, SILVER, STEEL, WHITE, defineModels } from './kit.js';

import type { ModelKit } from './kit.js';

const CHARCOAL = 0x212122, CHROME = 0xb6b9b8, LINEN = 0xe8e5db;
type Point = [number, number, number];

function tube({ add }: ModelKit, points: Point[], r: number, color: number) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(curve, points.length * 5, r, 7, false), 0, 0, 0, color);
}

/** 圆角切面用于浴室镜和台盆内壁。 */
export function bathOutline(w: number, h: number, r: number) {
  const path = new THREE.Shape();
  const a = w / 2 - r, b = h / 2 - r;
  for (let i = 0; i < 4; i++) {
    path.absarc(i === 0 || i === 3 ? a : -a, i < 2 ? b : -b, r, i * Math.PI / 2, (i + 1) * Math.PI / 2, false);
  }
  path.closePath();
  return path;
}

function plate({ add }: ModelKit, w: number, h: number, r: number, y: number, z: number, depth: number, color: number) {
  const geo = new THREE.ExtrudeGeometry(bathOutline(w,h,r), {
    depth, bevelEnabled: false, curveSegments: 6,
  });
  add(geo, 0, y, z, color);
}

function bottle({ c, b }: ModelKit, x: number, y: number, z: number, r: number, h: number, color: number, pump = false) {
  const body = h * (pump ? .73 : .82);
  c(x, y, z, r, body, color);
  c(x, y + body, z, r * .65, h * .1, pump ? WHITE : LINEN);
  c(x, y + h * .24, z, r + .0007, h * .27, 0xe7e3d7);
  if (pump) {
    c(x, y + body + h * .1, z, .006, h * .14, SILVER);
    b(x - .012, y + h - .009, z, .046, .009, .016, WHITE, .003);
  } else c(x, y + h * .92, z, r * .65, h * .08, WHITE);
}

/** 陶瓷台面保留开孔，逐圈收小横截面形成内凹盆底。 */
export function ceramicVanity(kit: ModelKit) {
  const { b, c, w, d, h, add } = kit;
  b(0, .194, -.014, w - .018, h - .35, d - .04, 0x766e63);
  b(0,h-.152,-d/2+.02,w-.026,.116,.026,LINEN);
  for (const side of SIGNS) b(side * (w / 2 - .011), .19, -.01, .018, h - .227, d - .018, LINEN, .003);
  const step = (h - .24) / 2;
  for (let i = 0; i < 2; i++) {
    const y = .193 + i * step;
    b(0, y, d / 2 - .014, w - .043, step - .006, .024, 0xddd6c8, .004);
    b(0, y + .021, d / 2, w - .086, step - .048, .008, 0xe7dfd3, .004);
    disc(kit, 0, y + step - .075, d / 2 + .014, .01, 0x987848, .02);
    disc(kit, 0, y + step - .075, d / 2 + .026, .015, 0xc4a871, .008);
  }
  const basinW = w - .191, basinD = d - .17, offset = .042;
  const top = bathOutline(w + .01, d + .008, .015);
  top.holes.push(new THREE.Path(bathOutline(basinW, basinD, .064).getPoints(8).map(p => new THREE.Vector2(p.x, p.y - offset))));
  const rim = new THREE.ExtrudeGeometry(top, { depth: .034, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 8 });
  add(rim.rotateX(-Math.PI / 2), 0, h - .038, 0, WHITE);
  const vertices: number[] = [], indices: number[] = [];
  for (const [step, drop] of [[0,.037],[.012,.092],[.03,.124],[.058,.137],[.083,.14]]) {
    const loop = bathOutline(basinW - 2 * step, basinD - 2 * step, .064 - step / 2).getPoints(8);
    const start = vertices.length / 3;
    for (const [i,p] of loop.entries()) {
      vertices.push(p.x, h - drop, p.y + offset);
      if (start && i > 0) {
        const a = start + i, t = a - loop.length;
        indices.push(t - 1, a, t, t - 1, a - 1, a);
      }
    }
  }
  const bowl = new THREE.BufferGeometry();
  bowl.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  bowl.setIndex(indices);
  bowl.computeVertexNormals();
  add(bowl, 0, 0, 0, 0xe9ebe8);
  b(0, h - .151, offset, basinW - .12, .012, basinD - .13, 0xe9ebe8);
  c(0, h - .14, 0, .035, .009, STEEL);
  c(0, h - .131, 0, .032, .004, SILVER);
  const rear = -d / 2 + .071;
  c(0, h, rear, .029, .012, STEEL);
  c(0, h + .012, rear, .022, .154, CHROME);
  c(0, h + .109, rear + .071, .018, .151, CHROME, Math.PI / 2);
  c(0, h + .087, rear + .14, .015, .019, STEEL);
  b(-.038, h + .169, rear, .112, .009, .022, CHROME, .004);
  bottle(kit, -w * .375, h, rear, .034, .155, 0x42979a);
  bottle(kit, -w * .26, h, rear, .03, .115, 0xc89b7b);
  bottle(kit, w * .31, h, rear, .034, .177, IVORY, true);
}

export function haloGlass(w: number, h: number, d: number) {
  return { width: w - .018, height: h - .018, y: h / 2, z: d / 2 + .002, radius: .057 };
}

export function haloMirror(kit: ModelKit) {
  const { b, w, h, d } = kit;
  const glass = haloGlass(w, h, d);
  plate(kit, w - .046, h - .046, .052, h / 2, -d / 2, d - .014, 0xcfc9bf);
  plate(kit, w, h, .065, h / 2, d / 2 - .014, .01, 0xfffbea);
  plate(kit, glass.width, glass.height, glass.radius, glass.y, glass.z - .006, .004, 0x879494);
  for (const i of SIGNS) {
    b(i * .024, .074, glass.z + .003, .022, .022, .002, 0x4c94fe);
    b(i * .024, .077, glass.z + .0045, .016, .016, .001, 0x293d56);
    b(i * .024, .081, glass.z + .0055, .004, .008, .001, 0x93e2ff);
  }
}

export function handShower(kit: ModelKit) {
  const { b, c } = kit;
  b(0, 1.24, .022, .068, .855, .037, CHARCOAL, .004);
  c(.009, 1.948, .071, .026, .076, CHARCOAL, 0, Math.PI / 2);
  for (const side of SIGNS) disc(kit, side * .124, 1.003, .03, .046, GREY, .052);
  b(0, .965, .096, .356, .054, .134, CHARCOAL, .009);
  for (let i = -2; i <= 2; i++) b(i * .042, .98, .163, .026, .005, .002, STEEL);
  c(-.106, 1.02, .108, .019, .206, CHARCOAL);
  tube(kit, [[-.06,.98,.095],[-.117,.464,.15],[.114,.452,.182],[.135,.97,.113]], .008, CHARCOAL);
  tube(kit, [[.044,.975,.106],[.146,.353,.145],[.294,.284,.173],[.271,.897,.183],[.166,1.044,.154]], .008, CHARCOAL);
  b(.07, 1.024, .124, .246, .036, .04, CHARCOAL, .013, 0, -.11);
}

export const bathDetails = defineModels({
  tiledWall: {
    defaults: { width: 1200, height: 2616 },
    build({ w, h, add }) {
      // 单面墙砖从背面不可见，俯视户型时不会额外遮挡设备。
      add(new THREE.PlaneGeometry(w,h), 0,h/2,0,0x918a80);
      const cols = Math.max(1, Math.round(w / .83));
      const rows = Math.ceil(h / .45);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const y = j * .45, height = Math.min(.45, h - y);
        add(new THREE.PlaneGeometry(w / cols - .0025, height - .0025),
          w * ((i + .5) / cols - .5), y + height / 2, .001, (i + j) % 2 ? 0xd9d4cb : 0xd7d2c9);
      }
    },
  },
  bathWindow: {
    fade: true,
    defaults: { width: 740, height: 1460 },
    build({ b, w, h }) {
      for (const side of SIGNS) {
        b(side*(w/2-.022),0,.022,.044,h,.058,CHARCOAL);
        b(0,side < 0 ? 0 : h-.043,.022,w,.043,.058,CHARCOAL);
        b(side*(w/2-.052),.045,.032,.014,h-.09,.016,0x373943);
      }
      b(w/2-.061,h*.48,.062,.038,.095,.046,INK,.005);
      b(w/2-.121,h*.48+.043,.091,.155,.02,.027,CHARCOAL,.005);
      b(0,-.018,.059,w+.022,.032,.198,LINEN,.004);
    },
  },
  tissuePouch: {
    fade: true,
    build(kit) {
      const { b, add } = kit;
      const red = 0xc8282d;
      disc(kit, 0, .406, .017, .025, 0xe4b44e, .032);
      for (const side of SIGNS) {
        tube(kit, [[0,.404,.035],[side*.027,.391,.074],[side*.034,.356,.101]], .003, GREY);
      }
      b(0, .071, .052, .202, .303, .098, IVORY, .012);
      b(0, .067, .052, .202, .033, .1, red, .007);
      // 红白格封边与蝴蝶结，底部露出带褶皱的纸巾。
      for (let i = -5; i <= 5; i++) for (let j = 0; j < 5; j++) {
        const color = i % 2 && j % 2 ? red : i % 2 || j % 2 ? 0xee8983 : WHITE;
        b(i * .018, .282 + j * .018, .101, .018, .018, .002, color);
      }
      for (const side of SIGNS) {
        disc(kit, side * .016, .18, .103, .017, red);
        b(side * .015, .151, .103, .011, .032, .002, red, 0, 0, side * .36);
      }
      disc(kit, 0, .18, .105, .01, 0xe85145);
      const tissue = new THREE.PlaneGeometry(.129, .08, 24, 3);
      const pos = tissue.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        pos.setXYZ(i, x * (1 - y * 3), y + .003 * Math.sin(x * 105), .007 * Math.sin(x * 181));
      }
      tissue.computeVertexNormals();
      add(tissue, 0, .044, .056, WHITE);
    },
  },
  showerDrain: {
    build({ b }) {
      b(0,.002,0,.115,.003,.115,STEEL);
      for (let i = -4; i <= 4; i++) b(0,.005,i*.01,.089,.001,.005,CHARCOAL);
      b(0,.006,0,.024,.001,.024,CHROME);
    },
  },
});

import * as THREE from 'three';

import { GREY, parts, SIGNS, SILVER, STEEL, WHITE } from './kit.js';

import type { ModelDefinition } from './kit.js';

/** 顶槽下沿为零点，drop 为从收起到放下的行程百分比。吊索伸缩，杆身保持原有厚度。 */
export const airer: ModelDefinition = {
  defaults: { width: 1900, height: 65 },
  light: 'single',
  build({ b, w, h, depth, variant }) {
    const dual = variant === 'dual';
    const d = (depth ?? (dual ? 410 : 175)) / 1000;
    b(0, .008, 0, w - .027, h - .008, d - .014, WHITE, .012);
    b(0, 0, 0, w, .012, d, 0xe1e3e5, .005);
    b(0, -.003, 0, w * .984, .005, d * .92, WHITE, .002);
    for (const side of dual ? SIGNS : [0]) {
      const z = side * d * .418;
      b(0, -.006, z, w * .958, .005, .043, GREY);
      b(0, -.008, z, w * .953, .004, .032, WHITE);
      b(0, h - .001, z, w * .96, .003, .022, SILVER, .001);
    }
    if (dual) {
      b(0, -.005, 0, w * .93, .003, d * .62, SILVER);
      b(0, -.007, 0, w * .92, .003, d * .59, 0xfff9ed);
    } else {
      for (const side of SIGNS) b(0, -.005, side * .047, w * .89, .003, .023, 0xfff9ed);
    }
  },
  attach(mesh, { w, depth, variant }) {
    const dual = variant === 'dual';
    const d = (depth ?? (dual ? 410 : 175)) / 1000;
    for (const side of dual ? SIGNS : [0]) {
      const rod = parts(), cables = parts();
      for (const end of SIGNS) cables.cylinder(end * w * .407, -1, 0, .005, 1, STEEL);
      rod.box(0, -.019, 0, w * .95, .019, .032, WHITE, .005);
      rod.box(0, -.043, 0, w * .94, .007, .012, SILVER);
      for (let i = 0; i <= 16; i++) {
        const x = (i - 8) * w * .056;
        rod.box(x, -.037, 0, w * .043, .019, .012, SILVER);
        rod.box(x, -.035, 0, w * .043, .017, .013, WHITE);
      }
      for (const [name, group] of [['rod', rod], ['cables', cables]] as const) {
        const part = new THREE.Mesh(group.build(), mesh.material);
        part.name = name;
        part.position.z = side * d * .418;
        part.visible = false;
        part.castShadow = true;
        mesh.add(part);
      }
    }
  },
  sync(mesh, { drops }) {
    for (let i = 0; i < mesh.children.length; i += 2) {
      const rod = mesh.children[i], cables = mesh.children[i + 1];
      const position = drops?.[i / 2];
      if (position == null || !Number.isFinite(position)) continue;
      const distance = THREE.MathUtils.clamp(position, 0, 100) * .012;
      rod.visible = cables.visible = distance > 0;
      rod.position.y = -distance;
      cables.scale.y = distance || 1;
    }
  },
};

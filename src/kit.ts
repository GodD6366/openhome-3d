import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const IVORY = 0xfffaf1, WHITE = 0xfaffff, STONE = 0xded5c9, OAK = 0xc39670, WALNUT = 0x714334;
export const INK = 0x232632, BLACK = 0x121623, STEEL = 0x858993, GLASS = 0x263747, SILVER = 0xc2ccd2;
export const SAND = 0xe2b98f, PIPING = 0xc39267, GREY = 0x525867;
export const SIGNS = [-1, 1];

/** 每件家具以底面中心为原点，正面朝 +Z。把小部件烘焙到同一个网格，保留逐件拾取。 */
export function parts() {
  const pieces: THREE.BufferGeometry[] = [];
  function add(geometry: THREE.BufferGeometry, x: number, y: number, z: number, color: number,
    shade?: (x: number, y: number, z: number) => number) {
    const mesh = geometry.index ? geometry.toNonIndexed() : geometry;
    mesh.deleteAttribute('uv');
    mesh.translate(x, y, z);
    const position = mesh.getAttribute('position');
    const count = position.count;
    const rgb = new THREE.Color(color);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const light = shade ? shade(position.getX(i), position.getY(i), position.getZ(i)) : 1;
      colors[i * 3] = rgb.r * light;
      colors[i * 3 + 1] = rgb.g * light;
      colors[i * 3 + 2] = rgb.b * light;
    }
    mesh.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pieces.push(mesh);
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number,
    color: number, radius = 0, pitch = 0, roll = 0) {
    const geo = radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new THREE.BoxGeometry(w, h, d);
    geo.rotateX(pitch).rotateZ(roll);
    add(geo, x, y + h / 2, z, color);
  }
  function cylinder(x: number, y: number, z: number, radius: number, height: number, color: number,
    pitch = 0, roll = 0) {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 24);
    geo.rotateX(pitch).rotateZ(roll);
    add(geo, x, y + height / 2, z, color);
  }
  function build() {
    const merged = mergeGeometries(pieces);
    for (const part of pieces) part.dispose();
    return merged;
  }
  return { box, cylinder, add, build };
}


/** 模型只接收外观参数，单位为毫米。坐标、设备注册信息与权限均属于调用方。 */
export interface ModelSpec {
  model: string;
  width?: number;
  height?: number;
  depth?: number;
  variant?: string;
}
export type ModelMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

export interface ModelDefinition {
  defaults?: Pick<ModelSpec, 'width' | 'depth' | 'height'>;
  build: (kit: ModelKit) => void;
  /** 在简洁视图中保留的固定家具。已关联的设备由宿主独立保留。 */
  landmark?: boolean;
  /** 可选的精简外形，共用完整模型的位置、材质和交互。 */
  compact?: (kit: ModelKit) => void;
  fade?: boolean;
  overhead?: boolean;
  light?: 'main' | 'strip' | 'pair' | 'single';
  attach?: (mesh: ModelMesh, kit: ModelKit) => void;
  sync?: (mesh: ModelMesh, state: ModelState) => void;
}

/** 保留键名联合类型，各分类共享统一且只读的组件接口。 */
export function defineModels<Key extends string>(definitions: Record<Key, ModelDefinition>) {
  return Object.freeze(definitions);
}

export interface ModelState {
  selected: boolean;
  simplified?: boolean;
  powered?: boolean;
  temperature?: number;
  humidity?: number;
  opening?: number;
  drops?: readonly (number | undefined)[];
}
export type ModelKit = ReturnType<typeof makeKit>;

/** 简化为连续台面和素色底座，不改变放在台面上的设备高度。 */
export function plainCounter({ b, w, h, d }: ModelKit) {
  b(0, .025, 0, w - .014, h - .067, d - .022, 0xbab6b0, .017);
  b(0, h - .042, 0, w, .042, d, IVORY, .012);
}

/** 几何使用米，box 和 cylinder 的 y 为底边，add 为几何中心。 */
export function makeKit({ model, width, height, depth, variant }: ModelSpec) {
  const { box: b, cylinder: c, add, build } = parts();
  const w = (width ?? 600) / 1000, h = (height ?? 900) / 1000, d = (depth ?? 600) / 1000;
  const legs = (x: number, z: number, top: number, color: number, r = .022) => {
    for (const i of SIGNS) for (const j of SIGNS) c(x * i, 0, z * j, r, top, color);
  };
  function doors(width: number, bottom: number, height: number, front: number, n: number) {
    for (let i = 0; i < n; i++) {
      b((i + .5) * width / n - width / 2, bottom, front, width / n - .009, height, .025, IVORY, .004);
    }
  }
  return { b, c, add, build, w, h, d, legs, doors, model, variant, width, depth, height };
}

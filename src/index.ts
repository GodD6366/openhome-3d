import * as THREE from 'three';

import { accessories } from './accessories.js';
import { appliances } from './appliances.js';
import { bathroom } from './bathroom.js';
import { bedroom } from './bedroom.js';
import { fixtures } from './fixtures.js';
import { defineModels, makeKit, STONE } from './kit.js';
import { kitchen } from './kitchen.js';
import { living } from './living.js';
import { office } from './office.js';

import type { ModelDefinition, ModelMesh, ModelSpec } from './kit.js';

export { createModelEffect } from './effects.js';
export type { ModelEffect } from './effects.js';
export type { ModelDefinition, ModelKit, ModelMesh, ModelSpec, ModelState } from './kit.js';

/** One registration site for both the runtime and the offline catalog. */
export const MODEL_GROUPS = Object.freeze({
  accessories, appliances, bathroom, bedroom, fixtures, kitchen, living, office,
});
type Groups = typeof MODEL_GROUPS;
export type ModelKey = { [Group in keyof Groups]: keyof Groups[Group] }[keyof Groups];

function collectModels() {
  const definitions = Object.create(null) as Record<ModelKey, ModelDefinition>;
  for (const group of Object.values(MODEL_GROUPS)) {
    for (const [key, definition] of Object.entries(group)) {
      if (Object.hasOwn(definitions, key)) throw new Error('Duplicate model key: ' + key);
      definitions[key as ModelKey] = definition;
    }
  }
  return defineModels(definitions);
}

export const COMPONENTS = collectModels();

const placeholder: ModelDefinition = {
  build({ b, w, h, d }) { b(0, 0, 0, w, h, d, STONE, .024); },
};

/** 未知型号使用中性占位模型，配置文件不能加载外部代码。 */
export function component(model: string): ModelDefinition {
  return Object.hasOwn(COMPONENTS, model) ? COMPONENTS[model as ModelKey] : placeholder;
}

function modelKit(spec: ModelSpec, definition: ModelDefinition) {
  return makeKit({
    model: spec.model, variant: spec.variant,
    width: spec.width ?? definition.defaults?.width,
    depth: spec.depth ?? definition.defaults?.depth,
    height: spec.height ?? definition.defaults?.height,
  });
}

/** 仅为提供精简外形的组件创建备用几何，交由宿主按需切换和释放。 */
export function createCompactGeometry(spec: ModelSpec, definition = component(spec.model)) {
  if (!definition.compact) return;
  const kit = modelKit(spec, definition);
  definition.compact(kit);
  return kit.build();
}

/** 每次创建独立的几何和材质，实例独立响应选中、开度等状态。 */
export function createModel(spec: ModelSpec, definition = component(spec.model)): ModelMesh {
  const kit = modelKit(spec, definition);
  definition.build(kit);
  const mesh = new THREE.Mesh(kit.build(), new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .7, metalness: .025,
  }));
  mesh.castShadow = !definition.overhead;
  mesh.receiveShadow = true;
  mesh.name = spec.model;
  definition.attach?.(mesh, kit);
  return mesh;
}

// Host scene geometry uses the same basis as the catalog models.
export { OAK, parts, SIGNS } from './kit.js';
export { bathOutline, haloGlass } from './bath-details.js';
export { FLUSH_DOOR_HEIGHT, flushDoor, MIRROR_SIZE, mirrorGlass } from './living.js';

import assert from 'node:assert/strict';
import { Mesh } from 'three';
import {
  COMPONENTS, component, createCompactGeometry, createModel, createModelEffect,
} from '../dist/index.js';

function validateGeometry(geometry, name) {
  const { position, color } = geometry.attributes;
  assert(position.count > 0, name + ' has no vertices');
  assert.equal(position.count, color.count, name + ' has incomplete vertex colors');
  for (const [key, attribute] of Object.entries(geometry.attributes)) {
    assert(attribute.array.every(Number.isFinite), name + ' invalid ' + key);
  }
  geometry.computeBoundingBox();
  assert(!geometry.boundingBox.isEmpty(), name + ' has empty bounds');
}

function release(mesh) {
  mesh.traverse(part => part.geometry?.dispose());
  mesh.material.dispose();
}

const inventory = Object.keys(COMPONENTS);
assert(inventory.length > 0);
for (const model of inventory) {
  const def = component(model);
  const mesh = createModel({ model });
  assert(mesh instanceof Mesh);
  validateGeometry(mesh.geometry, model);
  const compact = createCompactGeometry({ model });
  if (compact) {
    validateGeometry(compact, model + ' (compact)');
    compact.dispose();
  }
  if (def.sync) {
    for (const value of [0, 50, 100, 0]) {
      def.sync(mesh, { selected: !!value, powered: !!value, opening: value, drops: [value, value], humidity: value });
      mesh.updateMatrixWorld(true);
      mesh.traverse(part => assert(part.matrixWorld.elements.every(Number.isFinite), model + ' invalid transform'));
    }
  }
  release(mesh);
}

// Curtains move their vertices in local space, independent of the parent transform.
function pose(mesh) {
  return mesh.geometry.attributes.position.array.slice();
}
const curtain = createModel({ model: 'curtain' });
const other = createModel({ model: 'curtain' });
const initial = pose(other);
const sync = component('curtain').sync;
sync(curtain, { selected: false, opening: 0 });
const closed = pose(curtain);
sync(curtain, { selected: false, opening: 100 });
assert.notDeepEqual(pose(curtain), closed);
sync(curtain, { selected: false, opening: 0 });
assert.deepEqual(pose(curtain), closed);
assert.deepEqual(pose(other), initial);
release(curtain);
release(other);

const breeze = createModelEffect({ model: 'vent' }, { kind: 'cool' });
assert(breeze.root.children.length > 0);
breeze.update(1);
breeze.dispose();
assert.equal(breeze.root.children.length, 0);
const fallback = createModel({ model: '__proto__' });
validateGeometry(fallback.geometry, 'unknown key');
release(fallback);
process.stdout.write('Validated ' + inventory.length + ' models, states, fallback and effect cleanup.\n');

import { Box3, Vector3 } from 'three';

import { MODEL_GROUPS, createModel } from '../dist/index.js';

const key = process.argv[2];
const models = [];
for (const [group, entries] of Object.entries(MODEL_GROUPS)) {
  for (const [model, definition] of Object.entries(entries)) {
    if (key && key !== model) continue;
    const record = {
      model, source: 'src/' + group + '.ts',
      defaultsMm: definition.defaults ?? {},
      dynamic: !!definition.sync, compact: !!definition.compact,
      overhead: !!definition.overhead, light: definition.light ?? null,
    };
    if (key) {
      const mesh = createModel({ model });
      const size = new Box3().setFromObject(mesh).getSize(new Vector3()).multiplyScalar(1000).round();
      record.boundsMm = { width: size.x, height: size.y, depth: size.z };
      mesh.traverse(child => child.geometry?.dispose());
      mesh.material.dispose();
    }
    models.push(record);
  }
}
if (!models.length) {
  process.stderr.write('Unknown model. Run pnpm --silent run models for available keys.\n');
  process.exitCode = 1;
}
process.stdout.write(JSON.stringify(models, null, 2) + '\n');

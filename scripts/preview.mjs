import { copyFile, cp, mkdir, readdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dest = join(root, 'dist/preview');
await cp(join(root, 'preview'), dest, { recursive: true });
async function copy(from, to) {
  const file = join(dest, to);
  await mkdir(dirname(file), { recursive: true });
  await copyFile(join(root, from), file);
}
for (const file of await readdir(join(root, 'dist'))) {
  if (file.endsWith('.js')) await copy('dist/' + file, 'models/' + file);
}
await copy('LICENSE', 'LICENSE.txt');
for (const file of ['LICENSE', 'build/three.core.min.js', 'build/three.module.min.js',
  'examples/jsm/controls/OrbitControls.js', 'examples/jsm/geometries/RoundedBoxGeometry.js',
  'examples/jsm/utils/BufferGeometryUtils.js']) {
  await copy('node_modules/three/' + file, 'three/' + file);
}

if (process.argv.includes('--serve')) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 4183);
  const files = new Set(await readdir(dest, { recursive: true }));
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  createServer(async (req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html';
    try {
      if (!files.has(name)) return res.writeHead(404).end();
      const data = await readFile(join(dest, name));
      res.writeHead(200, { 'Content-Type': (types[extname(name)] || 'text/plain') + '; charset=utf-8' }).end(data);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(port, host, () => process.stdout.write('http://' + host + ':' + port + '/\n'));
}

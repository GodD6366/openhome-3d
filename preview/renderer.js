import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { component, createModel } from './models/index.js';

// 商品预览按正立视角展示。宿主中摄像机保持倒装，仪表只使用宿主提供的读数。
function previewModel(model, variant) {
  const mesh = createModel({ model, variant });
  if (model === 'camera') mesh.rotation.z = Math.PI;
  return mesh;
}

const directions = {
  '3d': [.68, .45, 1], front: [0, 0, 1], back: [0, 0, -1],
  left: [-1, 0, 0], right: [1, 0, 0], top: [0, 1, .00001],
};

function dispose(mesh) {
  mesh.traverse(part => part.geometry?.dispose());
  mesh.material.dispose();
}

// 缩略图与大图共用一个 WebGL 上下文。仅在视角、尺寸或模型变化时渲染。
export function createViewer(viewport) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  viewport.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .001, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minZoom = .45;
  controls.maxZoom = 6;
  const key = new THREE.DirectionalLight(0xfff6ec, 2.1);
  key.position.set(-3, 5, 3);
  const rim = new THREE.DirectionalLight(0xe5f5ff, 1.3);
  rim.position.set(2, 3, -4);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdadfea, 1.64), key, rim);

  let current;
  let angle = '3d';
  function draw() {
    renderer.render(scene, camera);
  }

  function fit(mesh, width, height, view, padding) {
    // 收起的吊索等隐藏部件不参与取景与尺寸标注。
    const bounds = new THREE.Box3();
    mesh.updateMatrixWorld(true);
    mesh.traverseVisible(part => {
      if (!part.geometry) return;
      part.geometry.computeBoundingBox();
      bounds.union(part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld));
    });
    const size = bounds.getSize(new THREE.Vector3());
    bounds.getCenter(controls.target);
    const direction = new THREE.Vector3(...directions[view]);
    if (view === '3d' && mesh.name === 'massager') direction.set(-.58, size.y > .2 ? .22 : .72, 1);
    if (view === '3d' && mesh.name === 'thermometer') direction.set(.3, .19, 1);
    if (view === '3d' && mesh.name === 'camera') direction.set(.29, .15, 1);
    if (view === '3d' && mesh.name === 'sink') direction.set(.45, 1.64, 1);
    if (view === '3d' && mesh.name === 'evo2') direction.x *= -1;
    if (view === '3d' && mesh.name === 'rtx5080Fe') direction.set(-.49, .33, 1);
    if (view === '3d' && size.y < size.z * .18) direction.y = 1.4;
    if (view === '3d' && ['airer', 'ceiling', 'downlight', 'spot', 'bathFan'].includes(mesh.name)) direction.y = -1.4;
    camera.position.copy(direction.normalize().multiplyScalar(10)).add(controls.target);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();
    // 按投影后的宽高取景，兼顾细长的灯带和高柜。
    const extent = bounds.applyMatrix4(camera.matrixWorldInverse).getSize(new THREE.Vector3());
    const aspect = width / height;
    const half = Math.max(extent.x / aspect, extent.y) * padding / 2;
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half, zoom: 1 });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    controls.update();
    draw();
    return size.multiplyScalar(1000).round().toArray();
  }

  function thumbnail(target) {
    const { model, variant } = target.dataset;
    const mesh = previewModel(model, variant);
    if (model === 'thermometer') component(model).sync(mesh, { selected: false, temperature: 23.6, humidity: 55 });
    if (model === 'airer') component(model).sync(mesh, { selected: false, drops: [30, 21] });
    scene.add(mesh);
    try {
      fit(mesh, target.width, target.height, '3d', 1.32);
      const context = target.getContext('2d');
      context.shadowColor = 'rgba(32, 51, 50, .16)';
      context.shadowOffsetY = 12;
      context.shadowBlur = 15;
      context.drawImage(canvas, 0, 0);
    } finally {
      scene.remove(mesh);
      dispose(mesh);
    }
  }

  function resize() {
    if (!current || !viewport.clientWidth) return;
    const ratio = Math.min(devicePixelRatio, 2);
    return fit(current, viewport.clientWidth * ratio, viewport.clientHeight * ratio, angle, 1.58);
  }

  function clear() {
    if (!current) return;
    scene.remove(current);
    dispose(current);
    current = undefined;
  }

  function show(entry, variant, active, view) {
    clear();
    angle = view;
    current = previewModel(entry.model, variant);
    entry.definition.sync?.(current, {
      selected: active, powered: active, temperature: active ? 26.8 : 23.6, humidity: active ? 37 : 55,
      opening: active ? 80 : 0, drops: active ? [65, 40] : [0, 0],
    });
    scene.add(current);
    return resize();
  }

  controls.addEventListener('change', () => { if (current) draw(); });
  new ResizeObserver(resize).observe(viewport);
  return { thumbnail, show, clear };
}

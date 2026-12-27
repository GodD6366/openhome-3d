import { MODEL_GROUPS } from './models/index.js';
import { groups, labels, variants } from './labels.js';
import { products } from './products.js';
import { createViewer } from './renderer.js';

const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const query = $('q'), kind = $('kind'), variant = $('variant');
const entries = [];
const source = $('source');
const types = { product: '实物型号', part: '产品部件', approximate: '近似外观', generic: '通用模型' };
const modelKey = (model, option) => option ? model + '/' + option : model;
// 这三类的默认几何已有对应的命名外观，避免重复列出相同设备。
const namedDefaults = new Set(['massager', 'airer', 'smartPlug']);
let group = '', selected, viewer, angle, active;
const normalize = text => text.toLowerCase().replace(/[\s_-]/g, '');
const pending = new Set();
let frame;

function queue() {
  if (frame || dialog.open || !pending.size) return;
  frame = requestAnimationFrame(() => {
    frame = undefined;
    if (dialog.open) return;
    const canvas = pending.values().next().value;
    pending.delete(canvas);
    try {
      viewer.thumbnail(canvas);
      canvas.dataset.ready = 'true';
      observer.unobserve(canvas);
    } catch (error) {
      console.error('模型预览失败', canvas.dataset.model, error);
      canvas.replaceWith('预览失败');
    }
    queue();
  });
}

const observer = new IntersectionObserver(changes => {
  for (const { target, isIntersecting } of changes) {
    if (isIntersecting) pending.add(target);
    else pending.delete(target);
  }
  queue();
}, { rootMargin: '300px' });

function updatePreview() {
  const key = modelKey(selected.model, variant.value);
  const product = products[key];
  $('category').textContent = (groups[selected.group] ?? selected.group) + ' · ' + types[product?.kind ?? 'generic'];
  $('title').textContent = product?.name ?? selected.label;
  $('key').textContent = key;
  $('reference').hidden = !product;
  $('productCode').textContent = product?.code ?? '';
  $('official').href = product?.url ?? '';
  $('official').textContent = key === 'sink' ? '净水器资料 ↗' : '官方产品资料 ↗';
  $('toggle').setAttribute('aria-pressed', String(active));
  for (const button of $('angles').children) {
    button.setAttribute('aria-pressed', String(angle === button.dataset.view));
  }
  const size = viewer.show(selected, variant.value || undefined, active, angle);
  $('size').textContent = '模型宽 × 高 × 深（毫米） ' + size.join(' × ');
  if (selected.model === 'thermometer') {
    $('size').append(document.createElement('br'), '温湿度为演示数据');
  }
  if (key === 'sink') {
    $('size').append(document.createElement('br'), '槽深约 ' + selected.definition.defaults.height + ' 毫米（估算）');
  }
}

function openPreview(entry) {
  selected = entry;
  active = false;
  angle = '3d';
  variant.replaceChildren(...entry.options.map(option => {
    const product = products[modelKey(entry.model, option)];
    return new Option(product?.name ?? (option || '默认外观'), option);
  }));
  variant.value = entry.option;
  variant.hidden = entry.options.length === 1;
  $('toggle').hidden = !entry.definition.sync;
  dialog.showModal();
  updatePreview();
}

dialog.onclose = () => { viewer.clear(); queue(); };
$('close').onclick = () => dialog.close();
$('angles').onclick = event => {
  if (!event.target.dataset.view) return;
  angle = event.target.dataset.view;
  updatePreview();
};
variant.onchange = updatePreview;
$('toggle').onclick = () => { active = !active; updatePreview(); };

function addCard(group, model, definition, options, option) {
  const id = modelKey(model, option);
  const product = products[id];
  const type = product?.kind ?? 'generic';
  const label = labels[model] ?? model;
  const card = document.createElement('button');
  card.className = 'card';
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 332;
  canvas.dataset.model = model;
  if (option) canvas.dataset.variant = option;
  const title = document.createElement('b');
  title.textContent = product?.name ?? label;
  const key = document.createElement('code');
  key.textContent = product?.code ?? id;
  const tag = document.createElement('small');
  tag.textContent = types[type];
  tag.dataset.type = type;
  card.append(canvas, tag, title, key);
  const keywords = [id, label, groups[group] ?? group, group, product?.name, product?.code];
  if (product?.name.includes('Xiaomi')) keywords.push('小米');
  if (product?.code) keywords.push('米家', '小米');
  if (!option) keywords.push(...options.filter(v => !products[modelKey(model, v)]));
  const search = keywords.filter(Boolean).map(normalize).join(' ');
  const entry = { model, label, group, definition, card, options, option, search, type };
  entries.push(entry);
  if (viewer) {
    card.onclick = () => openPreview(entry);
    observer.observe(canvas);
  } else {
    card.disabled = true;
    canvas.remove();
  }
  $('grid').append(card);
}

function filter() {
  const words = query.value.trim().split(/\s+/).map(normalize);
  let count = 0;
  for (const entry of entries) {
    const match = kind.value === 'variants' ? entry.options.length > 1 : !kind.value || entry.definition[kind.value];
    entry.card.hidden = !(match && (!source.value || source.value === entry.type) && (!group || entry.group === group) && words.every(word => entry.search.includes(word)));
    if (!entry.card.hidden) count++;
  }
  $('count').textContent = count === entries.length ? models.length + ' 个模型 · ' + count + ' 个条目' : count + ' / ' + entries.length + ' 个条目';
  $('empty').hidden = count !== 0;
  for (const button of $('groups').children) button.setAttribute('aria-pressed', String(group === button.dataset.group));
}

try {
  viewer = createViewer($('viewport'));
} catch (error) {
  console.error('WebGL 初始化失败', error);
  $('error').hidden = false;
  $('grid').before($('error'));
}
const categories = new Set(['', ...Object.keys(groups), ...Object.keys(MODEL_GROUPS)]);
for (const id of categories) {
  if (id && !MODEL_GROUPS[id]) continue;
  const button = document.createElement('button');
  button.dataset.group = id;
  button.textContent = id ? groups[id] ?? id : '全部';
  button.onclick = () => { group = id; filter(); };
  $('groups').append(button);
}
const order = ['sofa', 'bed', 'evo4', 'washer', 'officeChair', 'planter', 'speaker', 'desk', 'vacuum', 'fridge'];
const models = Object.entries(MODEL_GROUPS).flatMap(([id, items]) =>
  Object.entries(items).map(([model, definition]) => ({ id, model, definition })));
const rank = model => order.includes(model) ? order.indexOf(model) : order.length;
models.sort((a, b) => rank(a.model) - rank(b.model));
for (const { id, model, definition } of models) {
  const options = [...(namedDefaults.has(model) ? [] : ['']), ...(variants[model] ?? [])];
  for (const option of options) {
    if (!option || products[modelKey(model, option)]) addCard(id, model, definition, options, option);
  }
}
query.oninput = source.onchange = kind.onchange = filter;
query.value = new URLSearchParams(location.search).get('q') ?? '';
$('reset').onclick = () => { group = query.value = source.value = kind.value = ''; filter(); query.focus(); };
filter();

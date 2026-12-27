import { MODEL_GROUPS } from './models/index.js';
import { groups, labels, variants } from './labels.js';
import { createViewer } from './renderer.js';

const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const query = $('q'), kind = $('kind'), variant = $('variant');
const entries = [];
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
      viewer.thumbnail(canvas.dataset.model, canvas);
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
  $('toggle').setAttribute('aria-pressed', String(active));
  for (const button of $('angles').children) {
    button.setAttribute('aria-pressed', String(angle === button.dataset.view));
  }
  const size = viewer.show(selected, variant.value || undefined, active, angle);
  $('size').textContent = '宽 × 高 × 深（毫米） ' + size.join(' × ');
}

function openPreview(entry) {
  selected = entry;
  active = false;
  angle = '3d';
  $('category').textContent = groups[entry.group] ?? entry.group;
  $('title').textContent = entry.label;
  $('key').textContent = entry.model;
  variant.replaceChildren(new Option('默认外观', ''), ...entry.variants.map(v => new Option(v, v)));
  variant.hidden = !entry.variants.length;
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

function addCard(group, model, definition) {
  const label = labels[model] ?? model;
  const card = document.createElement('button');
  card.className = 'card';
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 332;
  canvas.dataset.model = model;
  const title = document.createElement('b');
  title.textContent = label;
  const key = document.createElement('code');
  key.textContent = model;
  card.append(canvas, title, key);
  const options = variants[model] ?? [];
  const search = [model, label, groups[group] ?? group, group, ...options].map(normalize).join(' ');
  const entry = { model, label, group, definition, card, variants: options, search };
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
    const match = kind.value === 'variants' ? entry.variants.length : !kind.value || entry.definition[kind.value];
    entry.card.hidden = !(match && (!group || entry.group === group) && words.every(word => entry.search.includes(word)));
    if (!entry.card.hidden) count++;
  }
  $('count').textContent = count === entries.length ? count + ' 个模型' : count + ' / ' + entries.length;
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
for (const { id, model, definition } of models) addCard(id, model, definition);
query.oninput = kind.onchange = filter;
$('reset').onclick = () => { group = query.value = kind.value = ''; filter(); query.focus(); };
filter();

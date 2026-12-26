import * as THREE from 'three';

import { MAX_SIZE } from './humidifier.ts';
import { PRO2_HEIGHT } from './speaker-pro2.ts';

import type { ModelSpec } from './kit.ts';

export interface ModelEffect {
  kind: 'heat' | 'cool' | 'fan' | 'dry' | 'extract' | 'purify' | 'humidify' | 'sound' | 'screen' |
    'spin' | 'burn' | 'cycle' | 'water' | 'chill' | 'presence' | 'powered';
  /** 相对强度 0–1，控制流速与扩散范围。 */
  strength?: number;
  part?: 'first' | 'second' | 'both';
}

const BREEZE = `
  float across = vUv.x, t = vUv.y;
  float widthFade = smoothstep(.0, .21, min(across, 1.0-across));
  float fade = (1.0-smoothstep(.0, 1.0, t)) * widthFade;
  // 柔光集中在风口，短小的亮纹依次掠过，末端融进环境光。
  float x = across * 6.0 + .09*sin(t*3.1 + across*4.2 + phase);
  float seed = fract(floor(x)*.618);
  float d = fract(x)-.5;
  float wave = fract(t*.82 - phase*(.58+.09*seed) + seed) - .5;
  float ribbon = exp(-d*d*32.0 - wave*wave*26.0);
  float light = .31*exp(-5.0*t) + .43*ribbon;
  float alpha = fade * (.35 + light + .07*cos(6.283*d)) * opacity;
`;

const FLOW = `
  // 流线的明暗沿真实曲面向外传播，各束的速度和相位略有不同。
  float s = vUv.x, t = vUv.y;
  float u = s * lanes + .064 * t * sin(6.0*t + phase + s*9.0);
  float lane = floor(u);
  float d = abs(fract(u) - .5);
  float seed = fract(sin(lane * 7.15) * 43.6);
  float head = fract(t * 1.15 - phase * (.49 + .15*seed) + seed * 2.5);
  float streak = smoothstep(.0, .42, head) * (1.0 - smoothstep(.42, .61, head));
  float silk = exp(-d*d*54.0) * (.12 + .68*streak);
  float haze = .26 + .16*cos(6.28*d) + .10*streak;
  float edge = smoothstep(0.0, .095, min(s, 1.0-s));
  float fade = (1.0 - smoothstep(.04, 1.0, t)) * edge;
  float light = .52*exp(-t*6.0) + silk;
  float alpha = fade * (haze + light + .22) * opacity;
`;

const ARC = `
  vec2 p = 2.0 * vUv - 1.0;
  float r = length(p);
  float arc = fract(atan(p.y,p.x)/6.283185 + .32 * phase);
  float beam = smoothstep(.08,.88,arc) * (1.0-smoothstep(.88,1.0,arc));
  float light = .25 + .75*beam;
  float alpha = (exp(-90.0*(r-.72)*(r-.72)) * (.4+light) +
    .25 * (1.0-smoothstep(.35,1.0,r))) * opacity;
`;

const PULSE = `
  float r = length(vUv - .5)*2.0;
  float d = fract(r * 2.3 - phase * .74) - .5;
  float light = exp(-76.0*d*d);
  float alpha = (light + .1) * (1.0-smoothstep(.22,1.0,r)) * opacity;
`;

const GLOW = `
  vec2 q = 2.0 * vUv - 1.0;
  float light = exp(-dot(q,q)*1.8);
  float alpha = (.38 + .44*light + .14*sin(2.2*phase + q.x*2.0)) * opacity;
`;

/** 无贴图、无计时器的局部动效。与模型同原点同朝向，调用方统一驱动时钟和回收。 */
export function createModelEffect(spec: ModelSpec, effect: ModelEffect) {
  const { model, variant } = spec;
  const { kind, part } = effect;
  const level = effect.strength ?? .55;
  const strength = Number.isFinite(level) ? THREE.MathUtils.clamp(level, 0, 1) : .55;
  const root = new THREE.Group();
  root.name = model + '-' + kind;
  const phase = { value: 0 };
  const flat = -Math.PI / 2;
  const mint = 0x39efc5, ice = 0x36baff, amber = 0xff962d;
  const parts: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];

  function paint(geometry: THREE.BufferGeometry, body: string, color: number, opacity = 1, lanes = 8) {
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
      uniforms: { phase, opacity: { value: opacity }, lanes: { value: lanes }, tint: { value: new THREE.Color(color) } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 tint;
        uniform float phase, opacity, lanes;
        void main() {
          ${body}
          vec3 color = mix(tint, vec3(1.0), clamp(light * .78, 0.0, .92));
          gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 5;
    root.add(mesh);
    parts.push(mesh);
    return mesh;
  }

  function panel(body: string, color: number, w: number, h: number, x: number, y: number, z: number, pitch = 0) {
    const mesh = paint(new THREE.PlaneGeometry(w, h), body, color);
    mesh.position.set(x, y, z);
    mesh.rotation.x = pitch;
    if (pitch === 0) mesh.material.side = THREE.FrontSide;
  }

  if (model === 'vent' || model === 'bathFan' || model === 'humidifier') {
    const mist = model === 'humidifier';
    const ceiling = model === 'bathFan';
    const bodyHeight = (spec.height ?? MAX_SIZE.height) / 1000;
    const width = mist ? (spec.width ?? MAX_SIZE.width) / 1000
      : (spec.width ?? (ceiling ? 610 : 600)) / 1000;
    const front = (spec.depth ?? (mist ? MAX_SIZE.depth : ceiling ? 330 : 210)) / 2000;
    const h = mist ? bodyHeight * .895 : ceiling ? -.01 : (spec.height ?? 157) / 2000;
    const color = mist ? 0x50cbff : kind === 'heat' ? amber : kind === 'cool' ? ice : kind === 'dry' ? 0xa497ff : 0x70e4df;
    const length = .82 + strength * .32;
    const sheet = new THREE.PlaneGeometry(1, 1, 20, 24);
    const { position, uv } = sheet.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i) - .5, v = uv.getY(i);
      const t = v * length * (1 - .52 * u * u);
      if (mist) {
        position.setXYZ(i, u * width * (.76 + t), h + .28 * t + .39 * t * t, front + .02 + .4 * t);
        continue;
      }
      // 出风口正面为 +Z，暖风向下送，冷风的抛程略平。浴霸从天花板向下送风。
      const down = ceiling ? .72*t : .06*t + (kind === 'cool' ? .26 : .37)*t*t;
      const reach = ceiling ? .2*t : .86*t - .28*t*t;
      position.setXYZ(i, u * width * (.79 + .12*t), h - down, front + (ceiling ? -.042 : .016) + reach);
    }
    paint(sheet, BREEZE, color, .91);
  } else if (model === 'purifier' || model === 'hood') {
    const hood = model === 'hood';
    const h = hood ? -.43 : (spec.height ?? 710) / 1000 + .013;
    const size = (spec.width ?? 310) / 1000;
    const length = hood ? .415 : .46 + .49 * strength;
    const radius = hood ? .29 : size * .4;
    const color = hood ? 0x50cbff : mint;
    // 开口的螺旋曲面，绕到机身另一侧或俯视时也能看到气流。
    const surface = new THREE.CylinderGeometry(1, 1, 1, 48, 16, true);
    const { position, uv } = surface.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = uv.getY(i);
      const theta = 2 * Math.PI * uv.getX(i) + (hood ? .81 : 1.62)*t;
      const r = radius * (hood ? 1 - .57*t : .89 + .3*t + 1.3*t*t);
      position.setXYZ(i, Math.cos(theta)*r, h + length*t, Math.sin(theta)*r * (hood ? .55 : 1));
    }
    paint(surface, FLOW, color, .46, 10);
    if (!hood) panel(ARC, color, size*1.04, size*1.04, 0, h, 0, flat);
  } else if (kind === 'spin') {
    const w = (spec.width ?? 600) / 1000, h = (spec.height ?? 850) / 1000;
    const front = (spec.depth ?? 585) / 2000 + .055;
    if (model === 'wallWasher') {
      panel(ARC, ice, w * .84, w * .84, 0, w * .45 + .047, .22);
    } else {
      const dry = model === 'dryer';
      const size = Math.min(w * .824, h * .596);
      if (part !== 'second') panel(ARC, dry ? amber : ice, size, size, 0, h * (dry ? .535 : .43), front);
      if (!dry && part !== 'first') panel(ARC, ice, .158, .158, w * .337, h - .157, front);
    }
  } else if (kind === 'burn') {
    if (part !== 'second') panel(ARC, ice, .25, .25, -.217, .094, -.022, flat);
    if (part !== 'first') panel(ARC, ice, .25, .25, .217, .094, -.022, flat);
  } else if (kind === 'screen') {
    const stand = model === 'tvStand';
    const w = (spec.width ?? (stand ? 1230 : 1620)) / 1000;
    const edge = stand ? .026 : .043;
    panel(GLOW, 0x4889de, w-edge, w*.5625-edge, 0, (stand ? .86 : 0) + w*.28125, .04);
  } else {
    switch (model) {
      case 'speaker': {
        const top = variant === 'pro2' ? PRO2_HEIGHT : variant === 'pro' ? .175 : variant === 'play' ? .14 : .15;
        panel(PULSE, 0xb698ff, .88, .88, 0, top + .005, 0, flat);
        break;
      }
      case 'occupancy': panel(PULSE, mint, .78, .78, 0, .035, 0, flat); break;
      case 'rice': panel(ARC, amber, .27, .27, 0, .25, 0, flat); break;
      case 'oven': panel(GLOW, amber, .404, .218, 0, .193, .262); break;
      case 'dishwasher': panel(GLOW, ice, .38, .022, 0, .813, .044); break;
      case 'heaterCabinet': panel(GLOW, ice, .32, .022, 0, -.008, .165); break;
      case 'fridge': panel(GLOW, ice, .76, .028, 0, .89, .36); break;
      case 'computer': panel(GLOW, mint, .022, .022, .06, .501, .167, flat); break;
      case 'monitor': panel(GLOW, mint, .032, .007, .28, .205, .024); break;
    }
  }
  return {
    root,
    animated: kind !== 'powered',
    update(seconds: number) {
      phase.value = kind === 'powered' ? 0 : seconds * (.63 + .86 * strength) * (kind === 'extract' && model === 'bathFan' ? -1 : 1);
    },
    dispose() {
      root.removeFromParent();
      for (const mesh of parts) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      root.clear();
    },
  };
}

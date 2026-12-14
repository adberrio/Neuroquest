import * as T from '../../vendor/three.module.js';
import { readJSON, unpack } from './assets.js';

// The vertices below are *only* resampled HCP842 streamline coordinates.
// The animation changes their radiance, never the underlying trajectories.
const vertex = `
attribute vec3 tangentDir;
attribute vec3 phase;
varying vec3 vPhase;
varying float vLight;
varying float vDepth;
uniform float strength;
uniform float width;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec3 dir=normalize(normalMatrix*tangentDir);
  vec2 perp=normalize(vec2(-dir.y,dir.x)+vec2(0.000001,0.));
  p.xy+=perp*phase.z*width*length(modelViewMatrix[0].xyz)*(.58+strength*.48)*(.6+.6*phase.y);
  vLight=.58+.4*sqrt(max(0.,1.-dir.z*dir.z));
  vPhase=phase;
  vDepth=(modelViewMatrix*vec4(position-vec3(0.,4.,17.),0.)).z / max(.00001,length(modelViewMatrix[0].xyz));
  gl_Position=projectionMatrix*p;
}`;
const fragment = `
uniform vec3 dye;
uniform float strength;
uniform float elapsed;
uniform float animate;
varying vec3 vPhase;
varying float vLight;
varying float vDepth;
void main() {
  float s=vPhase.x;
  float seed=vPhase.y;
  float crossSection=1.-smoothstep(.2,1.,abs(vPhase.z));
  float falloff=.48+.52*smoothstep(0.,.15,min(s,1.-s));
  float depth=mix(.44,1.18,smoothstep(-55.,47.,vDepth));
  float tone=(.26+.86*seed)*vLight*(.48+.52*crossSection)*falloff*depth;
  vec3 color=dye*tone;
  float signal=0.;
  if(animate>.5 && strength>.05) {
    // Alternate orientation and stagger timing. Neither direction nor speed
    // encodes physiology. All apparent impulses are illustrative.
    float arc=mod(floor(seed*231.),2.) < 1. ? s : 1.-s;
    float d=abs(fract(arc*.62 - elapsed*(.21+.044*seed) + floor(seed*7.)/7.)-.5);
    signal=(.64*exp(-d*d*1450.)+.7*exp(-d*d*15800.))*step(.36,seed);
  }
  vec3 lit=mix(color,vec3(1.,.84,.51)*(.45+.7*tone),.55*smoothstep(.6,1.,strength));
  lit+=vec3(1.,.72,.26)*signal*(.6+.4*crossSection);
  float alpha=(.28+.45*strength+.39*signal)*(.48+.52*crossSection);
  gl_FragColor=vec4(lit,alpha);
}`;
const dyes = {
  SLF: [0.88, 0.65, 0.41],
  CC: [0.96, 0.9, 0.78],
  IFOF: [0.48, 0.75, 0.79],
  UF: [0.87, 0.51, 0.37],
  AF: [0.92, 0.48, 0.37],
  C: [0.94, 0.8, 0.5],
  ILF: [0.58, 0.67, 0.56],
  CST: [0.55, 0.73, 0.73],
};
export const suggested = {
  rlpfc: 'CC',
  dlpfc: 'SLF',
  ifg: 'AF',
  ipl: 'SLF',
  precuneus: 'C',
  temporal: 'UF',
  acc: 'C',
  'anterior-insula': 'IFOF',
  frontal: 'SLF',
  parietal: 'SLF',
  occipital: 'IFOF',
  cingulate: 'C',
  precentral: 'CST',
  brainstem: 'CST',
  callosum: 'CC',
  hippocampus: 'C',
  amygdala: 'UF',
  'inferior-temporal': 'ILF',
  'superior-temporal': 'AF',
  'middle-temporal': 'AF',
  'superior-parietal': 'SLF',
  supramarginal: 'SLF',
  fusiform: 'ILF',
  parahippocampal: 'C',
  orbitofrontal: 'UF',
  'superior-frontal': 'SLF',
  intraparietal: 'SLF',
};
function build(buffer, id, { offset, count, samples }, lite) {
  // Deterministic prefix of a shuffled sample. A pair of vertices at each
  // point forms a camera-facing strip, keeping the strand visible head-on.
  const size = Math.min(count, (id === 'CC' ? 1.5 : 1) * (lite ? 156 : 440));
  const n = size * samples;
  const xyz = new Int16Array(buffer, offset, 3 * n);
  const pos = new Float32Array(n * 6);
  const tan = new Float32Array(n * 6);
  const phase = new Float32Array(n * 6);
  const index = new Uint16Array(size * (samples - 1) * 6);
  const lineIndex = [];
  let k = 0;
  for (let i = 0; i < n; i++) {
    const j = i % samples,
      h = Math.floor(i / samples);
    const seed = ((h * 37 + 13) % 239) / 239;
    const before = (j === 0 ? i : i - 1) * 3,
      after = (j === samples - 1 ? i : i + 1) * 3;
    for (let side = 0; side < 2; side++) {
      const b = 6 * i + 3 * side;
      for (let a = 0; a < 3; a++) {
        pos[b + a] = xyz[i * 3 + a] * 0.01;
        tan[b + a] = xyz[after + a] - xyz[before + a];
      }
      phase[b] = j / (samples - 1);
      phase[b + 1] = seed;
      phase[b + 2] = side ? 1 : -1;
    }
    if (j === samples - 1) continue;
    const b = i * 2;
    index.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], k);
    k += 6;
    if (h % 6 === 0) lineIndex.push(b, b + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('tangentDir', new T.BufferAttribute(tan, 3));
  g.setAttribute('phase', new T.BufferAttribute(phase, 3));
  g.setIndex(new T.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  const uniforms = {
    dye: { value: new T.Vector3(...dyes[id]) },
    strength: { value: 1 },
    width: { value: lite ? 0.33 : 0.19 },
    elapsed: { value: 0 },
    animate: { value: 0 },
  };
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  mat.forceSinglePass = true;
  const mesh = new T.Mesh(g, mat);
  const probe = new T.BufferGeometry();
  probe.setAttribute('position', g.attributes.position);
  probe.setIndex(lineIndex);
  const hit = new T.LineSegments(probe, new T.LineBasicMaterial());
  hit.visible = false;
  hit.userData.tract = id;
  // The ray is transformed to atlas space. Keep the pick proxy unparented.
  return { id, mesh, hit, uniforms };
}
export class Networks {
  static async load(lite) {
    const [meta, bytes] = await Promise.all([
      readJSON('assets/pathways/bundles.json'),
      unpack('assets/pathways/streamlines.bin.gz'),
    ]);
    return new Networks(Object.entries(meta).map(([id, rec]) => build(bytes, id, rec, lite)));
  }
  constructor(bundles) {
    this.bundles = bundles;
    this.group = new T.Group();
    this.group.visible = false;
    this.group.add(...bundles.map((b) => b.mesh));
  }
  update(s) {
    this.group.visible = s.mode === 'networks';
    if (!this.group.visible) return;
    for (const { id, mesh, uniforms } of this.bundles) {
      const strength = s.tract === id || s.tract === 'all';
      mesh.visible = strength || !s.bundleOnly;
      mesh.renderOrder = strength ? 11 : 10;
      uniforms.strength.value = s.tract === 'all' ? 0.65 : strength ? 1 : 0;
      uniforms.animate.value = s.signals ? 1 : 0;
    }
  }
  tick(t) {
    for (const b of this.bundles) b.uniforms.elapsed.value = t;
  }
  hit(ray) {
    if (!this.group.visible) return null;
    // Three's Line raycast converts its threshold using the object's local
    // scale, while this viewer scales a parent. Probe in atlas millimetres.
    const local = new T.Raycaster();
    local.ray.copy(ray.ray).applyMatrix4(this.group.matrixWorld.clone().invert());
    local.params.Line.threshold = 1.35;
    const probes = this.bundles.filter((b) => b.mesh.visible).map((b) => b.hit);
    const hits = local.intersectObjects(probes, false);
    if (hits.length)
      return {
        tract: hits[0].object.userData.tract,
        point: this.group.localToWorld(hits[0].point),
      };
    return null;
  }
  dispose() {
    this.group.traverse((m) => {
      m.geometry?.dispose();
      m.material?.dispose();
    });
    for (const b of this.bundles) {
      b.hit.geometry.dispose();
      b.hit.material.dispose();
    }
    this.group.removeFromParent();
  }
}

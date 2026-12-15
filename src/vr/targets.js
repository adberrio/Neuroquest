import * as T from '../../vendor/three.module.js';
import { modes, views } from '../core/anatomy.js';
import { sliceLabel } from '../core/sectioning.js';
import { deep, displayName } from '../core/regions.js';

export function commands(s) {
  const isolate = s.selection ? (s.isolated ? 'Restore' : 'Isolate') : 'Whole';
  const tissue = s.opacity === 0 ? 'Cortex off' : Math.round(s.opacity * 100) + '% cortex';
  return {
    anatomy: [
      ['left', 'Turn ‹'],
      ['right', 'Turn ›'],
      ['view', 'Next view'],
      ['isolate', isolate],
    ],
    interior: [
      ['opacity', tissue],
      ['region', 'Region'],
      ['isolate', isolate],
      ['view', 'Next view'],
    ],
    section: [
      ['plane', s.plane[0].toUpperCase() + s.plane.slice(1)],
      ['less', '− 5 mm'],
      ['more', '+ 5 mm'],
      ['flip', 'Flip'],
    ],
    networks: [
      ['path', 'Pathway'],
      ['region', 'Region'],
      ['isolate', s.bundleOnly ? 'Restore' : 'Isolate'],
      ['view', 'Next view'],
    ],
  }[s.mode];
}
function drawCanvas(mesh, w, h, label, { active, hover, title = false } = {}) {
  const map = mesh.material.map,
    c = map.image,
    ctx = c.getContext('2d');
  const key = [w, h, label, active, hover, title].join('/');
  if (key === mesh.userData.cache) return;
  mesh.userData.cache = key;
  if (c.width !== w || c.height !== h) {
    // CanvasTexture uses immutable WebGL2 storage. Release the previous size.
    map.dispose();
    c.width = w;
    c.height = h;
  } else ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!title) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(3, 3, w - 6, h - 6, Math.min(h * 0.38, 32));
    else ctx.rect(3, 3, w - 6, h - 6);
    ctx.fillStyle = hover ? '#574731' : active ? '#423628' : 'rgba(31,28,25,.93)';
    ctx.fill();
    ctx.lineWidth = hover ? 3 : 1.6;
    ctx.strokeStyle = hover ? '#e9c891' : active ? '#bf9c64' : '#60564a';
    ctx.stroke();
  }
  ctx.fillStyle = hover ? '#fff3dc' : active ? '#ecc682' : '#ebdfcd';
  const lines = label.split('\n');
  for (const [i, line] of lines.entries()) {
    const height = lines.length > 1 ? (i === 0 ? 0.455 : 0.33) : title ? 0.62 : 0.415;
    let size = height * h;
    const style = title && i === 0 ? '450 ' : '500 ';
    const type = title && i === 0 ? 'px Source, Georgia, serif' : 'px Inter, Arial, sans-serif';
    ctx.font = style + size + type;
    size = Math.min(size, (size * (w - 15)) / Math.max(1, ctx.measureText(line).width));
    ctx.font = style + size + type;
    if (i > 0) ctx.fillStyle = '#d0b483';
    ctx.fillText(line, w / 2, h * (lines.length === 1 ? 0.51 : i === 0 ? 0.295 : 0.8));
  }
  map.needsUpdate = true;
}

// Small, independent objects at the same comfortable distance as the
// specimen. The reticle remains eye-centred while these targets stay put.
export class Targets {
  constructor(rig, book) {
    this.rig = rig;
    this.book = book;
    this.controls = new Map();
    this.opacity = 1;
    this.brightUntil = 0;
    this.group = new T.Group();
    this.group.position.z = -rig.distance;
    rig.display.scene.add(this.group);
    this.group.visible = false;
  }
  make(id) {
    const map = new T.CanvasTexture(document.createElement('canvas'));
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = T.LinearFilter;
    map.generateMipmaps = false;
    const obj = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
    );
    obj.renderOrder = 30;
    obj.userData.command = id;
    this.group.add(obj);
    this.controls.set(id, obj);
    return obj;
  }
  place(id, x, y, width, height, label, active = false, title = false) {
    const m = this.controls.get(id) || this.make(id);
    m.visible = true;
    m.material.opacity = title ? 1 : this.opacity;
    m.position.set(x, y, 0);
    m.scale.set(width, height, 1);
    const args = [Math.round((108 * width) / height), 108, label, { active, title }];
    m.userData.draw = args;
    drawCanvas(m, ...args);
  }
  update(s) {
    if (!this.group.visible) return;
    this.hover = '';
    for (const m of this.controls.values()) m.visible = false;
    const { height: h } = this.rig;
    const w = Math.min(this.rig.width, h * 1.38);
    const scale = Math.min(1, (w / h) * 1.13);
    const bw = w * 0.196,
      bh = h * 0.078 * Math.max(0.72, scale);
    const row = (items, y) =>
      items.forEach(([id, label], i) => {
        this.place(id, (i - 1.5) * w * 0.21, h * y, bw, bh, label, id === s.mode);
      });
    row(
      [
        ['previous', 'Previous'],
        ['play', s.playing ? 'Pause' : 'Play'],
        ['next', 'Next'],
        ['replay', 'Replay'],
      ],
      -0.263,
    );
    row(
      modes.map((id, i) => [id, ['Anatomy', 'Interior', 'Section', 'Networks'][i]]),
      -0.349,
    );
    row(commands(s), -0.435);
    this.place('zoom', -w * 0.38, -h * 0.06, w * 0.147, bh, 'Zoom');
    this.place('layers', w * 0.38, -h * 0.06, w * 0.147, bh, 'Layers');
    if (this.rig.split) {
      this.place('center', -w * 0.31, h * 0.446, w * 0.161, bh, 'Center');
      this.place('exit', w * 0.31, h * 0.446, w * 0.161, bh, 'Exit');
    }
    const stage = this.rig.atlas.moment.stage;
    const focus = stage.focus[0];
    const main = s.selection
      ? displayName(this.book.regions, s.selection, s.side)
      : stage.label === 'BOLD'
        ? 'Delayed BOLD'
        : this.book.regions[focus].short;
    let caption = ['precuneus', 'white'].includes(s.selection)
      ? 'Reference anatomy only'
      : s.mode === 'anatomy' && deep.has(s.selection)
        ? 'See Interior'
        : views[s.view] || 'Custom view';
    if (s.mode === 'networks')
      caption = s.signals
        ? 'Illustrative signals' + (s.playing ? '' : ' · paused')
        : 'Atlas tractography';
    if (s.mode === 'section') caption = sliceLabel(s) + ' · MRI section';
    if (s.mode === 'interior')
      caption = s.isolated ? 'Isolated structure' : 'Cortex ' + Math.round(s.opacity * 100) + '%';
    this.place(
      'label',
      0,
      h * 0.446,
      w * (this.rig.split ? 0.45 : 0.72),
      h * (w / h < 0.72 ? 0.059 : 0.078),
      (s.mode === 'networks' ? this.book.paths[s.tract].name : main) + '\n' + caption,
      false,
      true,
    );
  }
  // In hands-free use, let the controls recede as the visitor studies
  // the specimen. They keep their full hit areas and brighten on approach.
  brighten() {
    this.brightUntil = performance.now() + 3700;
  }
  fade(t, dt, tracked) {
    const direction = this.rig.camera.quaternion;
    const vertical = 2 * (direction.x * direction.w - direction.y * direction.z);
    const full = !tracked || t < this.brightUntil || Math.abs(vertical) > 0.24 || this.hover;
    const goal = full ? 1 : 0.43;
    if (this.opacity === goal) return false;
    const step = dt * (full ? 5 : 1.15);
    this.opacity += Math.sign(goal - this.opacity) * Math.min(step, Math.abs(goal - this.opacity));
    for (const [id, m] of this.controls) if (id !== 'label') m.material.opacity = this.opacity;
    return true;
  }
  hit(ray) {
    const candidates = [...this.controls.values()].filter(
      (m) => m.visible && m.userData.command !== 'label',
    );
    const hit = ray.intersectObjects(candidates, false)[0];
    return hit ? { command: hit.object.userData.command } : null;
  }
  focus(id) {
    if (this.hover === id) return false;
    const old = this.controls.get(this.hover);
    if (old) drawCanvas(old, ...old.userData.draw);
    this.hover = id;
    const m = this.controls.get(id);
    if (m) {
      const [w, h, label, opts] = m.userData.draw;
      drawCanvas(m, w, h, label, { ...opts, hover: true });
    }
    return true;
  }
}

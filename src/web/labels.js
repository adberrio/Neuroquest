import * as T from '../../vendor/three.module.js';
import { $ } from '../core/ui.js';
import { clamp } from '../core/anatomy.js';
import { contains, sideName } from '../core/regions.js';
import { screenSides } from '../core/sectioning.js';

// Project actual atlas vertices. Estimate occlusion on a small depth grid,
// then choose a visible vertex near each parcel's projected centre. Rebuild
// only at rest. Pointer and gaze picks use the triangles themselves.
function points(camera, w, h, ids, selected) {
  const { atlas, eye } = camera;
  const result = new Map(),
    size = 88;
  const z = new Float32Array(size * size);
  z.fill(2);
  const projected = new T.Vector3();
  const m = new T.Matrix4();
  const interior = atlas.state.mode === 'interior' && atlas.state.opacity < 0.56;
  for (const part of atlas.parts) {
    if (!part.mesh.visible || (part.id === 'hemisphere' && interior && !part.selected)) continue;
    const pos = part.geometry.attributes.position;
    m.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).multiply(
      part.mesh.matrixWorld,
    );
    const cortex = part.id === 'hemisphere',
      full = !interior || !part.outer;
    const stride = Math.max(1, Math.floor(pos.count / 22000));
    for (let i = 0; i < pos.count; i += stride) {
      const marked = part.geometry.attributes.region.array[i];
      if (atlas.state.isolated && !marked) continue;
      projected.fromBufferAttribute(pos, i).applyMatrix4(m);
      const x = (projected.x + 1) / 2,
        y = (1 - projected.y) / 2;
      if (x < 0 || x >= 1 || y < 0 || y >= 1) continue;
      const idx = Math.floor(x * size) + Math.floor(y * size) * size;
      if (full) z[idx] = Math.min(projected.z, z[idx]);
      let id;
      if (selected && marked) id = selected;
      else if (cortex) {
        const d = part.ids[2 * i],
          s = part.ids[2 * i + 1];
        id = ids.find((key) => contains(key, d, s));
      } else id = part.id;
      if (!ids.includes(id)) continue;
      if (!result.has(id)) result.set(id, []);
      result.get(id).push({ x: x * w, y: y * h, idx, depth: projected.z, side: part.side });
    }
  }
  const hits = [];
  for (const [id, cloud] of result) {
    const visible = cloud.filter((p) => p.depth - z[p.idx] < 0.000045);
    const candidates = visible.length ? visible : id === selected ? cloud : [];
    if (!candidates.length || (candidates.length < 6 && id !== selected)) continue;
    const mx = candidates.reduce((a, p) => a + p.x, 0) / candidates.length;
    const my = candidates.reduce((a, p) => a + p.y, 0) / candidates.length;
    // A sulcus or small nucleus can be hidden even if a neighbouring grid
    // cell is clear. Confirm each leader with the same ray as a visitor's tap.
    for (const p of candidates) p.distance = (p.x - mx) ** 2 + (p.y - my) ** 2;
    candidates.sort((a, b) => a.distance - b.distance);
    const attempts = Math.min(12, candidates.length);
    for (let k = 0; k < attempts; k++) {
      const p = candidates[Math.floor(k === 0 ? 0 : (k / attempts) ** 2 * (candidates.length - 1))];
      const hit = camera.hit(p.x, p.y);
      if (hit?.side !== p.side) continue;
      if (hit.id !== id && (hit.parcel == null || !contains(id, hit.parcel, hit.landmark)))
        continue;
      hits.push({ id, ...p });
      break;
    }
  }
  return hits;
}

function targets(s) {
  if (s.mode === 'networks' || s.mode === 'section') return [];
  if (s.selection) return [s.selection];
  if (s.mode === 'interior' && s.opacity < 0.56)
    return ['callosum', 'putamen', 'hippocampus', 'thalamus', 'brainstem'];
  if (s.medialSide) return ['cingulate', 'precuneus', 'frontal', 'cerebellum'];
  if (s.view === 'superior') return ['frontal', 'postcentral', 'parietal', 'occipital'];
  if (s.view === 'inferior') return ['orbitofrontal', 'temporal', 'brainstem', 'cerebellum'];
  return ['frontal', 'parietal', 'temporal', 'cerebellum', 'occipital'];
}
export function annotations(camera, regions, show, choose) {
  const el = $('labels'),
    { w, h } = camera.display;
  const { atlas, frame } = camera,
    s = atlas.state;
  el.replaceChildren();
  if (!frame || !$('index').hidden || !$('reading').hidden || camera.zoom > 1.75) return;
  if (s.mode === 'section') {
    if (!atlas.sections?.mesh.visible) return;
    const labels = screenSides(s);
    if (!labels) return;
    const width = frame.r - frame.l;
    const radius = (s.plane === 'sagittal' ? 98 : 77) * camera.base * camera.zoom;
    const dx = Math.min(width / 2 - Math.max(14, width * 0.045), radius + 32);
    labels.forEach((name, i) => {
      const marker = document.createElement('span');
      marker.className = 'orientation';
      marker.style.left = camera.centerX + (i ? dx : -dx) + 'px';
      marker.style.top = camera.centerY + 'px';
      marker.innerHTML =
        '<span aria-hidden="true">' +
        name[0] +
        '</span><span class="sr">' +
        (i ? 'Screen right' : 'Screen left') +
        ' is anatomical ' +
        name.toLowerCase() +
        '.</span>';
      el.append(marker);
    });
    return;
  }
  if (!show) return;
  const ids = targets(s);
  if (!ids.length) return;
  const tall = w < 760 && h > 500,
    compact = w < 1050;
  const anchors = points(camera, w, h, ids, s.selection)
    .filter((p) => p.x > 12 && p.x < w - 12 && p.y > frame.t + 3 && p.y < frame.b - 3)
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  let max = tall ? 2 : compact ? 3 : 4;
  if (h <= 420) max = 2;
  if (s.mode === 'interior') max = Math.min(3, max);
  const hits =
    tall && anchors.length > 2
      ? [
          anchors[0],
          anchors.find((a) => a.id === 'cerebellum' && a.id !== anchors[0].id) || anchors[1],
        ]
      : anchors.slice(0, max);
  if (!hits.length) return;
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  guide.setAttribute('aria-hidden', 'true');
  el.append(guide);
  const corners = [[], []];
  hits.sort((a, b) => a.x - b.x);
  if (hits.length === 4) {
    // Assign the two leftmost landmarks to the left column. Sort within
    // each column vertically to avoid crossing leaders after rotation.
    corners[0].push(...hits.slice(0, 2));
    corners[1].push(...hits.slice(2));
  } else {
    for (const p of hits) {
      let right = Number(p.x >= w / 2);
      if (corners[right].length >= (tall ? 1 : 2)) right = 1 - right;
      corners[right].push(p);
    }
  }
  for (const col of corners) col.sort((a, b) => a.y - b.y);
  const pad = clamp(w * 0.05, 16, 110);
  const axis = camera.centerY;
  const head = Math.max(frame.t + 24, axis - camera.base * 76);
  const foot = Math.min(frame.b - 24, axis + camera.base * 76);
  for (const [side, list] of corners.entries()) {
    for (const [i, { id, x, y, side: hemi }] of list.entries()) {
      const button = document.createElement('button');
      const label = regions[id].name;
      button.textContent = label;
      button.setAttribute(
        'aria-label',
        ('Inspect ' + sideName(hemi) + ' ' + label).replace('  ', ' '),
      );
      el.append(button);
      const bw = button.offsetWidth;
      if (bw > w * 0.49) {
        button.remove();
        continue;
      }
      let midY = clamp(y + (y < axis ? -1 : 1) * h * 0.075, head, foot);
      if (list.length > 1) {
        const span = foot - head;
        midY = i === 0 ? head + span * 0.2 : foot - span * 0.24;
      }
      const left = side ? w - pad - bw : pad;
      const end = side ? left - 10 : left + bw + 10;
      if (tall || (compact && Math.abs(x - end) < 50)) {
        midY = side
          ? Math.min(frame.b - 21, axis + camera.base * 85 + 22)
          : Math.max(frame.t + 22, axis - camera.base * 85 - 22);
      }
      if (s.mode === 'interior' && midY < frame.t + 56 && !side) midY = frame.t + 62;
      const dir = side ? 1 : -1;
      if (tall && Math.abs(midY - y) > h * 0.59) {
        button.remove();
        continue;
      }
      const ex = tall ? left + bw * 0.5 : end;
      const ey = tall ? midY + (side ? -20 : 20) : midY;
      const bend = tall ? ex : x + dir * Math.min(Math.abs(x - ex) * 0.59, Math.abs(y - ey) * 1.35);
      const by = tall ? ey + (side ? -16 : 16) : ey;
      const line = document.createElementNS(guide.namespaceURI, 'polyline');
      const dot = document.createElementNS(guide.namespaceURI, 'circle');
      line.setAttribute('points', [x, y, bend, by, ex, ey].join(' '));
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', tall ? 3.7 : 4.3);
      guide.append(line, dot);
      button.style.left = left + 'px';
      button.style.top = midY - button.offsetHeight / 2 + 'px';
      button.onclick = () => choose(id, hemi);
    }
  }
}

// node --test tests/atlas.test.mjs • Node 22+, no installed modules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as T from '../vendor/three.module.js';
import { Anatomy, pose, views, cutView } from '../src/core/anatomy.js';
import { readJSON, readMeshes } from '../src/core/assets.js';
import { groups, parcels, landmarks, single, voxel } from '../src/core/regions.js';
import { planes, clipPlane, clipped, screenSides } from '../src/core/sectioning.js';
import { Dwell } from '../src/vr/gaze.js';
import { orientation } from '../src/vr/motion.js';
import { ViewerRig } from '../src/vr/stereo.js';

globalThis.fetch = async (url) => {
  assert.equal(url.protocol, 'file:');
  return new Response(await readFile(url), { status: 200 });
};
const a = new Anatomy({ lite: true, reduced: true });
const regions = await readJSON('data/regions.json');
const pathways = await readJSON('data/pathways.json');
const refs = await readJSON('data/references.json');
const s = a.state;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const near = (x, y, tolerance = 1e-6) =>
  assert.ok(Math.abs(x - y) < tolerance, [x, y].join(' vs '));

test('The complete bibliography resolves and every surface, tract and region has a note', () => {
  assert.equal(Object.keys(regions).length, 52);
  assert.deepEqual(new Set(Object.values(groups).flat()), new Set(Object.keys(regions)));
  assert.equal(Object.keys(pathways).length, 9);
  for (const [id, x] of Object.entries({ ...regions, ...pathways })) {
    for (const key of [
      'function',
      'reasoning',
      'limits',
      ...(regions[id] ? ['landmarks', 'atlas', 'location', 'connections'] : ['route']),
    ]) {
      assert.ok(x[key].length > 10, id + ' ' + key);
    }
    assert.ok(x.refs.length);
    for (const PMID of x.refs) {
      assert.equal(refs[PMID].pmid, PMID);
      assert.ok(refs[PMID].title && refs[PMID].journal && refs[PMID].authors);
    }
  }
});
test('Empirical numbers and original figure remain independent of the atlas', async () => {
  const data = (await readJSON('data/evidence.json')).replication;
  assert.deepEqual([data.participants, data.df, data.contrast], [30, 29, 'Analogy > Semantic']);
  assert.deepEqual(
    data.peaks.map((p) => [p.name, p.mni, p.t, p.pFWE, p.extent]),
    [
      ['Right precuneus', [2, -66, 50], 7.47, '.003', 5],
      ['Right cerebral white matter', [38, -66, 36], 6.86, '.017', 1],
    ],
  );
  assert.equal(refs[data.original].doi, '10.1111/desc.12531');
  const original = await readFile(new URL('../' + data.image, import.meta.url));
  assert.equal(
    createHash('sha256').update(original).digest('hex'),
    'd5f1944b841a2b332e833cb6351aaea1e6a4dc08883dc98fdc7aa694b4cbf083',
  );
});
test('Four compressed GLBs decode. Normals, extents and all triangle indices are valid', async () => {
  for (const [name, n] of [
    ['surface', 5],
    ['detail', 5],
    ['deep', 21],
    ['white', 2],
  ]) {
    const meshes = await readMeshes(name);
    assert.equal(meshes.length, n);
    for (const { name, geometry: g } of meshes) {
      const { position: p, normal } = g.attributes;
      for (const index of g.index.array) if (index >= p.count) assert.fail('bad index ' + name);
      for (let i = 0; i < p.count; i += 33) {
        assert.ok(
          Math.abs(v().fromBufferAttribute(normal, i).length() - 1) < 0.02,
          name + ' normal ' + i,
        );
        assert.ok(v().fromBufferAttribute(p, i).length() < 160);
      }
      const mid = g.boundingBox.getCenter(v());
      if (name.endsWith('_L')) assert.ok(mid.x < 0, name);
      if (name.endsWith('_R')) assert.ok(mid.x > 0, name);
      if (name.startsWith('Cerebellum')) assert.ok(mid.z > 30 && mid.y < 0);
    }
  }
});
test('View matrices show the correct anatomical side, including both medial views', () => {
  const poles = {
    left: v(-1),
    right: v(1),
    anterior: v(0, 0, -1),
    posterior: v(0, 0, 1),
    superior: v(0, 1),
    inferior: v(0, -1),
  };
  assert.equal(Object.keys(views).length, 8);
  for (const [name, vec] of Object.entries(poles)) near(vec.applyQuaternion(pose(name)).z, 1);
  near(v(-1).applyQuaternion(pose('medial', 'R')).z, 1);
  near(v(1).applyQuaternion(pose('medial', 'L')).z, 1);
});
test('Section edge labels agree with the actual projected RAS axes after any flip', () => {
  const axes = { Left: v(-1), Right: v(1), Anterior: v(0, 0, -1), Posterior: v(0, 0, 1) };
  for (const [plane, p] of Object.entries(planes)) {
    for (const view of p.views) {
      const [left, right] = screenSides({ plane, view });
      near(axes[left].clone().applyQuaternion(pose(view)).x, -1);
      near(axes[right].clone().applyQuaternion(pose(view)).x, 1);
    }
    assert.equal(screenSides({ plane, view: 'custom' }), null);
  }
});
test('The first delayed section request finds the right label and respects manual positions', async () => {
  const atlas = new Anatomy({ lite: true, reduced: true });
  await atlas.init();
  atlas.select('precuneus', 'R', { locate: true });
  atlas.mode('section');
  assert.equal(atlas.renderState.mode, 'anatomy');
  assert.equal(atlas.parts.filter((p) => p.mesh.visible).length, 5);
  await atlas.load('sections');
  assert.equal(atlas.renderState.mode, 'section');
  assert.ok(atlas.state.position > 0);
  for (const plane of ['coronal', 'axial', 'sagittal']) {
    atlas.setPlane(plane);
    assert.equal(atlas.state.position, atlas.sections.middle('precuneus', 'R', plane));
    atlas.change({ position: 4 });
    atlas.setPlane(plane, true);
    assert.equal(atlas.state.position, 4);
  }
  atlas.dispose();
  const manual = new Anatomy({ lite: true, reduced: true });
  await manual.init();
  manual.select('precuneus', 'R', { locate: true });
  manual.mode('section');
  manual.change({ position: -12 });
  await manual.load('sections');
  assert.equal(manual.state.position, -12, 'Do not overwrite edits made during download');
  manual.dispose();
});
test('Each indexed region selects actual geometry on both detail levels', async () => {
  await Promise.all(['surface', 'deep', 'white'].map((k) => a.load(k)));
  for (const level of ['surface', 'detail']) {
    await a.load(level);
    for (const id of Object.keys(regions)) {
      for (const side of single.has(id) ? [''] : ['L', 'R']) {
        a.select(id, side, { locate: true });
        const hits = a.parts.filter((p) => p.selected);
        assert.ok(hits.length > 0, id + ' missing ' + side);
        assert.equal(hits.length, 1);
        assert.equal(hits[0].side, side);
        assert.ok(!a.bounds(true).isEmpty());
        if (parcels[id] || landmarks[id]) {
          assert.ok(hits[0].geometry.attributes.region.array.some(Boolean));
          assert.equal(hits[0].id, 'hemisphere');
        }
      }
    }
  }
  a.restore();
});
test('Spatial index agrees with native Three.js intersections across both levels and poses', async () => {
  const atlas = new Anatomy({ lite: true, reduced: true });
  await Promise.all(['surface', 'deep'].map((k) => atlas.load(k)));
  for (const level of ['surface', 'detail']) {
    await atlas.load(level);
    for (const [mode, view] of [
      ['anatomy', 'home'],
      ['interior', 'right'],
    ]) {
      atlas.change({ mode, view, opacity: 0.25 });
      atlas.root.scale.setScalar(0.03);
      atlas.root.position.set(0.05, 0, -3);
      for (let n = 0; n < 12; n++) {
        const az = n * 0.61;
        const ray = new T.Raycaster(v(Math.sin(az), Math.cos(az), 3), v(0, 0, -1));
        const indexed = atlas.pick(ray);
        const callbacks = atlas.parts.map((p) => p.mesh.raycast);
        atlas.parts.forEach((p) => (p.mesh.raycast = T.Mesh.prototype.raycast));
        const native = atlas.pick(ray);
        atlas.parts.forEach((p, i) => (p.mesh.raycast = callbacks[i]));
        assert.equal(indexed?.id, native?.id);
        assert.equal(indexed?.side, native?.side);
        if (native) near(indexed.point.distanceTo(native.point), 0);
      }
    }
  }
  atlas.dispose();
});
test('Selection and exact hemisphere persist on mode changes and isolation restores', async () => {
  await Promise.all(['sections', 'networks'].map((k) => a.load(k)));
  a.select('precuneus', 'R', { locate: true });
  assert.equal(s.medialSide, 'R');
  for (const mode of ['interior', 'section', 'networks', 'anatomy']) {
    a.mode(mode);
    assert.equal(s.selection, 'precuneus');
    assert.equal(s.side, 'R');
  }
  a.select('hippocampus', 'R', { locate: true });
  const hip = a.parts.find((p) => p.name === 'Hippocampus_R');
  const putamen = a.parts.find((p) => p.name === 'Putamen_R');
  const shell = a.parts.find((p) => p.name === 'Cortex_R');
  assert.equal(s.view, 'right');
  assert.equal(hip.alpha, 1);
  assert.ok(putamen.depth.visible && putamen.alpha < 0.5 && putamen.alpha > 0);
  assert.ok(putamen.mesh.renderOrder < shell.depth.renderOrder);
  a.change({ isolated: true });
  assert.deepEqual(
    a.parts.filter((p) => p.mesh.visible).map((p) => p.name),
    ['Hippocampus_R'],
  );
  a.restore();
  assert.equal(a.parts.filter((p) => p.mesh.visible).length, 5);
  a.mode('interior');
  for (const alpha of [1, 0.5, 0]) {
    a.change({ opacity: alpha });
    const cortex = a.parts.find((p) => p.id === 'hemisphere');
    assert.equal(cortex.mesh.visible, alpha > 0);
    assert.equal(cortex.depth.visible, alpha > 0 && alpha < 1);
    assert.equal(cortex.uniforms.opacity.value, alpha);
  }
});
test('Three planes, every 1 mm step, two retained sides and same-label deep landmarks', () => {
  a.mode('section');
  const layer = a.sections;
  for (const [name, p] of Object.entries(planes)) {
    for (const flip of [false, true]) {
      a.setPlane(name, flip);
      assert.equal(s.view, cutView(name, flip));
      const c = clipPlane(s, new T.Vector4());
      const normal = v().setComponent(p.axis, p.sign * (flip ? -1 : 1));
      near(normal.clone().applyQuaternion(pose(s.view)).z, 1);
      assert.ok(clipped(normal.multiplyScalar(140), c));
    }
    a.setPlane(name);
    for (let mm = p.range[0]; mm <= p.range[1]; mm++) {
      s.position = mm;
      layer.update(s);
      const pos = layer.mesh.geometry.attributes.position;
      for (let i = 0; i < 4; i++) near(v().fromBufferAttribute(pos, i).getComponent(p.axis), mm);
      assert.ok(layer.texture.image.data.some(Boolean), name + ' empty ' + mm);
    }
  }
  for (const p of a.parts.filter((p) => !p.outer && p.id !== 'white')) {
    let hits = 0;
    const vertices = p.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i += 17) {
      const coord = v().fromBufferAttribute(vertices, i);
      if (layer.pick(coord)?.id === p.id) hits++;
    }
    assert.ok(hits > 0, p.name);
  }
  assert.equal(voxel(53).id, 'hippocampus');
  assert.equal(voxel(53).side, 'R');
  assert.ok(layer.middle('hippocampus', 'L', 'sagittal') < 0);
  assert.ok(layer.middle('hippocampus', 'R', 'sagittal') > 0);
  assert.equal(layer.middle('central', '', 'sagittal'), null);
});
test('The eight tract geometries are sampled, finite, selectable and pause without advancing', () => {
  a.restore();
  a.mode('networks');
  assert.equal(a.networks.bundles.length, 8);
  for (const b of a.networks.bundles) {
    const p = b.mesh.geometry.attributes.position;
    assert.ok(p.count > 1000);
    assert.ok(p.array.every((x) => Number.isFinite(x) && Math.abs(x) < 120));
    a.change({ tract: b.id, bundleOnly: true });
    assert.deepEqual(
      a.networks.bundles.filter((x) => x.mesh.visible).map((x) => x.id),
      [b.id],
    );
    const point = v().fromBufferAttribute(p, 24 * 2);
    const ray = new T.Raycaster(a.content.localToWorld(point).add(v(0, 0, 150)), v(0, 0, -1));
    assert.equal(a.pick(ray)?.tract, b.id);
  }
  a.change({ signals: true, playing: true });
  a.tick(0.05);
  const t = a.signalTime;
  assert.ok(t > 0);
  a.change({ playing: false });
  a.tick(0.2);
  assert.equal(a.signalTime, t);
  a.change({ playing: true, signals: false });
  a.tick(0.2);
  assert.equal(a.signalTime, t);
});
test('Dwell cancels on departure, latches once and rejects stale frames', () => {
  const d = new Dwell(1);
  assert.equal(d.sample('one', 10).progress, 0);
  near(d.sample('one', 510).progress, 0.5);
  assert.equal(d.sample('two', 760).progress, 0);
  assert.equal(d.sample('two', 1260).fire, false);
  assert.equal(d.sample('two', 1760).fire, true);
  assert.equal(d.sample('two', 1900).fire, false);
  d.sample('', 1980);
  d.sample('', 2210);
  assert.equal(d.sample('two', 2300).progress, 0);
  assert.equal(d.sample('two', 4500).fire, false);
});
test('Sensor conventions, invalid samples and stereo parallax around a 2.45 m focal plane', () => {
  const q = (a, g) => orientation({ alpha: a, beta: 0, gamma: g }, 90);
  const start = q(0, -90).invert();
  const dir = (alpha, gamma) =>
    v(0, 0, -1).applyQuaternion(start.clone().multiply(q(alpha, gamma)));
  assert.equal(orientation({ alpha: null, beta: 0, gamma: -90 }, 90), null);
  near(dir(0, -90).z, -1);
  near(dir(18, -90).x, -Math.sin(Math.PI / 10));
  assert.ok(dir(0, -82).y < 0);
  a.restore();
  const rig = new ViewerRig({ scene: new T.Scene(), size() {}, w: 844, h: 390 }, a);
  rig.size(true, true);
  rig.matrices();
  near(rig.camera.aspect, 422 / 390);
  near(rig.pair.aspect, 1);
  const left = rig.pair.cameraL,
    right = rig.pair.cameraR;
  near(right.matrixWorld.elements[12] - left.matrixWorld.elements[12], 0.063);
  const eyeAt = (x, z) => rig.rayAt(x, 195).ray.intersectPlane(new T.Plane(v(0, 0, 1), z), v()).x;
  near(eyeAt(211, 2.45), 0);
  near(eyeAt(633, 2.45), 0);
  assert.ok(eyeAt(211, 2.1) < eyeAt(633, 2.1));
  a.dispose();
});

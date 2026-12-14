# Validation report

[Guide](../README.md) · [Screenshots](gallery.md) · [Anatomical validation](data.md#correspondence-checks)

The review build was exercised on Linux with software WebGL. These results cover rendering, browser behavior and synthetic input. A phone viewport or a simulated orientation sample cannot establish headset comfort, physical sensor accuracy or sustained frame rate.

## Results

| Check | Result | Coverage |
| --- | --- | --- |
| Node 24.22.3 | 13 of 13 passed | Data integrity, geometry, anatomical orientation, picking, sections, networks, dwell and stereo |
| Chromium 156 with Playwright 1.62.0 | 64 of 64 passed | Desktop, emulated touch, introduction, recovery, Cardboard and simulated motion. This total includes the 11 accessibility scans below. |
| axe-core 4.14.1 | 11 scans with no reported violations | Anatomy, index, study, Interior, Section, Networks, phone, compact phone, landscape phone, VR setup and touch viewer |
| WebKit 26.5 on Linux | 6 of 6 passed | Four modes, study link with figure, split screen and on-screen exit under `/Neuroquest/` |
| Firefox 153 on Linux | 6 of 6 passed | Same checks on the same nested deployment path |
| Clean rebuild | 8 of 8 hashes matched | Starting with only the three downloaded inputs, the preparation scripts reproduced the four GLBs, two metadata files and two gzip payloads byte for byte. |
| Static distribution | 62 files, 9,205,617 bytes | Export matched the preview directory. No uncaught page errors, shader errors or external runtime requests in the Chromium suite. |

### What the tests establish

- **Anatomy.** All 52 index entries resolve to geometry at both levels of detail. The tests check hemispheres, standard views, projected axes, annotation values and ray intersections against the underlying Three.js implementation. The four GLBs decode with the local Meshopt decoder. Khronos glTF validation reported zero errors or warnings. The Node checks cover the compressed mesh data the structural validator cannot unpack.
- **Sectioning.** The tests visit all 440 available 1 mm slice positions across the three axes and check that data are present. For each orientation the suite checks both retained sides. Independent checks cover alignment of deep structures with voxel labels, the selection of an appropriate first slice after a slow download and manual changes while loading.
- **Networks.** Tests exercise all eight bundles, finite geometry and picking, bundle isolation and the pause, resume and disable controls. See the [template alignment limits](data.md#structural-pathways).
- **Evidence.** Tests check the two peak records, the original image digest, in-panel references, the right medial view and same-page navigation to `#study`. Bibliography keys resolve locally. Bibliographic metadata was checked against Europe PMC separately. These checks do not independently replicate the fMRI analysis.
- **Web.** Browser tests include keyboard navigation, pointer rotation, wheel zoom, a surface tap, multi-touch pinch, orientation changes and bounds checks in all four modes at 320 × 640, 393 × 852, 844 × 390 and 768 × 1024 CSS pixels. The screenshots include a 390 × 844 phone at 2× density and a 1440 × 900 desktop.
- **Introduction and recovery.** The suite checks all four silent scenes, timed handoff, skipping, reduced motion, idle controls, missing modules, failed surface downloads, MRI and tractography retries, and a static reference without WebGL.
- **VR.** Tests cover two eye views, a right-eye tap, long press, recenter, opacity, 5 mm steps, pathway changes, single-view touch and exit. Controlled sensor events cover denied permission, permission without readings, simulated yaw and pitch, gaze selection and holding one target without repeated activation. WebKit can consume Escape to leave browser full screen. The dedicated **Exit** control returns to setup across engines.

## Reproduce

Start a local server in the project directory with `python -m http.server 4111 --bind 127.0.0.1`. In a second terminal in the same directory run these commands. Use a virtual environment for the optional Python tools.

```sh
node tests/atlas.test.mjs
sha256sum -c docs/atlas.sha256
python -m pip install playwright==1.62.0
npm install --no-save --package-lock=false axe-core@4.14.1
python tests/browser.py --axe node_modules/axe-core/axe.min.js http://127.0.0.1:4111/
```

Set `CHROMIUM` to the local Chromium executable if it differs from `/usr/bin/chromium`. These tests enable software rendering in a temporary browser profile. They should target a trusted local build. Omitting `--axe` omits the accessibility scans. Use `--only desktop`, `mobile`, `intro`, `failure`, `vr` or `motion` for one group.

Additional optional checks require Playwright's Firefox and WebKit builds and the appropriate OS graphics libraries. A display server may be necessary for WebGL. Use `--headed-firefox` in that case. `--engine webkit` or `--engine firefox` runs one engine. To test a nested deployment, export the site into a folder named `Neuroquest`, serve its parent and append `Neuroquest/` to the test URL.

```sh
python -m playwright install firefox webkit
python tests/engines.py http://127.0.0.1:4111/ --headed-firefox
python tools/screenshots.py http://127.0.0.1:4111/
```

The last command regenerates the [17 gallery captures](gallery.md) from the running app. Append `desktop`, `phone` or `stereo` to limit the capture set. The script selects actual controls, switches on the illustrative signals for the desktop network images and uses stationary touch fallback in stereo.

## Physical phone checklist

These checks are open. Use the actual HTTPS deployment and representative iOS Safari and Android Chrome devices, including a midrange phone, before relying on the viewer for a class.

1. Start with a cold cache. Note the phone model, OS, browser, display refresh rate, headset, load time, and when the first rotation responds. Check portrait and landscape around the notch and browser bars.
2. Try **Use touch**, then **Start VR**. Allow, deny and revoke motion permission in separate visits. Confirm the screen can be centered, the model stays stationary while looking around, and a tap works when the sensor is unavailable.
3. Check that the left and right images fuse comfortably with the intended lenses. Verify parallax, sharpness, horizon stability, text size, gaze alignment and exit without removing the phone. Stop immediately if uncomfortable.
4. Verify a short and a long dwell. Look away midway, look back and hold on `+ 5 mm`. One dwell should move one step. Recenter, select another plane, isolate a bundle and pause the signals.
5. Measure frame intervals during rotation, a moving section and animated Networks in stereo. Record median and 95th percentile frame time, resolution, dropped frames, memory pressure and temperature after a sustained session. The target is about 60 fps where supported. No physical device performance claim is made here.
6. Check VoiceOver or TalkBack, larger text, contrast, keyboard focus and reduced motion. An automated accessibility scan cannot evaluate all interaction or visual comprehension needs.

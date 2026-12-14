# NeuroQuest · The Architecture of Thought

An immersive exploration of the anatomical and neural foundations of human reasoning.

Alexander Berrio · Graduate Institute of Mind, Brain, and Consciousness, Taipei Medical University

[Explore the screenshots](docs/gallery.md) · [Anatomy and research](docs/data.md) · [Architecture](docs/architecture.md) · [Testing](docs/testing.md) · [Sources and terms](BRAIN_MODEL_LICENSE.md)

![Three-quarter view of the FreeSurfer brain with labels for frontal, temporal and parietal lobes and cerebellum](docs/screenshots/anatomy.jpg)

## Try the atlas

This branch contains the complete static site, including prepared models. Clone it or extract the source archive. From the project directory run the following command with Python 3.

```sh
python -m http.server 4111 --bind 127.0.0.1
```

Open [the atlas](http://127.0.0.1:4111/) in a current browser. The ES modules and data requests require an HTTP server. The interactive renderer uses WebGL 2, WebAssembly and the browser's gzip decoder. There is no application build step, API key or backend.

| Local starting point | Things to try |
| --- | --- |
| [Anatomy](http://127.0.0.1:4111/index.html#anatomy) | Drag through 360°, pinch or scroll to zoom, tap a landmark, or find either side of a structure in the index. Compare left and right lateral, anterior, posterior, superior, inferior and medial views. |
| [Interior](http://127.0.0.1:4111/index.html#interior) | Move the cortex slider from 100% to 0%. Pick a hippocampus, focus on it, isolate it and restore the surrounding anatomy. |
| [Section](http://127.0.0.1:4111/index.html#section) | Move through sagittal, coronal and axial planes in 1 mm steps. Reverse the cut, isolate a slice and compare tissue colors with the underlying T1 MRI. Tap the slice to identify labeled tissue. |
| [Networks](http://127.0.0.1:4111/index.html#networks) | Choose one of eight tract families. Isolate a bundle, inspect its course and pause or switch off the illustrative signals. |
| [Study findings](http://127.0.0.1:4111/index.html#study) | Inspect the right precuneus from its medial surface, read the replication results and enlarge the original Mango figure. |
| [Phone VR](http://127.0.0.1:4111/cardboard.html) | Preview the touch viewer locally. Use a secure HTTPS address on a phone for orientation sensors. |

The silent 18.3-second film plays on the first visit in a tab. Skip it, replay it from the **?** guide or open [the introduction](http://127.0.0.1:4111/index.html?intro=1). Mode and study links go directly to the atlas. Reduced motion bypasses the film, suppresses camera transitions and starts with signals off. The guide offers a static title in this setting.

The selection and its side stay with you when you change modes. A selected structure may be hidden by other tissue. Use **Interior**, a medial view or a section to uncover it. With no panel open, the controls recede after 11 seconds. Move the pointer or choose **Show controls** to bring them back.

| Keys | Action |
| --- | --- |
| `1` to `4` | Select a visualization mode |
| Arrow keys, `+`, `−` | Rotate and zoom |
| `R`, `S`, `L` | Reset the view, search Structures, toggle labels |
| `[` and `]` | Change opacity or slice position |
| Space | Pause or play signals in Networks |
| `F`, `?`, Escape | Toggle full screen, open the guide, close a panel or clear the selection |

## Use a phone viewer

![Stereoscopic anatomy view with the brain centered in each eye, gaze reticles and two short rows of controls](docs/screenshots/vr.jpg)

1. Open the HTTPS site in the phone's browser. Choose **Enter VR** from the atlas to take the current selection with you. Turn the phone sideways and stay seated.
2. Choose a dwell time from 0.8 to 3 seconds. The default is 1.8 seconds. Tap **Start VR**, allow motion if prompted and hold still while the viewer centers. Fit the phone into a compatible Cardboard-style viewer.
3. Look at a structure or control until the ring fills. Look away before selecting it again. **Next view** turns the model. **Interior** cycles cortical opacity and deeper structures. **Section** changes plane and advances by 5 mm. **Networks** selects, isolates and animates bundles. Select the active mode again to clear a region.
4. Use **Center** or hold the screen for at least 750 ms to recenter. Choose **Exit** to return to setup and **Back to atlas** for the detailed notes. Stop if you experience discomfort.

If orientation readings are blocked, missing or interrupted, drag and tap on the screen. **Use touch** opens a single view without requesting motion. The headset button toggles split screen in landscape. Full screen depends on the browser. The stationary stereo viewer uses a 63 mm virtual eye separation and a 2.45 m zero-parallax plane. It has no headset-specific lens profile or positional tracking. Test alignment on the intended phone and viewer before classroom use.

## How to read the evidence

- **Anatomical reference.** The surfaces, internal segmentation and MRI sections come from FreeSurfer `fsaverage`. The 52 structure entries include landmarks, functions, connections, reasoning, caveats and linked scientific references. A gold selection marks anatomy. It does not measure activation.
- **Literature.** Reasoning recruits interacting systems. The notes explain where parcel names are only approximate landmarks for a functional concept, including prefrontal regions and anterior insula.
- **Empirical findings.** The right precuneus and right cerebral white matter entries include [the partial replication](https://github.com/adberrio/analogical-reasoning-fmri-replication) of [Whitaker et al. (2018)](https://doi.org/10.1111/desc.12531). The original group figure and exact corrected peak statistics are preserved. The statistical volume and transformations needed to overlay those peaks are unavailable. No tract is assigned to the white-matter peak.
- **Structural pathways and simulation.** Sampled HCP842 streamlines show estimated anatomy with approximate alignment between two population templates. The traveling gold signals are an illustration. They provide no timing, causal direction, functional connectivity or live fMRI measurement.

**Scope and limits.** This atlas supports education and research. Individual localization and clinical decisions require other data. The hypothalamus lies within a broader ventral diencephalon label. No standalone nuclear boundary is available here. The colored sections are MRI-based and the selectable labels vary with the source segmentation. Physical phone and optical comfort checks are still needed. See [validation and open checks](docs/testing.md).

## Deploy a review copy

```sh
python tools/export_site.py dist
python -m http.server 4111 --bind 127.0.0.1 --directory dist
```

Choose a new or empty output directory. The exporter copies the HTML, modules, styles, data, fonts, models, libraries, credits, license notices and `.nojekyll`. All runtime URLs are relative, so a subdirectory such as `/Neuroquest/` works. Keep the directory layout and filename case intact.

- Serve the contents of `dist/` at the root of a separate HTTPS static preview. For GitHub Pages, a separate review repository can serve the exported files from its Pages source directory. The source branch itself also works at the root of a static server.
- Serve `.js` as JavaScript, `.json` as JSON and `.glb` and `.bin.gz` as binary data. The loader handles gzip files served directly or decompressed through HTTP content encoding. Avoid rewriting missing asset requests to the home page.
- Open `index.html#study`, `index.html#section` and `cardboard.html` from the deployed path. Check the browser console, the credits and the [device checklist](docs/testing.md#physical-phone-checklist).
- The review branch is `neuroquest-v2`. The previous quiz, illustrations and all original files remain in [the parent commit](https://github.com/adberrio/Neuroquest/tree/bc5c59ddf8103a89796aaf6da9768cc9affc1829). Keep the existing Pages source and `main` unchanged until review is complete.

## Reproduce and maintain

Run `node tests/atlas.test.mjs` with Node 24 and `sha256sum -c docs/atlas.sha256` to verify the packaged atlas. [Browser checks](docs/testing.md) cover desktop, mobile, simulated sensor permissions, gaze, fallback and accessibility. See [data preparation](docs/data.md) for checksums, coordinate transforms and rebuild instructions.

This distribution includes modified FreeSurfer anatomy, HCP842 tractography by Yeh et al. (2018) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), the original research figure, credited opening material, locally hosted fonts, Three.js and meshoptimizer. Read [the source-specific terms](BRAIN_MODEL_LICENSE.md) before reuse and retain the notices with copies.

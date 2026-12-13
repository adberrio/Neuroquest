# NEUROQUEST — Illustrated Analogy Game & 3D Brain

**Alexander Berrio** · Graduate Institute of Mind, Brain, and Consciousness · Taipei Medical University.

This is a mobile-first visual reasoning game and a **schematic 3D brain exhibit** accompanying the fMRI mini-project *Neural Activity During Analogical Reasoning: A Partial Group-Level fMRI Replication of Whitaker et al. (2018)*.

## What's new

- Eight playable challenges mixing semantic judgments and relational analogies, with **realistic illustrated object cards** (32 individually saved WebP assets, not emojis).
- Response-time charts, scoring, answer explanations, and personal CSV export.
- Rotatable, zoomable, shaded 3D brain sculpture with two pulsing **diagrammatic** peak markers, built from a procedural 3D mesh rather than a particle cloud.
- An inset of **the actual Mango FWE-corrected image** with the precise group-level statistics.
- Dedicated low-cost smartphone Cardboard/VR Box mode (`cardboard.html`) with split-screen 3D, smartphone orientation sensing where available, and ~1.8-second hands-free gaze selection.
- Touchscreen/desktop 3D fallback for visitors who do not use the headset.

## How to try

1. Extract the ZIP into one folder, keeping all image files alongside `index.html`, `game.js`, `brain3d.js`, `styles.css`, `cardboard.html`, and `cardboard.js` together.
2. For easiest desktop testing, host the folder with `python -m http.server 8000` and open `http://localhost:8000` in Chrome or Edge. Open `index.html` for the illustrated game; `cardboard.html` opens the headset mode.
3. **For phones:** Publish through GitHub Pages (Settings → Pages → deploy `main` root). Open the **HTTPS** public address on your phone, and enter **Phone VR Mode**. A secure HTTPS page is recommended for mobile sensor permissions.
4. Rotate the phone to landscape, accept motion-sensor permission if prompted, and place it in low-cost two-lens phone VR glasses. Hold your gaze over an answer card to select it. Remain stationary. If tracking fails, open the touchscreen version.

Three.js (`https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js`) is loaded over the internet on the 3D pages; the static image assets are included in the main folder. **No expensive headset is required**, but actual mobile browser/gyroscope support must be checked on the intended phone.

## Scientific accuracy

**The 3D brain is a stylized anatomical illustration, NOT a volumetric reconstruction or voxel-accurate localization.** Its two luminous markers are enlarged symbolic pointers. The **actual measured map** is displayed separately in the Mango figure; do not describe the illustrated glowing regions as statistically estimated clusters. Playing the game **does not measure the player's neural activity**. The gameplay is not a standardized test and is not the actual task used by Whitaker et al.

The real analysis used 30 participant-level COPE4 maps (Analogy > Semantic) in a group-level SPM25 one-sample t-test, whole-brain voxel-level FWE p < .05, k = 0. The results were:

- Precuneus (right atlas label), MNI (2, −66, 50), T(29) = 7.47, peak pFWE = .003, 5 voxels (very close to the midline).
- Right cerebral white-matter atlas label, MNI (38, −66, 36), T(29) = 6.86, peak pFWE = .017, 1 voxel (specific tract/function **not** established).

Original research: Whitaker et al. (2018), DOI: [10.1111/desc.12531](https://doi.org/10.1111/desc.12531).

Data: https://github.com/KirstieJane/NORA_WhitakerVendetti_DevSci2017

Analysis: https://github.com/adberrio/analogical-reasoning-fmri-replication

## Mobile/headset limitations

- Cardboard-style viewers provide split-screen optics; they do not provide independent positional tracking or hand tracking.
- Gaze selection needs a working gyroscope and the appropriate browser permission. Browser differences may affect it, particularly on iOS and embedded browsers.
- The game uses no network analytics or remote storage; individual scores remain on the device unless the user exports CSV.
- The headset VR scene is stationary and the virtual brain is rotatable automatically. Do not walk while wearing the phone viewer; discontinue use if uncomfortable.
- A phone browser must be able to load ES modules from jsDelivr to display the 3D scene.

## Credits

Illustrated object assets: newly generated digital product-style illustration sheet, cropped into individual assets for this educational game. The experimental analogy questions are new examples. The original author's figure is not repurposed here.

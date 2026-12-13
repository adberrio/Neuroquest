# NEUROQUEST — Illustrated Analogy Game & 3D Brain

**Alexander Berrio** · Graduate Institute of Mind, Brain, and Consciousness · Taipei Medical University.

This is a mobile-first visual reasoning game and a **schematic 3D brain exhibit** accompanying the fMRI mini-project *Neural Activity During Analogical Reasoning: A Partial Group-Level fMRI Replication of Whitaker et al. (2018)*.

## What's new

- Eight playable challenges mixing semantic judgments and relational analogies, with **realistic illustrated object cards** (32 individually saved WebP assets, not emojis).
- Response-time charts, scoring, answer explanations, and personal CSV export.
- Rotatable, zoomable MRI-derived FreeSurfer fsaverage reference brain with cerebral hemispheres, cerebellum and brainstem, natural shading, and two pulsing **diagrammatic** peak markers. A schematic sculpture remains as a fallback if the model is unavailable.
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

**The 3D brain is an MRI-derived average reference anatomy (FreeSurfer fsaverage) when loaded, NOT a reconstruction of the study participants or a voxel-accurate localization.** Its two luminous markers are enlarged symbolic pointers. The **actual measured map** is displayed separately in the Mango figure; do not describe the illustrated glowing regions as statistically estimated clusters. Playing the game **does not measure the player's neural activity**. The gameplay is not a standardized test and is not the actual task used by Whitaker et al.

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
- A phone browser must support import maps, WebGL and ES modules from jsDelivr. The ~6.85 MB reference GLB is loaded once per page from a pinned public source via jsDelivr with a raw GitHub fallback. The original sculpture remains available if both asset URLs fail.

## Credits

Illustrated object assets: newly generated digital product-style illustration sheet, cropped into individual assets for this educational game. The experimental analogy questions are new examples. The original author's figure is not repurposed here.

## Anatomical reference model

Derived from FreeSurfer's fsaverage subject (aseg segmentation and pial surfaces). Fischl et al., Neuron 2002; Fischl et al., Human Brain Mapping 1999. GLB assembled by takuhironishimura/Brain_Model; [pinned source revision](https://github.com/takuhironishimura/Brain_Model/tree/1e30bf3beba09a4672913991dab612b3090d0bf2). NeuroQuest rotates and normalizes the mesh, displays only its five external anatomical meshes, and substitutes neutral anatomical materials. The underlying model is unchanged. See [model attribution and license](BRAIN_MODEL_LICENSE.md). The atlas is not registered to the statistical peaks; the original Mango figure remains the quantitative reference.

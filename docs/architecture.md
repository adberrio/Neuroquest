# How the atlas works

[Return to NeuroQuest](../README.md) · [Scientific data](data.md) · [Tests](testing.md)

## From quiz to atlas

The original web and Cardboard clients relied on game state, drawing code, an illustration collection and a remotely loaded brain. The old model contained 25 meshes, with only the hemispheres, cerebellum and brainstem visible. The new implementation reuses the brainstem, 20 internal meshes and the exact Mango image. The rest of the anatomy comes from the corresponding FreeSurfer template. Both versions remain available in Git history.

Two clients now control the same anatomical scene. Neither requires accounts, a shared session server or a remote model service. The website handles inspection and reading. The phone viewer offers a stationary binocular view with short controls and labels in the scene. The original game logic and illustration files stay in the parent revision.

## Runtime

| Component | Responsibility |
| --- | --- |
| [Bootstrap](../src/core/boot.js) and [UI helpers](../src/core/ui.js) | Load the appropriate client, share controls and provide a labeled still with retry if the renderer cannot start. |
| [Anatomy](../src/core/anatomy.js) and [region mapping](../src/core/regions.js) | Own selection, side, pose, mode, display parameters, visibility and annotation rules. Keep the atlas in a common coordinate system. |
| [Asset loader](../src/core/assets.js) and [picking](../src/core/picking.js) | Decode the packaged GLB layout. Reject groups of triangles that cannot intersect a ray before testing individual faces. Rays serve web clicks, phone taps and gaze. |
| [Lighting](../src/core/lighting.js) and [display](../src/core/renderer.js) | Combine matte directional light, baked visibility and shading with independent depth passes for translucent layers. Adjust drawing resolution to the available frame budget. |
| [Sectioning](../src/core/sectioning.js) and [tissue display](../src/core/tissue.js) | Use a common plane for mesh clipping and the sampled T1/label slice. A click on tissue resolves to its voxel label. The anatomical edge letters follow the projected axes. |
| [Networks](../src/core/networks.js) | Sample the reference fibers, create narrow ribbons, isolate bundles and move an optional amber signal using a separate time parameter. |
| [Web client](../src/web/explorer.js) | Coordinate camera fitting, pointer input, the opening, labels, controls, guide, searchable index, notes, citations and figure. |
| [Phone client](../src/vr/viewer.js) | Manage the stereo rig, device orientation, gesture fallback, dwell, controls, recentering and exit. |
| [State links](../src/core/share.js) | Carry mode, selected region, hemisphere, named view, cut, opacity, tract and signal settings between pages through validated URL parameters. |

### State and rendering

The renderer runs locally in ES modules using Three.js r164.1. The first surface model is about 402 kB. A capable desktop can replace it with a more detailed surface. The low-detail model remains available if the upgrade fails. Touch devices, low-memory clients and phone VR use the lighter geometry. Internal structures, the gray–white surfaces, section volume and tractography load on demand. Data are reused across mode changes. Selecting a region changes the per-vertex highlight only when the region or side changes.

The lighting passes resolve the nearest surface within each transparent group. Deep structures render before the translucent cortical shell. This limits stacking of many back faces and gives the opacity control a predictable result. An isolated structure can be inspected without a camera flight through tissue.

Sections use one slice of a 1 mm volume at a time. This keeps the sampled anatomy aligned with the visible cut while avoiding the memory and sampling cost of a full volume ray march in both eyes. The renderer uses a selected region's most populated labeled plane as an initial position when possible. The user can move away from that position.

A static web scene avoids repeated GPU draws. The display samples active frame intervals and adjusts pixel density with a cap of 1.75 million pixels on small clients, 1.8 million across both eyes in VR and 4.2 million on desktop. These are operating targets. Browser, display and GPU limits still matter. Angular tracking rotates the viewer about a fixed point. The rig renders two off-axis views with independent scissor rectangles. An anatomical ray starts at the center eye for gaze or in the matching eye for a touch. A target must remain stable for the selected dwell time. Departure or a long interruption cancels progress.

### Content and privacy

Each key in [regions.json](../data/regions.json) joins a visible selection to anatomical landmarks, cognitive functions, reasoning, connections, caveats and literature. [pathways.json](../data/pathways.json) describes what can be concluded from a bundle. [references.json](../data/references.json) holds bibliographic records. [evidence.json](../data/evidence.json) keeps the empirical results separate. Use the data files to update text and citations. A new selectable structure also needs a supported mesh or segmentation rule, a selection test and source documentation.

The opening uses a local Blender rendering of tree branches, a view of callosal fibers, a licensed eye photograph and a frame of the MRI model. The resemblance between branches and fibers is a visual analogy. Session storage remembers presentation preferences when available. Sensor readings stay in memory on the device. There is no telemetry. External citations and credits are ordinary links.

## Design and data choices

The references informed the interaction design. The meshes, content and implementation have independent sources.

- [UW Virtual Brain](https://schlosslab.discovery.wisc.edu/uw-virtual-brain-project-2/) and [Geometric Medical](https://geometricmedical.com/360-brain-virtual-reality) informed the stationary, large-scale presentation. [Atlas Neuro](https://www.atlas-neuro.com/) and [UBC Neuroanatomy](https://neuroanatomy.ca/3D/wholebrainPG.html) informed the organ-first browser view.
- [Neurotorium](https://neurotorium.org/tool/brain-atlas/) and [BioDigital](https://human.biodigital.com/view?id=production/maleAdult/sagittal_brain_cross_section&lang=en) informed the transition from whole brain to section. [BrainFacts](https://www.brainfacts.org/3d-brain), [The Human Brain](https://thehumanbrain.ca/models) and the [annotated Sketchfab reference](https://sketchfab.com/3d-models/3d-brain-anatomy-36870e0970f044a8957b0af3a180a7eb) informed the label and short-note approach.
- The [Visible Human Project](https://www.nlm.nih.gov/research/visible/index.html) and [BigBrain](https://bigbrainproject.org/) provide images of different specimens. The matching FreeSurfer MRI and segmentation allowed sectioning within one reference space. This choice avoids assigning the surface of one template to another person's tissue.
- [XTRACT](https://fsl.fmrib.ox.ac.uk/fsl/docs/diffusion/xtract.html) provides protocols for extracting pathways. The distributed [HCP842](https://brain.labsolver.org/hcp_trk_atlas.html) curves offered sampled trajectories with documented reuse terms. They are an approximate comparison against the anatomy. See [the transforms and their limits](data.md#structural-pathways).
- No registered group statistical volume was available to support a voxel overlay. The selected parcel is contextual and the replication panel retains the measured figure. A future overlay requires the actual statistical map, space and transform chain, and independent checks of laterality and extent.

The visual treatment follows the supplied obsidian, graphite, anatomical ivory, muted copper, bone white and antique gold palette. Source Serif 4 carries titles and labels. Inter carries controls, instructions and statistics. Most controls recede while the user studies the specimen.

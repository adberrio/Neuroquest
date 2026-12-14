# NeuroQuest in the browser and phone viewer

[Guide and setup](../README.md) · [Data and interpretation](data.md) · [Tests](testing.md)

These are captures of the running application. Select any image for the full resolution. The phone and stereo screenshots use Chromium touch emulation. They show what the display draws before a headset's lenses.

## Anatomy

Select a labeled landmark, tap the cortex or use **Structures** to choose a side. Drag the brain for a free view or choose a standard anatomical viewpoint.

![Three-quarter anatomy with four labels](screenshots/anatomy.jpg)

## Interior

Use cortical opacity to see deeper structures. Select a structure to inspect it in place, focus on it or hide the surrounding tissue.

![Deep structures visible through the cortex](screenshots/interior.jpg)

![Right thalamus selected with the anatomical notes open](screenshots/thalamus.jpg)

## Section

A right thalamic selection carries into each of the three planes. The last view isolates an axial slice in grayscale. All four displays use data from the same FreeSurfer MRI.

| Sagittal | Coronal |
| --- | --- |
| ![Sagittal cut](screenshots/sagittal.jpg) | ![Coronal cut](screenshots/section.jpg) |
| **Axial** | **Isolated T1 image** |
| ![Axial cut](screenshots/axial.jpg) | ![Grayscale section](screenshots/t1.jpg) |

## Networks

Sampled HCP842 diffusion tractography provides eight pathway families. The second view emphasizes the superior longitudinal fasciculus. The traveling amber highlights are educational simulations.

![All sampled tract families](screenshots/networks.jpg)

![Selected superior longitudinal fasciculus](screenshots/slf.jpg)

## Evidence in context

The selected reference region is the right precuneus. Consult the original Mango image for the measured effect and use the two peak entries for their coordinates, corrected probabilities and extents.

![Right medial cortex with the original replication findings in a side panel](screenshots/study.jpg)

## Phone browser

| Surface | Interior | Study sheet |
| --- | --- | --- |
| ![Portrait anatomy](screenshots/mobile.jpg) | ![Portrait interior](screenshots/mobile-interior.jpg) | ![The study panel on a phone](screenshots/mobile-study.jpg) |

## Phone VR

The two eyes share the scene and have different camera origins. The stills use stationary touch fallback. Gaze and orientation are covered in the [test report](testing.md).

![Stereoscopic Anatomy](screenshots/vr.jpg)

![Stereoscopic Interior](screenshots/vr-interior.jpg)

![Stereoscopic Section](screenshots/vr-section.jpg)

![Stereoscopic Networks](screenshots/vr-networks.jpg)

## Credits

Derived from FreeSurfer's fsaverage subject (aseg segmentation and pial surfaces). Fischl et al., Neuron 2002; Fischl et al., Human Brain Mapping 1999. Original model by takuhironishimura. HCP842 tractography by Yeh et al. (2018), sampled, transformed and rendered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Empirical figure by Alexander Berrio. [Complete sources, modifications, HCP acknowledgments and terms](../BRAIN_MODEL_LICENSE.md).

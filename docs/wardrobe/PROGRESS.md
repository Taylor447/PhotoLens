# S2 implementation checkpoint — 2026-11-29

Latest repair: see `S2_SMOOTHNESS_FIX.md`. The historical failed smoothness experiments below are superseded by conforming local refinement and post-refinement calibration; the final combined acceptance run is enforced in CI. Whole-stage S2 completion still requires the remaining anatomy and U4 gates.

Base: b0c85b8 (deployed S1). The Windows-only audit commit 493a19d was unavailable in this environment; measurement tooling was restored from the recorded implementation.

Implemented:
- Iterative calibration of the emitted triangle mesh, compensating Catmull–Clark shrinkage by fitting torso control-ring radii.
- Swept 48-segment cyclorama, background-derived floor (10 L* darker in linear input color space), procedural foot contact texture and PCF soft shadows.
- Procedural room IBL, SSAO with up to 4x MSAA; low-power FXAA fallback.
- Existing light presets preserved, neutral studio preset added, 250 ms light transition without remounting the renderer.
- Deterministic geometry generator/audit and regression tests. No new package or network asset.

Validation:
- Baseline npm test: 61 tests PASS, production build PASS.
- Changed code: all 61 existing unit tests PASS; 2 new calibration/stage tests PASS; production build PASS (7.73 seconds).
- Seed 20261129: 4 reference presets + 200 independent random inputs, both LODs = 408 cases. Chest/waist/hip calibration PASS 408/408; largest error 0.27285 cm, threshold 0.5 cm unchanged.
- U3 overall FAIL: sharp crotch/armpit/sole faces remain above 35 degrees. No retrospective crease exemptions used. Three Taubin smoothing candidates (10, 20, 30 iterations at lambda .5 / mu -.53) were tested on the default high mesh and rejected: maxima 113.08, 113.38, 113.80 degrees. Candidate smoothing was not applied to production.
- U4 and visual QA NOT VERIFIED: local Chromium binary missing, official Playwright browser download failed, cloud browser cannot reach the isolated local server. No after-image has been inspected; no pixel luminance acceptance result claimed.

## Windows visual follow-up — 2026-11-29

- Chromium/Playwright on Windows captured and inspected desktop 1440×900 and mobile 390×844 after images. The first images exposed a blank 3D canvas: SSAO had no preceding color `RenderPass`. Added the missing pass; second captures show the mannequin, floor and contact shadow in both viewports. No browser console/page errors were reported.
- The hard horizontal floor/wall boundary from S1 is gone in the inspected images. The long directional shadow is still visually strong. The mobile closet summary overlays the bottom of the canvas; recheck visual priority before release.
- A split crotch junction experiment retained a closed mesh and passed the pose/self-intersection tests, but only reduced the maximum low-detail fold from approximately 135.0° to 129.7° and left adjacent folds above 35°. It was reverted. No new crease exemptions were introduced.
- Local render and geometry changes remain a checkpoint. U3 sharp normals and full U4 pixel/gradient quantification are still failing or unverified. The 3D canvas rendering regression is covered by a new Playwright check, pending CI.

S2 is NOT COMPLETE and NOT READY TO MERGE/DEPLOY. Remaining C1 requirements include revised junction topology/profile anatomy, thumbs, configurable head ratio and comprehensive calibration dimensions. U3 smoothness, U4 rendered contrast/seam measurements, dev QA route/contact sheets and browser regression must pass before release. Do not relax thresholds or replace actual measurements with input values.

No new licenses/dependencies: scenery is authored procedural geometry; RoomEnvironment/SSAOPass/FXAA are included in the already pinned Three.js dependency.

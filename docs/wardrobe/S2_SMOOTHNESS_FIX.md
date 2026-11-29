# S2 smoothness repair — 2026-11-29

The old low/high body surfaces had adjacent-face angles above 100 degrees at the crotch and armpit. Global smoothing shrank the silhouette without resolving those junctions.

## Implementation

- Conforming local Loop subdivision marks sharp edges, refines their complete vertex fans and triangulates transition faces. Shared edges are emitted once. The internal refinement target is 32 degrees; the acceptance limit stays 35 degrees. No crease exemptions are used.
- One refinement operator is reused across all body morph targets, preserving vertex correspondence and the exact accumulated morph result.
- Chest/waist/hip circumference is measured on triangle-plane intersections after refinement, and fitted again to compensate shrinkage.
- The control cage accommodates broad chest soft tissue at shoulder attachments. Upper-arm pivots follow that attachment in very broad synthetic inputs. Elbow skinning transitions span a larger distance to prevent an inner-elbow fold in the seated pose.
- If coarse faces become too small or retain a sharp normal, the body starts from the next cage subdivision level. Low LOD then collapses short edges only after checking vertex links, orientation, face area and neighboring normals. The budget is 20,000 triangles, without exemptions.
- The cyclorama follows camera yaw so the rear wall cannot cover the mannequin in a rear view. A development-only QA page and visual capture tool cover body/light/angle and outfit comparisons.

## Validation available locally

- 48 posed bodies (four presets plus two extremes, four poses, two LODs): no self-intersection; minimum triangle area 0.0002425 cm², above the existing 0.0001 cm² threshold.
- Full existing suite plus calibration/stage tests: 63/63 PASS, 394.12 seconds.
- Four focused calibration/refinement/stage tests: PASS, including closed transition topology, measured analytic perimeter and exact subdivision weights.
- A complete 408-case deterministic run reached max normal angle 34.736513 degrees and max circumference error 0.268345 cm. It exposed one low-LOD budget violation, then fixed by validated edge collapse. That case now has 19,500 triangles, angle 34.051699 degrees and circumference error 0.025741 cm. The full acceptance command runs in CI to verify the final combined result.
- Programmatic Vite build: PASS, 9.25 seconds. Standard build and browser checks run in CI.

## Scope and evidence

`npm run qa:mannequin` writes `qa-out/calibration.json` and fails for a normal angle above 35 degrees, a calibration error above 0.5 cm, a non-manifold edge, a degenerate face, or a triangle budget violation. The Pages build workflow now runs this check on every PR.

Start Vite and open `/PhotoLens/dev/qa/`. `npm run qa:visual` requires the same Playwright development installation used by the browser workflow. `PHOTOLENS_PLAYWRIGHT` may point to an existing Playwright installation, and `PHOTOLENS_QA_URL` may override the local server URL. The tool produces the catalog sheet, four body contact sheets and ten 2D/3D outfit pairs. Output is local and ignored by git.

This repairs the smoothness blocker. It does not certify unimplemented anatomy features or U4 luminance requirements as complete. Final visual sheets and CI results must be recorded before upgrading the whole S2 stage status.

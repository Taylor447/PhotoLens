# S2 visual findings — 2026-11-29

Status: baseline only; none of these findings is marked fixed.

| ID | Evidence | Location / severity | Finding | Required recheck |
| --- | --- | --- | --- | --- |
| S2-01 | desktop-studio3d.png | floor/wall at y≈787, major | Hard horizontal join between floor and background | Cyclorama and U4 pixel measurement |
| S2-02 | desktop-studio3d.png | lower canvas below y≈823, major | Initial viewport clips lower mannequin behind dialog footer | Full subject visibility at target viewport |
| S2-03 | mobile-studio3d.png | y≈707–787, major | Closet summary covers part of the stage; lower subject clipped | Mobile stage and footer layout |
| S2-04 | desktop-studio2d.png, mobile-studio2d.png | head/neck/shoulder, major | Visible gaps between head, neck and body; arms appear as thin disconnected outlines | S3 SVG topology review |
| S2-05 | desktop-wardrobe.png, mobile-wardrobe.png | initial viewport, moderate | Controls consume viewport; catalog thumbnails below fold | Scrolled contact sheet plus S3 catalog layout |

All six referenced screenshots were opened and inspected. These viewport captures do not replace complete contact sheets. After-images, fix references and severity reassessment remain pending.

## After-image check, 2026-11-29

Windows Playwright captured 1440×900 and 390×844 Studio 3D after the S2 draft. The first pair showed a blank light canvas. The compositor was missing a scene-color pass before SSAO. After adding `RenderPass`, the second pair (`qa-s2-fixed/desktop-studio3d.png`, `qa-s2-fixed/mobile-studio3d.png` in the workspace) visibly contains a complete mannequin, continuous floor/wall tone and foot contact. S2-01 appears improved visually, but the required U4 pixel measurement is pending. S2-02 and S2-03 need scroll/overlay review. The overly long directional shadow is an additional moderate finding. The blank canvas is fixed locally and awaits CI confirmation.

# GB-24 rebuild report

## 1. Skills actually read and techniques applied

- `C:\forge\skills\emil-design\skills\emil-design-eng\SKILL.md` — purposeful motion, custom easing, press feedback, transform/opacity-first animation, clip-path reveals, reduced-motion fallback.
- `C:\forge\skills\emit-anim\SKILL.md` — staged entrance choreography, interruptible transitions, spring-like feedback, and short interaction timings.
- `C:\forge\skills\impeccable\SKILL.md` plus `C:\forge\skills\impeccable\.agents\skills\impeccable\reference\init.md` — anti-slop review, product context, hierarchy, touch sizing, and pre-ship detection.
- `C:\forge\research\open-design\skills\gsap-scrolltrigger\SKILL.md` — scrubbed depth, pinning, batch reveals, scroller integration, and refresh discipline.
- `C:\forge\research\open-design\skills\gsap-timeline\SKILL.md` — ordered entrance sequencing and position-parameter choreography.
- `C:\forge\research\open-design\skills\gsap-plugins\SKILL.md` — local plugin usage and Flip-style layout morphing. The user-written `gsap-plugins (Flip)` path does not exist; the canonical local folder is `gsap-plugins`.
- `C:\forge\research\open-design\skills\gsap-performance\SKILL.md` — limited triggers, lazy imagery, and GPU-friendly motion.
- `C:\forge\research\open-design\skills\emilkowalski-motion\SKILL.md` — restrained feedback motion and clear motion purpose.
- `C:\forge\research\open-design\skills\taste-skill\SKILL.md` — editorial art direction and avoiding generic card-grid treatment.
- `C:\forge\research\open-design\skills\frame-liquid-bg-hero\SKILL.md` — layered full-bleed hero, vignette, ambient radial light, and static fallback.

Also reread the GB-24 brief and prior report, inspected the supplied assets, the v3 backup context, Morgenis v2, and the live Igloo reference captures. The other skills listed in the prior report were inherited context, not re-read in this pass.

## 2. Files read and written

Read: `C:\forge\titan-training\CODEX-BRIEF-GB24.md`, prior `CODEX-REPORT.md`, `menu-data.v3.json`, existing `index.html`, `styles.css`, `app.js`, `verify-menu.js`, the vendored GSAP/ScrollTrigger/Flip/Lenis files, supplied optimized assets, `C:\forge\site-redesign-v2\index-ada-checked.html`, the local skills above, and Igloo via Playwright.

Written: `index.html`, `styles.css`, `app.js`, `PRODUCT.md`, `DESIGN-NOTES.md`, `CODEX-REPORT.md`. Existing `menu-data.json`, `verify-menu.js`, `.nojekyll`, optimized assets, and vendors were preserved. Screenshots and the motion proof video were written under `C:\Users\nickm\gb24-out\local-pass2\` and `C:\Users\nickm\gb24-out\igloo-pass2\`.

## 3. Assumptions made

- `menu-data.v3.json` remains the authoritative content source; no menu item, price, description, or tag was invented or dropped.
- Edwardsville hours remain unpublished, and brunch remains unavailable there.
- The supplied logo stays inside a cream rounded badge so the original mark is not distorted.
- Signature and interlude images are used as honest category atmosphere, not mislabeled as exact dishes.
- The Igloo page was referenceable visually but not reliably inspectable as semantic DOM content after the 20-second wait.

## 4. Verification results

- `node --check app.js`: PASS.
- `node verify-menu.js`: PASS — 192 items; every name, price, tag, and description matches `menu-data.v3.json`.
- Local server: `python -m http.server 8125` served the site.
- Playwright 390×844 and 1440×900: 0 console errors, 0 page errors, 0 failed requests.
- Horizontal overflow: `document.documentElement.scrollWidth` matched viewport width exactly at both sizes: 390 and 1440.
- Active dinner menu: 75 rendered rows across 11 sections; the full data set remains 192 items across all periods.
- Search: `gumbo` returned 2 rows with 2 highlighted matches at both sizes; the empty state and live status are implemented.
- Location state: St. Peters updated the persisted links; Edwardsville updated address/phone and showed the brunch notice.
- Motion proof: 7 mobile scroll-offset frames had adjacent mean pixel differences of 64.62, 53.53, 50.98, 48.28, 38.95, and 29.68; the recorded Playwright video is 1,204,976 bytes and approximately 6.5 seconds.
- Impeccable detector: only warnings for its generic single-font heuristic and layout-transition heuristics; no fatal scan result. The single-font warning does not reflect the explicit Playfair Display + DM Sans pairing in the page source.

## 5. Honest self-critique

This is materially beyond pass 1's “stills with buttons”: the hero now has layered entrance and scroll choreography, the mobile header keeps Call and Directions, locations and brunch state are real, the marquee reacts to velocity, signatures have pinned/snap behavior and tilt/parallax, and the menu is a sticky, searchable, section-aware browsing system.

The remaining weakness is deliberate: the 192-item menu still prioritizes fast scanning over a fully cinematic treatment on every row, and Igloo's production DOM could not be reverse-engineered because its content remained canvas-like and textless in this environment. The Gulf Shores result is now restaurant-specific and motion-led, but it is an Igloo-adjacent interpretation, not a copy.

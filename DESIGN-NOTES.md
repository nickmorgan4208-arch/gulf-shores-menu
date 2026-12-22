# Design notes

## Igloo reference pass

- Loaded `https://www.igloo.inc` in Chromium at 390×844 and 1440×900 with `--use-gl=angle`, `--use-angle=swiftshader`, `--enable-unsafe-swiftshader`, and `--ignore-gpu-blocklist`; waited the requested 20 seconds after DOM load.
- The page did render a pale, low-contrast canvas-like scene: a large IGLOO wordmark, white/grey modular UI labels, and a central geometric igloo built from block forms over a snowy landscape. The mobile top and post-scroll captures were visually similar, with subtle object/lighting changes rather than a usable DOM-driven content page.
- `document.body.innerText` was empty at inspection time, so no reliable production DOM or script choreography could be inferred. I used the observable design cues only: oversized spatial object, quiet fixed overlays, modular labels, low-noise composition, and stateful depth.
- Reference captures: `C:\Users\nickm\gb24-out\igloo-pass2\igloo-390-top.png`, `igloo-390-scroll.png`, `igloo-1440-top.png`, `igloo-1440-scroll.png`.

## Gulf Shores implementation notes

- The site deliberately lands between Gulf Shores' real Cajun/coastal identity and Igloo's spatial craft: real Gulf Shores food photography, bayou emerald/linen/cayenne, editorial Playfair + DM Sans type, and motion that changes depth or state.
- Hero: GSAP entrance timeline with custom char splitting, back-style spring rise, blur-to-sharp image settle, vignette, logo badge pop, clip-revealed kicker, magnetic CTAs, Lenis-smoothed ScrollTrigger depth, per-line drift, and a rounded hero mask transition.
- Location switcher: Flip glider, masked vertical text roll, persisted localStorage selection, updated Call/Directions links, Edwardsville brunch notice, and a simple animated SVG route line.
- Signatures: desktop pinned horizontal scrub with inner image parallax, reveal copy, pointer tilt, progress rail; mobile snap carousel with live progress behavior.
- Menu: sticky meal-period/search control, Flip glider, section chips with scrollspy, Flip-backed reflow hook for search, staggered batch reveals, dotted leaders, tabular prices, highlighted matches, empty state, and full-bleed category interludes.
- Quality gates: reduced-motion fallbacks, touch press state, fine-pointer cursor, lazy images with dimensions, no horizontal overflow at tested widths, and no invented restaurant claims.

## Comparison notes

- Compared with the pass-1 / Morgenis floor, this version has stronger visual rhythm, more meaningful motion, a richer mobile header, a true menu browsing system, and a much more deliberate photo/type relationship.
- It is not a literal Igloo reproduction. Igloo's production content was not inspectable beyond the canvas-like reference state, and the Gulf Shores page has a fundamentally different job: guests must still scan 192 real menu items quickly.

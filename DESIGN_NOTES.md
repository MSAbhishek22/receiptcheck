# ReceiptCheck — Premium Redesign Notes (9 Dec 2026)

User verdict on previous pass: palette + 3D UI "basic". Identity assigned:
**investigative noir dossier** — charcoal ink field, paper-cream text panels,
verdict green/amber/red as the only saturated colours, mono accents,
stamped-receipt motif, grain/vignette background, dense rich first screen.

## References inspected (≥5, ≥3 sources) — adapted, never copied

1. **Design Details — dark websites collection** (designdetails.io/collections/dark-websites)
   Studied: near-black fields where content supplies the light; one accent does
   the pointing; small mono labels + big headlines; a cream break in the dark.
   Adapted: charcoal field, verdict colours as sole accents, mono case labels,
   paper-cream panels as the break. Not copied: any site's layout/assets.
2. **E2B / AI Agent Cloud** (designdetails.io/websites/e2b-dev)
   Studied: black page, mono labels, bracketed tags, glitchy noise texture,
   terminal mood. Background: noise/grain over flat black.
   Adapted: film grain + vignette over charcoal; bracketed mono tags
   ([CASE FILE], [EXHIBIT A]). Not copied: orange accent, glitch effect.
3. **Seldon** (designdetails.io/websites/seldon-com)
   Studied: near-black #0A0A0C, thin white wire diagrams, red critique cards
   like annotations. Adapted: thin hairline rules/diagram feel in the 3D scene
   (link lines, stems), red reserved for "not found" critique. Not copied:
   serif display type, card shapes.
4. **Godly** (godly.website, via design.withfudge.com/share/godly.website-design)
   Studied: pure-black canvas, monochrome UI so content provides all colour,
   dense full-bleed grid, tight tracking. Background: flat black void.
   Adapted: monochrome chrome; only verdict nodes/cards carry saturation;
   dense first screen. Not copied: masonry grid, teal accent, pill language.
5. **Land-book dark landing pages** (land-book.com dark-colors collection)
   Studied: dark hero + proof/product immediately visible, restrained chrome.
   Adapted: hero copy and 3D evidence board share the first screen.
   Not copied: any listed site's hero composition.
6. **Minimal gallery / nocturnal minimalism** (createtoday.io reference)
   Studied: near-black #1a1a1a (not pure black), bone #dad4cb secondary text,
   hairline rules, wide-tracked uppercase labels, sharp corners.
   Background: soft near-black field, no gradient theatrics.
   Adapted: warm charcoal + bone/cream text, hairlines, sharp-ish corners,
   tracked mono labels. Not copied: gallery grid, script wordmark.

## Background study (per standing rule)
References use: flat near-black void (Godly), noise texture on black (E2B),
soft warm near-black (minimal). Rebuilt from ReceiptCheck's own identity:
charcoal ink field (#12100d→#1b1813 radial falloff) + SVG film grain +
vignette + faint dossier grid lines — approach adapted, no asset copied.
Contrast: cream text on charcoal ≥ 12:1; verdict colours on cream panels
darkened for text use.

## Palette
- Ink field: #14120e / #1d1a14 · Panel paper-cream: #f3ecdc · Bone text: #e8e0cc
- Muted: #a79c86 · Hairline: rgba(232,224,204,.16)
- Verdict only saturated: green #2fae62 (text #166b3a on cream),
  amber #e09a1f (text #8a5a00), red #e0453a (text #9c241c)
- Stamp ink: desaturated red-brown for rotated verdict stamps.

## 3D scene polish
Fog for depth, emissive glowing verdict nodes with additive halo sprites,
curved bezier link lines (string-on-evidence-board), cream mono labels,
dark grid floor, warm key light + cool rim. Data mapping unchanged:
colour = verdict, height = match %, links to source sentence nodes.
Reduced-motion + off-screen pause preserved.

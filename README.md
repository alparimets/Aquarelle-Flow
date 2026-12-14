# Aquarelle-Flow
Aquarelle Flow is a cozy, low-pressure watercolor idea generator. Pick a category and a mood (or let it surprise you), press **Inspire me**, and get a card with:

- **A painting idea** built from a subject, a mood and light, a technique challenge and a format: more than 70,000 combinations plus the 40 hand-written classics. Recently seen subjects, moods and challenges are kept out of rotation, so ideas keep feeling new.
- **A step-by-step guide** with a procedural watercolour illustration for every step (sketch → first wash → forms → shadows → details), painted in the idea's own palette.
- **A pigment palette** of 2–4 real pigments (Colour Index codes, temperature, transparency, granulation, staining), chosen by harmony rules: Complementary Duo, Split-Primary Triad, Analogous + Accent or Earthy Botanical. You can lock the palette, shuffle the harmony, swap any pigment for a substitute, preview the pairwise mixes (including the shadow neutral), and slide from tea to cream to see light and strong washes.
- **A Quick Study card** that turns the idea into a finishable mini-study: a framing rule drawn as a schematic in the shape of the chosen format, real format sizes, a 10-, 20- or 40-minute (or open-ended) session with a calm timer that can move the step guide along, one optional focus, and which palette colour does the light wash, the body, the dark accent and the focal pop.
- **Technique cards** (graded wash, wet-on-wet, glazing, lifting, negative painting and more), each with a demo painted in your current palette. Steps, study phases and challenges link straight to the technique they need.
- **My Paintbox**: tick the paints you own and build palettes from them only. The first visit starts from a 12-pan starter set.

Everything runs in the browser with no backend. Saved ideas, the paintbox, the locked palette and the idea history live in `localStorage`.

## Where things are

- `src/data/ideaParts.ts`: subjects, moods, challenges and formats. Add a subject here to grow the generator.
- `src/data/ideas.ts`: the hand-written classics.
- `src/data/pigments.ts` and `src/data/harmonyTemplates.ts`: the pigment library and harmony rules.
- `src/lib/ideaEngine.ts`, `src/lib/paletteEngine.ts` and `src/lib/colorMixing.ts`: idea picking, palette building and subtractive mixing.
- `src/data/studies.ts` and `src/data/techniques.ts`: composition layouts, formats, timeboxes, focuses and technique cards.
- `src/illustrations/`: the step drawings (`archetypes.ts`) and their step text (`steps.ts`).

`npm run dev`, `npm test`, `npm run build`. Deployed to GitHub Pages via `.github/workflows/deploy.yml`.

# Field Guide graphics

Twelve graphics for `/agent-readiness`, each in a wide and a narrow variant,
plus the overview in a second colour treatment for comparison. They are not
wired into the page yet; that waits for the copy to settle.

- SVGs: `public/field-guide/`
- Generator (source of truth): `docs/graphics/build-field-guide-graphics.mjs`
- Preview gallery (not deployed): `docs/graphics/field-guide-preview.html`

## Files

| # | Graphic | Wide (viewBox 960 wide) | Narrow (viewBox 340 wide) |
|---|---------|-------------------------|---------------------------|
| 1 | Overview: three layers | `overview-wide.svg` | `overview-narrow.svg` |
| 2 | Layer lede: Content | `layer-content-wide.svg` | `layer-content-narrow.svg` |
| 3 | Layer lede: Domain | `layer-domain-wide.svg` | `layer-domain-narrow.svg` |
| 4 | Layer lede: Operations | `layer-operations-wide.svg` | `layer-operations-narrow.svg` |
| 5 to 11 | Experiment 1 to 7 | `experiment-N-wide.svg` | `experiment-N-narrow.svg` |
| 12 | Systems view | `systems-wide.svg` | `systems-narrow.svg` |
| alt | Overview, ivory-plate treatment | `overview-wide-cream.svg` | `overview-narrow-cream.svg` |

File names use layer ids and experiment numbers, not names, so they survive a
copy rewrite.

## Changing the text

Every string on every graphic is real SVG `<text>`. Nothing is outlined.

All strings live in the `LABELS` object at the top of the generator. Edit
there, then:

```
node docs/graphics/build-field-guide-graphics.mjs
```

and open `docs/graphics/field-guide-preview.html`. SVG does not wrap text, so
each array item in `LABELS` is one line: after an edit, look at the preview
and move words between lines if something runs long. Budgets that held in
testing: captions about 31 characters per line (33 in the probe panel),
systems-view column labels about 13.

The generator has no dependencies and does not read `copy.ts`. That is
deliberate: on-graphic text is shorter than the copy, so somebody has to
choose the short form.

### Manifest: which string comes from which `copy.ts` field

All paths are under `fieldGuide` in `src/content/copy.ts`.

| On the graphic (`LABELS` key) | Source | Used in |
|---|---|---|
| `01` `02` `03` (`layers[i].number`) | `layers[i].number` | all |
| `Content`, `Operations` (`layers[i].name`) | `layers[0].name`, `layers[2].name` | all |
| `Domain` (`layers[1].name`) | `layers[1].name` is "Domain of interest"; shortened | all |
| `Domain of interest` (`layers[1].descriptor`) | `layers[1].name` | overview, lede, systems |
| `Objects agents access`, `Envisioned output` (`descriptor`) | The owner's sketch. Not in `copy.ts` yet; closest is `layers[0].tagline` ("The objects you expose to an agent") | overview, lede, systems |
| `object declarations, interfaces & contracts, human-qualified vocabulary` (`tagline`, `taglineLine`, `taglineNarrow`) | `layers[0].tagline`, shortened | overview, lede, systems |
| `dynamic domain model` | `layers[1].tagline`, shortened | overview, lede, systems |
| `instrumented, auditable process` | `layers[2].tagline` | overview, lede, systems |
| Experiment names (`experiments[n].name`, `nameLines`) | `layers[i].experiments[j].name`, verbatim | lede, detail, narrow systems |
| Short column names (`colName`): "Domain model", "Deterministic boundary", "Workflows from observation", "Single owner of judgment" | Same field, shortened to fit a 120-unit column | wide systems only |
| Probe names (`probe`, `probeLines`) | `experiments[j].procedure.label`, verbatim | lede, detail, narrow systems |
| Short probe names (`colProbe`): "Tradeoff probe" and so on | Same field without "The" | wide systems only |
| `question` lines ("how your leadership decides", "what your terms denote", "how your terms relate, and how far an agent may roam", "what runs in a deterministic pipeline", "what the documented workflow actually is", "who owns the call", "how you know any of it is working") | The matching clause of the parent `layers[i].intro`. These intros are marked `TODO(operator)` in `copy.ts`, so expect them to change | lede |
| `failure` captions | `experiments[j].failurePattern.body`, cut down | detail |
| `procedure` captions | `experiments[j].procedure.body`, cut down | detail |
| `good` captions | `experiments[j].good.body`, cut down | detail |
| `Failure pattern`, `Passing the bar` | `failurePattern.label`, `good.label` | detail |
| `Experiment` | The prefix in `src/components/LayerCard.tsx` | detail |
| `pointsBack` ("a wrong tradeoff", "an invented relationship", "noise-chasing", "a rescue", "an incoherent chain") | Experiment 7 `intro`: "a wrong tradeoff points at experiment 1, an invented relationship at 3, noise-chasing at 4, a rescue at 5, an incoherent chain at 6" | systems |
| `Evals point back at the experiment that failed` (`loopNote`), `each failure points back` (`loopSource`) | Experiment 7 `tagline` and `intro` | overview, systems |
| `Seven experiments, in process order` (`overviewNote`) | `layersIntro.heading`, shortened | overview |
| Words inside the small schematics (`LABELS.s`) | Nouns from that experiment's own copy: "customer", "schema", "CRM", "docs" (experiment 2); "agent", "analyst" (3); "signal", "noise", "deterministic", "judgment", "deterministic pipeline", "queue" (4); "rescue" (5); "cause", "action", "outcome", "owner", "results" (6); "customer", "escalation" (7); and so on | detail |

The `<title>` and `<desc>` of each file are assembled from the same strings,
so they update with the labels.

Things drawn but not stated in the copy, so they stay illustrative: which
cells diverge in the ten-term diff (experiment 2), where the two rescue marks
sit (experiment 5), which steps are marked as deterministic (experiment 4).
None of them carries a number or a rate.

One reading of the copy to confirm: the return path points at experiments 1,
3, 4, 5 and 6, as experiment 7's intro lists them. Experiment 2 gets no
arrow, although experiment 7's "Passing the bar" does say divergences from
experiment 2 feed the graded set.

## The visual system

One element recurs in all 26 files: **the track**. Three square brackets in a
row (the brackets come from the owner's sketch), seven numbered nodes inside
them grouped 2 / 1 / 4, a forward line through the nodes, and a dashed return
from node 7 back up into nodes 1, 3, 4, 5 and 6. Node spacing and bracket
proportions are identical wherever the track appears at a given width.

- Overview: the track with each layer's name, description and tag line above
  its bracket.
- Layer ledes: the track as a locator (that layer's bracket heavier, its
  nodes solid), then that bracket pulled out large with one cell per
  experiment: number, name, the question it answers, its probe, its glyph.
- Experiment details: the track as a locator (that node filled), then three
  panels in the copy's own order: failure pattern, the probe, passing the
  bar. The probe panel is the foregrounded one, as it is on the page.
- Systems view: the track opened up, with every experiment's name, glyph,
  probe and the failure that points back at it, and the return path drawn
  heavy.

Each experiment has one small glyph, reused in its layer lede and in the
systems view; it is a reduction of that experiment's probe schematic.

### Colour

Treatment A (the whole set): cream line work directly on the page, on a
transparent ground.

| Role | Value | Notes |
|---|---|---|
| Text and line work | `#f7f3ec`, `#ece6da`, `#d9d1c1` | The site's paper scale. No greys: quieter rules are `#ece6da` at 30% opacity |
| Experiment nodes | `#f7f3ec` discs, `#14120f` numerals | Ivory objects on the dark ground |
| Layers | `#b05563`, `#cf8590`, `#e3b3ba` | The three brand-mark roses, deep to light in process order. Used on brackets only |
| Emphasis | `#c0445c` fill, `#e68a9b` text | The site accent. "You are here" node, probe marker, probe labels |
| Feedback and passing | `#a9b07a` | Sage, on the yellow side of green (hue 68 degrees, 31% saturation). The return path and "Passing the bar" |

Treatment B (overview only, for comparison): an ivory plate (`#ece6da`) set
into the dark page, with ink text (`#14120f`, `#272320`, `#383229`), layers
in rose, carmine and rosewood (`#b05563`, `#9a0d1b`, `#6a040f`), carmine
accent text (`#9a0d1b`) and moss green (`#535c2b`, hue 71 degrees).
`node docs/graphics/build-field-guide-graphics.mjs --full-cream=<dir>` writes
the whole set in treatment B to `<dir>` if you want to see more than the
overview.

Colour is never the only carrier:

- Layers differ by position, number and name as well as tone.
- The focus node has a ring as well as a fill; other nodes are outlined.
- The return path is dashed; the forward line is solid.
- Dotted means absent or invented.
- Failure, probe and passing carry a cross, a diamond and a check.

Contrast against `#0d0c0a` (WCAG AA needs 4.5 for text, 3 for graphics):
cream text 12.9 to 17.7, accent text 7.9, sage text 8.6, node numerals 16.9,
focus numeral on `#c0445c` 5.0; brackets 4.0, 6.9, 10.6; focus ring 3.9.
Hairline rules (2.3) are decorative separators only. Treatment B: ink text
10.2 to 15.0, carmine text 6.9, moss text 5.8 on the plate.

### Type and line

- Display: `var(--font-display, Fraunces), Georgia, 'Times New Roman', serif`,
  weight 600, tracking -0.02em (layer and experiment names).
- Body: `var(--font-body, Newsreader), Georgia, 'Times New Roman', serif`
  (captions; italic for descriptions, probe names and annotations).
- Mono: `var(--font-mono, 'JetBrains Mono'), ui-monospace, SFMono-Regular,
  Menlo, Consolas, monospace`, weight 400 (numerals and uppercase eyebrows
  only, as on the site).
- Wide sizes, in viewBox units: 28, 23, 19, 17, 16. Nothing below 16, which
  is 12px when the graphic is 725px wide. Narrow: 24, 20, 17, 16, 14.5, 14,
  12.5. Nothing below 12.5.
- Strokes: 2 for structure (3 for the active bracket), 1.5 for drawing, 1 for
  hairlines. Corners are square throughout.

## Where each graphic sits

| Graphic | Placement |
|---|---|
| Overview | `src/app/agent-readiness/page.tsx`, "The three layers" section: after `layersIntro.body`, before the list of layers |
| Layer ledes | `src/components/LayerCard.tsx`: after the layer `intro` paragraph, before the experiments. Each lede repeats the layer number, name and tag line, so it could also replace the tag line in the header |
| Experiment details | `ExperimentCard`: after the experiment `intro`, before the "Failure pattern" block |
| Systems view | `page.tsx`: after the last `LayerCard`, before the mid-page call to action. It needs the reader to have met all seven experiments |

## Wiring them in (later)

Two ways, in order of preference.

1. **Inline the markup.** A small server component reads the file from
   `public/field-guide/` at build time and renders it with
   `dangerouslySetInnerHTML`. Inlined, the SVGs pick up Fraunces, Newsreader
   and JetBrains Mono through the `--font-*` variables that
   `src/app/layout.tsx` already sets. Ids are prefixed per file
   (`fg-experiment-4-wide-title`), so the wide and narrow variants can both be
   in the DOM; the `.fg-*` classes are identical in every file, so the
   repeated `<style>` blocks do no harm.
2. **`<picture>` and `<img>`.** Simpler, cacheable, but an image cannot see
   the page's fonts, so text falls back to Georgia and the system mono. The
   fallback was checked and holds up (see the 725px shots in the preview),
   but it is not the site's type.

Either way:

- Give the element `width: 100%; height: auto`. The SVGs have a `viewBox` and
  no fixed size.
- Show the wide variant only where the column is at least about 725px wide
  (16 units is then 12px). With the page's padding that is a viewport of
  roughly 840px, so `min-[840px]:block` on the wide variant and
  `min-[840px]:hidden` on the narrow one.
- Cap the narrow variant, for example `max-w-[420px]`, so it does not blow up
  on a tablet.
- `display: none` on the hidden variant keeps it out of the accessibility
  tree, so only one `role="img"` is announced.
- Treatment B has its ground and padding inside the file. Treatment A is
  transparent.

## What was checked

Rendered with Playwright from the preview page and looked at: every graphic
inlined at 1024px with the site fonts, as an image at 725px with fallback
fonts, and the narrow variant at 340px both ways. A script also measured
every text element in every file, with the site fonts and with fallbacks, and
found no text overlapping other text and none outside its viewBox.

Known limits:

- On a phone, an experiment detail keeps the schematic for the probe only;
  failure pattern and passing the bar become text. Three stacked schematics
  ran to about 900px tall.
- The narrow overview and layer ledes show the track and a stacked list; the
  wide ones lay the same content out along the track.
- In the fallback font the systems-view column names are tight: Georgia Bold
  is wider than Fraunces. They fit, with little to spare.
- Line breaks are manual. A longer string needs a human to re-break it.

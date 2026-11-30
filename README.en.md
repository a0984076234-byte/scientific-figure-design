# Scientific Figure Design

[简体中文](README.md)

Turn a method excerpt, an equation, or experimental data into a figure that readers can follow and collaborators can still edit. **Scientific Figure Design** includes a **Codex skill** for drawing, reviewing, and revising paper figures, and a **standalone CLI** for checking and exporting structured diagrams.

## How the skill designs and reviews figures

A paper figure needs to tell readers **where to look first, how its elements are related, and what evidence supports the claim**. The skill settles those questions before arranging or exporting the figure, so a change in layout or format does not quietly change its meaning.

### 1. Decide what question the figure answers

Write one sentence about what readers should be able to explain after seeing the figure. Use it to decide what belongs on the main reading path and what can stay in the caption or manuscript.

| Figure type | Question the reader should be able to answer |
|---|---|
| Motivation | Where does the problem occur, what can we observe, and why does it matter? |
| Method | What goes in, what happens to it, and where does the result go? |
| Mechanism | What interacts, what changes as a result, and is that change observed or proposed? |
| Experiment | What is being compared, under which conditions, and where do the measurements come from? |

### 2. Trace each key relationship to a source

For every important arrow, record **where it starts, what it carries, and where it ends**, along with the relevant text, equation, or data. Follow the actual order of a transformation. Give each item being compared its own path to the comparison. Use a dashed arrow and a short label to distinguish an update from the main flow, and mark what receives the update and when. Label schematics, proposals, and measurements separately. An arrow showing sequence should not imply causation on its own. [Scientific relationships and evidence](references/relations.md)

### 3. Lay out the figure in the order it should be read

Make the entry point and the main path easy to find. Align parallel steps or panels, place labels next to what they describe, and make clear which shape or connection point each arrow reaches. Use color to help readers group information, with text, line styles, or position carrying important distinctions too. Preserve the proportions of source images; for a matched comparison, keep the field of view and display scale consistent. [Drawing and export](references/draw.md)

### 4. Review misleading content before visual polish

Read for the main claim, then trace the key relationships, then **open the exported PDF at its intended column width**. Check text, arrowheads, label placement, and overlaps. For experiment figures, trace the numbers back to their source, check which samples they summarize, and verify what the error bars mean.

Each finding should give a location, a consequence, the smallest useful fix, and how to verify it. A confirmed reversal of a relationship or a schematic presented as measured data must be corrected regardless of the layout score. If only the figure is available, review what is visible and mark agreement with the manuscript as unverified. [Review rubric](references/review.md)

### 5. Keep the figure editable and the revision reviewable

Deliver the editable source together with the final PDF. Before revising, agree on the baseline and what may change. Save a separate version, then check both the requested changes and the regions that should stay the same. A drawing brief should stand on its own: include the claim, source material, exact labels, connections, what to preserve, and what the final check should confirm. [Revision checks](references/review.md#按意见改图) · [Prompt guide](references/prompt.md)

## What the skill includes

[`SKILL.md`](SKILL.md) routes each request to the relevant workflow:

| Workflow | What you get |
|---|---|
| Draw a figure | Editable SVG, a PDF from the same source, and a check at the target width. |
| Review without editing | P0–P3 findings, scores across eight dimensions, what could be verified, and a ready-to-use revision brief. |
| Apply review feedback | A separate revision, with checks of both changed and preserved regions against the baseline. |
| Write a prompt for another drawing agent | A standalone brief that can be handed off without this conversation. |
| Generate an editable Visio drawing | A shared figure definition, with native `.vsdx` and PDF export in a supported Windows desktop session. [Visio guide](references/visio.md) |

For node-and-arrow diagrams, the CLI stores positions, labels, connections, and checks in one `figure.json`. The SVG, PDF, and native Windows Visio exports share that definition, so the connections do not have to be maintained separately. For complex plots or image-heavy panels, keep the editable source in your preferred plotting or illustration tool and use the skill to review the figure.

## Use the skill in Codex

Clone this repository to `$HOME/.agents/skills/scientific-figure-design`. For CLI exports, run `npm ci` and install Chromium in that directory as shown below. Then invoke `$scientific-figure-design` in a Codex session.

If you already have a skill with the same name, try this edition from a regular workspace and point the agent to its `SKILL.md`. For a review, supply the figure, relevant text or equations, and the intended column width. For a revision check, also provide the baseline figure and change requests. [Codex skill directories](https://developers.openai.com/codex/skills)

## Quickstart

Install Node.js 22 or later, then clone the repository. [Node.js downloads](https://nodejs.org/)

```sh
git clone https://github.com/a0984076234-byte/scientific-figure-design.git
cd scientific-figure-design
npm ci
npx playwright install --only-shell chromium
npm run figure -- doctor
```

Use the commands below with your own `figure.json`, or run the bundled test drawing from the [export guide](references/draw.md#生成与交付).

On Linux, install missing browser dependencies with `npx playwright install --with-deps --only-shell chromium`. To use an existing Chrome, set `FIGURE_CHROME` to its executable path. Add `--svg-only` to `render` to export without a browser. Use a new output directory or filename to keep an earlier export.

| Task | Command |
|---|---|
| Check the local environment | `npm run figure -- doctor` |
| Check references and declared relationships | `npm run figure -- check figure.json` |
| Export from a figure definition | `npm run figure -- render figure.json --out build/figure1` |
| Export a self-contained SVG to PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| Create a native Visio drawing and PDF on Windows | `npm.cmd run figure -- visio figure.json --out build/visio` |

## Native Visio on Windows

Install and activate [Visio desktop](https://support.microsoft.com/en-us/office/install-visio-or-access-visio-for-the-web-f98f21e3-aa02-4827-9167-ddab5b025710) with an eligible license. Open it once to finish setup. Use `npm.cmd` and `npx.cmd` in Windows PowerShell, then run the `visio` command above. In the exported `.vsdx`, edit a label and move a shape to check that its connectors stay attached. Open the accompanying PDF to inspect the page and connections. The Visio backend is a preview pending verification in a licensed desktop session. [Windows verification checklist](references/visio.md)

## Checks and tests

`check` validates the figure's structure and declared relationships, including connection endpoints, page bounds, comparison inputs, and update targets. A passing check means the definition satisfies those rules. Check the manuscript for accuracy and the final PDF for readability. [Schema](schema/figure.schema.json) · [Figure definition and export](references/draw.md)

Run `npm test` for core checks and, with Chromium installed, `npm run test:integration` for SVG/PDF export tests. CI runs the quickstart on Linux, macOS, and Windows. The Windows job checks PowerShell syntax but does not run Visio desktop. [CI workflow](.github/workflows/ci.yml)

## Paper figure gallery

The figures are blurred to limit disclosure of unpublished technical details and potentially sensitive information in the images.

![Overview with optical flow, segmentation, and point trajectories arranged in parallel](examples/gallery/overview-reference.png)

![Three adjacent curve plots with an example input on the left](examples/gallery/experiment-reference.png)

![Two-way error diagram with local contours and point annotations](examples/gallery/motivation.png)

![Two training branches with arrows tracing comparisons and updates](examples/gallery/training-workflow.png)

<p align="center">
  <img src="examples/gallery/figure-05.png" width="49%" alt="Paper figure preview 5">
  <img src="examples/gallery/figure-06.png" width="48%" alt="Paper figure preview 6">
</p>

<p align="center">
  <img src="examples/gallery/figure-07.png" width="44%" alt="Paper figure preview 7">
  <img src="examples/gallery/figure-08.png" width="53%" alt="Paper figure preview 8">
</p>

<p align="center">
  <img src="examples/gallery/figure-09.png" width="24%" alt="Paper figure preview 9">
  <img src="examples/gallery/figure-10.png" width="32%" alt="Paper figure preview 10">
  <img src="examples/gallery/figure-11.png" width="41%" alt="Paper figure preview 11">
</p>

## Credits and license

The first two gallery images reproduce Figures 2 and 3 from *Learning Segmentation from Point Trajectories* by Laurynas Karazija, Iro Laina, Christian Rupprecht, and Andrea Vedaldi, with the captions cropped and a blur applied to the full images. [Paper](https://arxiv.org/abs/2501.12392) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

The authors supplied the third and fourth figures for display. The code and documentation are available under the [MIT License](LICENSE).

# Scientific Figure Design

[简体中文](README.md)

Turn a method excerpt, an equation, or experimental data into a figure that readers can follow and collaborators can still edit. **Scientific Figure Design** includes a **Codex skill** for drawing, reviewing, and revising paper figures, and a **standalone CLI** for checking and exporting structured diagrams.

## Why it works this way

A loss might compare two masks, but an arrow drawn from one mask to the other suggests that one produces the other. Clean alignment and legible type won't catch that mistake. The figure has to describe the same computation as the paper.

The skill works in three passes:

1. **Decide what the reader needs to understand.** A motivation figure shows a failure and its consequence. A method diagram lets the reader trace one sample or one update. An experiment figure makes the comparison, units, and source data identifiable.
2. **Check each relationship against the source.** Separate data flow, comparisons, and parameter updates. A frozen branch can still supply a forward output without receiving an update in the depicted step. Distinguish schematics and proposals from measured results.
3. **Inspect the actual output.** Read the exported PDF at the intended column width to check text, arrowheads, and label placement. When revising, save a new version and compare the regions that were supposed to stay unchanged.

For node-and-arrow diagrams, the CLI uses one [`figure.json`](examples/mask-loss/figure.json) for nodes, labels, arrows, ports, and checks. SVG, PDF, and native Visio drawings on Windows are exported from that definition, so the same connections do not have to be redrawn in several formats. For complex plots or image-heavy panels, keep the source in your plotting or illustration tool and use the skill to review the result. The CLI can also export an existing self-contained SVG to PDF.

## What the skill includes

[`SKILL.md`](SKILL.md) routes each request to the relevant workflow:

| Example request | What you get |
|---|---|
| “Draw a single-column method figure and give me SVG and PDF.” | Editable SVG, a PDF from the same source, and a check at the target width. [Drawing and export](references/draw.md) |
| “Review this figure against the equation. Check the loss inputs and the frozen branch.” | A read-only review by default, with P0–P3 findings, locations, consequences, minimal fixes, acceptance checks, and an eight-dimension score with coverage. [Review rubric](references/review.md) |
| “Change only this arrow in V3 and keep everything else.” | A separate revision checked against the baseline, including regions that should not change. [Revision checks](references/review.md#按意见改图) |
| “Just write a prompt I can hand to a drawing agent.” | A standalone brief with the scientific claim, source assets, exact labels, arrows, elements to preserve, and acceptance criteria. [Prompt guide](references/prompt.md) |
| “Give me a method diagram I can keep editing in Visio.” | The shared figure definition, with native `.vsdx` and PDF export in a supported Windows desktop session. The Visio backend is a preview. [Visio guide](references/visio.md) |

With only a PDF, the skill can flag visible problems and mark manuscript consistency as unverified. A confirmed error that changes the scientific meaning can block approval regardless of the layout score. [Scientific relationships and evidence](references/relations.md)

## Worked example: two masks, one loss

![Synthetic example: two masks enter Loss separately, and only the trainable model receives an update](examples/mask-loss/preview.png)

1. **Read the method.** `Warped mask` and `Target mask` enter `Loss` independently. Only `Trainable model` receives the update; the frozen teacher still supplies `Target mask`. [Method excerpt](examples/mask-loss/method.md)
2. **Declare what must hold.** In `figure.json`, `lossInputs` lists the two operands and `updateTargets` lists the only update recipient. Reroute `Warped mask → Loss` to `Target mask`, and `check` will report `Warped mask` missing from `Loss` and exit with a non-zero status. [Figure definition](examples/mask-loss/figure.json)
3. **Review the export.** A passing check means the diagram definition satisfies the declared rules. Compare those rules with the paper, then open the exported PDF to make sure the intended relationships are readable.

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
npm run figure -- check examples/mask-loss/figure.json
npm run figure -- render examples/mask-loss/figure.json --out build
```

Open `build/mask-loss.svg` and `build/mask-loss.pdf`. The one-page example measures 246 × 120 pt and contains five nodes, five arrows, and six labels.

On Linux, install missing browser dependencies with `npx playwright install --with-deps --only-shell chromium`. To use an existing Chrome, set `FIGURE_CHROME` to its executable path. Add `--svg-only` to `render` to export without a browser. Use a new output directory or filename to keep an earlier export.

| Task | Command |
|---|---|
| Check the local environment | `npm run figure -- doctor` |
| Check references and declared relationships | `npm run figure -- check figure.json` |
| Export from a figure definition | `npm run figure -- render figure.json --out build/figure1` |
| Export a self-contained SVG to PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| Create a native Visio drawing and PDF on Windows | `npm.cmd run figure -- visio examples/mask-loss/figure.json --out build/visio` |

## Native Visio on Windows

Install and activate [Visio desktop](https://support.microsoft.com/en-us/office/install-visio-or-access-visio-for-the-web-f98f21e3-aa02-4827-9167-ddab5b025710) with an eligible license. Open it once to finish setup. Run the quickstart from Windows PowerShell with `npm.cmd` and `npx.cmd`, then run the `visio` command. Open `build/visio/mask-loss.vsdx`, edit a label, and move `Loss` to inspect its glued connectors. Open `build/visio/mask-loss-visio.pdf` to check the exported page and visual relationships. The Visio backend is a preview pending verification in a licensed desktop session. [Windows verification checklist](references/visio.md)

## Checks and tests

`check` validates node references, ports, page bounds, updates to frozen nodes, and any explicitly declared loss inputs and update targets. It doesn't read the paper or judge the visual layout. [Schema](schema/figure.schema.json) · [Figure definition and export](references/draw.md)

Run `npm test` for core checks and, with Chromium installed, `npm run test:integration` for SVG/PDF export tests. CI runs the quickstart on Linux, macOS, and Windows. The Windows job checks PowerShell syntax but does not run Visio desktop. [CI workflow](.github/workflows/ci.yml)

## Paper figure gallery

The figures are blurred to limit disclosure of unpublished technical details and potentially sensitive information in the images.

![Overview with optical flow, segmentation, and point trajectories arranged in parallel](examples/gallery/overview-reference.png)

![Three adjacent curve plots with an example input on the left](examples/gallery/experiment-reference.png)

![Two-way error diagram with local contours and point annotations](examples/gallery/motivation.png)

![Two training branches with arrows tracing comparisons and updates](examples/gallery/training-workflow.png)

## Credits and license

The first two gallery images reproduce Figures 2 and 3 from *Learning Segmentation from Point Trajectories* by Laurynas Karazija, Iro Laina, Christian Rupprecht, and Andrea Vedaldi, with the captions cropped and a blur applied to the full images. [Paper](https://arxiv.org/abs/2501.12392) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

The authors supplied the final two figures for display. The code and documentation are available under the [MIT License](LICENSE).

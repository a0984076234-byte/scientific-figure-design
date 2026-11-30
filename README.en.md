# Scientific Figure Design

[中文快速入门](README.md)

Sketch, review, and revise research figures with an agent or a local CLI. A shared `figure.json` can produce editable SVG, a single-page PDF, and native Visio shapes.

![A dual-input mask loss with a dashed arrow that updates only the trainable model](examples/mask-loss/preview.png)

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

Open `build/mask-loss.svg` or `build/mask-loss.pdf`. The 246 × 120 pt teaching figure has five nodes, five arrows, and six labels. Both masks feed the loss, and only the trainable model receives an update. [Method excerpt](examples/mask-loss/method.md) · [Figure definition](examples/mask-loss/figure.json)

On Linux, install missing browser dependencies with `npx playwright install --with-deps --only-shell chromium`. To use an existing Chrome, set `FIGURE_CHROME` to its executable path. Use `render --svg-only` to export without a browser. Each output path must be new.

| Task | Command |
|---|---|
| Check the local environment | `npm run figure -- doctor` |
| Check references and declared relationships | `npm run figure -- check figure.json` |
| Export from a figure definition | `npm run figure -- render figure.json --out build/figure1` |
| Export a self-contained SVG to PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| Create a native Visio drawing and PDF on Windows | `npm.cmd run figure -- visio examples/mask-loss/figure.json --out build/visio` |

## Paper figure gallery

**Method overview.** Three parallel paths lead from a video input to the outputs used in the losses.

![Overview with optical flow, segmentation, and point trajectories arranged in parallel](examples/gallery/overview-reference.png)

**Experimental analysis.** Three panels share a horizontal axis so readers can compare how the loss varies across settings.

![Three adjacent curve plots with an example input on the left](examples/gallery/experiment-reference.png)

The two reference figures are Figures 2 and 3 from *Learning Segmentation from Point Trajectories* by Laurynas Karazija, Iro Laina, Christian Rupprecht, and Andrea Vedaldi. [Paper](https://arxiv.org/abs/2501.12392) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

**Motivation.** Each of the two panels traces how an error in one task affects the other.

![Two-way error diagram with local contours and point annotations](examples/gallery/motivation.png)

**Training workflow.** Each path identifies the frozen branch, the objects being compared, and the direction of the update.

![Two training branches with arrows tracing comparisons and updates](examples/gallery/training-workflow.png)

All four previews use a light blur across the full original image. The authors supplied the last two figures for display. Gallery images retain their respective rights. The repository's MIT license covers the tool and its usage documentation.

## Use the skill

Clone the repository to `$HOME/.agents/skills/scientific-figure-design` and run the dependency setup above in that directory. Cite `$scientific-figure-design` in a new Codex session. To try the public edition alongside an installed skill of the same name, clone it into a regular workspace and point the agent to its `SKILL.md`. [Skill entry](SKILL.md) · [Codex skill directories](https://developers.openai.com/codex/skills)

- “Draw a single-column method figure from this excerpt and deliver editable SVG and PDF.”
- “Generate a native Visio figure so I can move the shapes and edit their labels.”
- “Review this figure against the method equations. Check the inputs to the loss and the frozen branch.”
- “Write a standalone prompt for a drawing agent that lists the exact labels and frozen elements.”
- “Revise only this arrow from V3. Keep a new version and check the rest of the figure against the baseline.”

## Native Visio on Windows

Install and activate [Visio desktop](https://support.microsoft.com/en-us/office/install-visio-or-access-visio-for-the-web-f98f21e3-aa02-4827-9167-ddab5b025710) with an eligible license. Open it once to finish setup. Run the quickstart from Windows PowerShell with `npm.cmd` and `npx.cmd`, then run the `visio` command. Open `build/visio/mask-loss.vsdx`, edit a label, and move `Loss` to inspect its glued connectors. Open `build/visio/mask-loss-visio.pdf` to check the exported page and visual relationships. The Visio backend is a preview pending verification in a licensed desktop session. [Windows verification checklist](references/visio.md)

## Verify a figure

The CLI checks references and declared inputs and update targets. Review the rendered figure against the manuscript and the target column width for publication. Use the [schema](schema/figure.schema.json) to define the page, nodes, ports, labels, and constraints. Run `npm test` and, with Chromium installed, `npm run test:integration`.

[MIT License](LICENSE)

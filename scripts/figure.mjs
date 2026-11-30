import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, open, readFile, rm, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { PDFDocument } from "pdf-lib";
import { layout, loadFigure } from "./model.mjs";
import { launchBrowser, svgToPdf } from "./pdf.mjs";
import { makeSvg } from "./svg.mjs";

const usage = `Usage: npm run figure -- <command>
  doctor
  check <figure.json>
  render <figure.json> [--out DIR] [--svg-only]
  svg-pdf <input.svg> --out <new.pdf>
  visio <figure.json> [--out DIR]
The default output directory for render and visio is build. Files are never overwritten.`;

const visioRequirement = "Visio export requires Windows PowerShell and an installed, activated Visio desktop app in your Windows session.";
const visioScript = fileURLToPath(new URL("./visio.ps1", import.meta.url));

function powershell(args, timeout) {
  return spawnSync("powershell.exe", ["-NoLogo", "-NoProfile", "-NonInteractive", "-STA", ...args], {
    encoding: "utf8",
    timeout,
    windowsHide: true
  });
}

function visioRegistration() {
  if (process.platform !== "win32") return "unavailable on this platform. " + visioRequirement;
  const probe = powershell(["-Command", "if ([type]::GetTypeFromProgID('Visio.InvisibleApp')) { exit 0 }; exit 1"], 10_000);
  if (probe.error) return `unavailable (${probe.error.code ?? probe.error.message}). ${visioRequirement}`;
  if (probe.status !== 0) return `desktop automation not registered. ${visioRequirement}`;
  return "desktop automation registered. Run visio to verify activation and export.";
}

async function doctor() {
  console.log(`Node: ${process.version} on ${process.platform}/${process.arch}`);
  console.log("SVG: ready (no browser needed with --svg-only).");
  try {
    const browser = await launchBrowser();
    console.log(`PDF: Chromium ${browser.version()} started.`);
    await browser.close();
  } catch (error) {
    console.log(`PDF: unavailable. ${error.message.split("\n")[0]}`);
  }
  console.log(`Visio: ${visioRegistration()}`);
}

async function publishFiles(entries) {
  const opened = [];
  try {
    for (const [path] of entries) {
      await mkdir(dirname(path), { recursive: true });
      try {
        opened.push([path, await open(path, "wx")]);
      } catch (error) {
        if (error.code === "EEXIST") throw new Error(`Output already exists: ${path}. Choose a new --out path.`);
        throw error;
      }
    }
    for (const [index, [, contents]] of entries.entries()) {
      await opened[index][1].writeFile(contents);
    }
    for (const [, file] of opened) await file.close();
  } catch (error) {
    await Promise.allSettled(opened.map(async ([path, file]) => {
      try {
        await file.close();
      } finally {
        await unlink(path);
      }
    }));
    throw error;
  }
  for (const [path] of entries) console.log(path);
}

async function render(figure, destination, svgOnly) {
  const svg = makeSvg(layout(figure));
  const files = [[join(destination, `${figure.id}.svg`), svg]];
  if (!svgOnly) files.push([join(destination, `${figure.id}.pdf`), await svgToPdf(svg)]);
  await publishFiles(files);
}

async function exportVisio(figure, destination) {
  if (process.platform !== "win32") throw new Error(visioRequirement);
  const temporary = await mkdtemp(join(tmpdir(), "scientific-figure-"));
  try {
    const input = join(temporary, "layout.json");
    const vsdx = join(temporary, "drawing.vsdx");
    const pdf = join(temporary, "drawing.pdf");
    await writeFile(input, JSON.stringify(layout(figure)), "utf8");
    const result = powershell([
      "-ExecutionPolicy", "RemoteSigned", "-File", visioScript,
      "-LayoutPath", input, "-VsdxPath", vsdx, "-PdfPath", pdf
    ], 120_000);
    if (result.error || result.status !== 0) {
      const detail = result.error?.message ?? (result.stderr || result.stdout || `PowerShell exited with status ${result.status}.`);
      throw new Error(`Visio export failed. ${visioRequirement}\n${detail.trim()}`);
    }
    const pdfBytes = await readFile(pdf);
    const exported = await PDFDocument.load(pdfBytes, { updateMetadata: false });
    if (exported.getPageCount() !== 1) {
      throw new Error(`Expected one page from Visio, got ${exported.getPageCount()}. Check drawing and print page setup.`);
    }
    const actual = exported.getPage(0).getSize();
    await publishFiles([
      [join(destination, `${figure.id}.vsdx`), await readFile(vsdx)],
      [join(destination, `${figure.id}-visio.pdf`), pdfBytes]
    ]);
    if (result.stdout.trim()) console.log(result.stdout.trim());
    console.log(`Visio PDF page: ${actual.width} x ${actual.height} pt.`);
    if (Math.abs(figure.page.width - actual.width) > 0.75 || Math.abs(figure.page.height - actual.height) > 0.75) {
      console.warn(`Visio PDF size differs from the drawing (${figure.page.width} x ${figure.page.height} pt). Check page setup before submission.`);
    }
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

async function main([command, ...args]) {
  if (!command || ["-h", "--help", "help"].includes(command)) {
    console.log(usage);
    return;
  }
  if (command === "doctor" && args.length === 0) return doctor();
  const options = {
    ...(command === "check" ? {} : { out: { type: "string" } }),
    ...(command === "render" ? { "svg-only": { type: "boolean" } } : {})
  };
  if (!["check", "render", "svg-pdf", "visio"].includes(command)) throw new Error(usage);
  const { positionals, values } = parseArgs({ args, options, allowPositionals: true });
  if (positionals.length !== 1) throw new Error(usage);
  const input = resolve(positionals[0]);
  if (command === "svg-pdf") {
    if (!values.out || extname(values.out).toLowerCase() !== ".pdf") {
      throw new Error("svg-pdf requires --out <new.pdf>.");
    }
    const source = await readFile(input, "utf8");
    await publishFiles([[resolve(values.out), await svgToPdf(source)]]);
    return;
  }
  const figure = await loadFigure(input);
  if (command === "check") {
    const assertions = (figure.assertions?.lossInputs?.length ?? 0) + (figure.assertions?.updateTargets?.length ?? 0);
    console.log(`PASS ${figure.id}: ${figure.nodes.length} nodes, ${figure.edges.length} edges, ${assertions} declared assertions.`);
    console.log("Compare the definitions with the manuscript and review the exported figure at its target size.");
    return;
  }
  const destination = resolve(values.out ?? "build");
  if (command === "render") return render(figure, destination, values["svg-only"]);
  return exportVisio(figure, destination);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

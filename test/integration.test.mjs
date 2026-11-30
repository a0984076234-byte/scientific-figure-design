import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PDFDict, PDFDocument, PDFName } from "pdf-lib";

const sample = fileURLToPath(new URL("../examples/mask-loss/figure.json", import.meta.url));
const cli = fileURLToPath(new URL("../scripts/figure.mjs", import.meta.url));

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", timeout: 45_000 });
}

test("exports SVG and one vector PDF without overwriting an existing pair", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "figure export-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const svgPath = join(dir, "mask-loss.svg");
  const pdfPath = join(dir, "mask-loss.pdf");
  const command = ["render", sample, "--out", dir];
  const exported = run(...command);
  assert.equal(exported.status, 0, exported.stderr);
  const svg = await readFile(svgPath, "utf8");
  const pdf = await readFile(pdfPath);
  const decoded = await PDFDocument.load(pdf);
  assert.equal(decoded.getPageCount(), 1);
  const page = decoded.getPage(0);
  assert.deepEqual(page.getSize(), { width: 246, height: 120 });
  const resources = page.node.Resources();
  assert.ok(resources.lookup(PDFName.of("Font"), PDFDict).keys().length > 0);
  const externalObjects = resources.lookupMaybe(PDFName.of("XObject"), PDFDict);
  assert.equal(externalObjects?.keys().length ?? 0, 0);

  await rm(svgPath);
  const second = run(...command);
  assert.equal(second.status, 1);
  assert.match(second.stderr, /Output already exists/);
  assert.deepEqual(await readdir(dir), ["mask-loss.pdf"]);
  assert.deepEqual(await readFile(pdfPath), pdf);

  await writeFile(svgPath, svg);
  const fromSvg = join(dir, "from-svg.pdf");
  const converted = run("svg-pdf", svgPath, "--out", fromSvg);
  assert.equal(converted.status, 0, converted.stderr);
  assert.deepEqual((await PDFDocument.load(await readFile(fromSvg))).getPage(0).getSize(), page.getSize());
});

test("supports physical SVG dimensions and rejects linked image files", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "figure existing svg-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const svg = join(dir, "physical.svg");
  const pdf = join(dir, "physical.pdf");
  await writeFile(svg, '<svg xmlns="http://www.w3.org/2000/svg" width="87mm" height="27mm" viewBox="0 0 87 27"><rect width="87" height="27" fill="#eee"/></svg>');
  const success = run("svg-pdf", svg, "--out", pdf);
  assert.equal(success.status, 0, success.stderr);
  const physical = await PDFDocument.load(await readFile(pdf));
  assert.equal(physical.getPageCount(), 1);
  const { width, height } = physical.getPage(0).getSize();
  assert.ok(Math.abs(width - 87 * 72 / 25.4) <= 0.75);
  assert.ok(Math.abs(height - 27 * 72 / 25.4) <= 0.75);

  await writeFile(svg, '<svg xmlns="http://www.w3.org/2000/svg" width="87mm" height="27mm"><image href="sample.png" width="10" height="10"/></svg>');
  const missing = run("svg-pdf", svg, "--out", join(dir, "missing.pdf"));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Embed all SVG resources/);
  assert.deepEqual((await readdir(dir)).sort(), ["physical.pdf", "physical.svg"]);
});

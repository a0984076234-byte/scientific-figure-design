import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { layout, problems } from "../scripts/model.mjs";
import { makeSvg } from "../scripts/svg.mjs";

const samplePath = fileURLToPath(new URL("../examples/mask-loss/figure.json", import.meta.url));
const cliPath = fileURLToPath(new URL("../scripts/figure.mjs", import.meta.url));
const source = JSON.parse(await readFile(samplePath, "utf8"));
const cli = (...args) => spawnSync(process.execPath, [cliPath, ...args], {
  encoding: "utf8",
  timeout: 12_000
});

test("derives the typed edges and their port coordinates from one source", () => {
  assert.deepEqual(problems(source), []);
  const drawing = layout(source);
  assert.equal(drawing.nodes.length, 5);
  assert.equal(drawing.edges.length, 5);
  assert.deepEqual(
    drawing.edges.filter((edge) => edge.kind === "compare").map((edge) => [edge.from.node, edge.to.node]),
    [["warped", "loss"], ["target", "loss"]]
  );
  assert.deepEqual(drawing.edges.find((edge) => edge.id === "warped-input").points, [
    { x: 164, y: 42 }, { x: 208, y: 42 }, { x: 208, y: 55 }
  ]);
  const [update] = drawing.edges.filter((edge) => edge.kind === "update");
  assert.equal(update.from.node, "loss");
  assert.equal(update.to.node, "trainable");
  assert.deepEqual(update.points.at(-1), { x: 47, y: 28 });
});

test("CLI reports the missing operand when Warped mask is redirected to Target mask", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "figure-check-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const wrong = structuredClone(source);
  const edge = wrong.edges.find(({ id }) => id === "warped-input");
  edge.from.port = "bottom";
  edge.to = { node: "target", port: "top" };
  delete edge.via;
  const file = join(dir, "wrong.json");
  await writeFile(file, JSON.stringify(wrong));
  const goodRun = cli("check", samplePath);
  assert.equal(goodRun.status, 0, goodRun.stderr);
  assert.match(goodRun.stdout, /5 nodes, 5 edges, 2 declared assertions/);
  const wrongRun = cli("check", file);
  assert.equal(wrongRun.status, 1, wrongRun.stderr);
  assert.match(wrongRun.stderr, /lossInputs loss \(Loss\).*actual \[compare:target.*missing \[warped \(Warped mask\)\]/u);
  const attempt = cli("render", file, "--svg-only", "--out", join(dir, "out"));
  assert.equal(attempt.status, 1, attempt.stderr);
  assert.deepEqual(await readdir(dir), ["wrong.json"]);
});

test("checks frozen nodes and the exact update target list", () => {
  const invalid = structuredClone(source);
  invalid.edges.at(-1).to.node = "teacher";
  assert.match(problems(invalid).join("\n"), /update to frozen node "teacher".*updateTargets/su);
  const extra = structuredClone(source);
  const duplicate = structuredClone(extra.edges.at(-1));
  duplicate.id = "second-update";
  extra.edges.push(duplicate);
  assert.match(problems(extra).join("\n"), /updateTargets.*actual \[trainable .*trainable /u);
});

test("rejects invalid references, repeated IDs, and unsupported inputs", () => {
  const invalid = structuredClone(source);
  invalid.edges[0].to.node = "missing";
  invalid.edges[1].id = invalid.edges[0].id;
  invalid.nodes[0].width = 300;
  assert.match(problems(invalid).join("\n"), /Duplicate edge ID.*outside the page.*missing node/su);
  invalid.edges[0].from.port = "north";
  assert.match(problems(invalid).join("\n"), /\/edges\/0\/from\/port/u);
});

test("outputs distinct editable SVG objects and quotes markup in labels", () => {
  const figure = structuredClone(source);
  figure.nodes[0].label = "p < q & r";
  const svg = makeSvg(layout(figure));
  assert.match(svg, /width="246pt" height="120pt" viewBox="0 0 246 120"/);
  assert.match(svg, /p &lt; q &amp; r/);
  assert.equal((svg.match(/<g id="node-/g) ?? []).length, 5);
  assert.equal((svg.match(/<path id="edge-/g) ?? []).length, 5);
  assert.equal((svg.match(/<text\b/g) ?? []).length, 6);
  assert.match(svg, /id="edge-warped-input" d="M164 42 L208 42 L208 55"/);
  assert.match(svg, /id="edge-parameter-update"[^>]*stroke-dasharray="3 2"/);
});

test("SVG-only works without Chromium and preserves an existing file", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "figure-svg-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const args = [cliPath, "render", samplePath, "--svg-only", "--out", dir];
  const env = { ...process.env, FIGURE_CHROME: join(dir, "unavailable browser") };
  const first = spawnSync(process.execPath, args, { env, encoding: "utf8", timeout: 10_000 });
  assert.equal(first.status, 0, first.stderr);
  const svg = await readFile(join(dir, "mask-loss.svg"), "utf8");
  const second = spawnSync(process.execPath, args, { env, encoding: "utf8", timeout: 10_000 });
  assert.equal(second.status, 1, second.stderr);
  assert.match(second.stderr, /Output already exists/);
  assert.equal(await readFile(join(dir, "mask-loss.svg"), "utf8"), svg);
  assert.deepEqual(await readdir(dir), ["mask-loss.svg"]);
});

import { readFile } from "node:fs/promises";
import Ajv from "ajv";

const schema = JSON.parse(await readFile(new URL("../schema/figure.schema.json", import.meta.url), "utf8"));
const validate = new Ajv({ allErrors: true }).compile(schema);

const nodeStyles = {
  trainable: { fill: "#e6f3ef", stroke: "#3e8a78", bold: true },
  frozen: { fill: "#ecf0f3", stroke: "#687d88", bold: true },
  data: { fill: "#ffffff", stroke: "#78888c", bold: false },
  loss: { fill: "#faeccc", stroke: "#ab8237", bold: true },
  process: { fill: "#f5f7f7", stroke: "#667780", bold: false }
};

const ports = {
  top: [0.5, 0],
  right: [1, 0.5],
  bottom: [0.5, 1],
  left: [0, 0.5]
};

function pointAt(node, port) {
  const [fx, fy] = ports[port];
  return { x: node.x + node.width * fx, y: node.y + node.height * fy };
}

function samePoint(a, b) {
  return a.x === b.x && a.y === b.y;
}

function indexById(items, kind, errors) {
  const index = new Map();
  for (const item of items) {
    if (index.has(item.id)) errors.push(`Duplicate ${kind} ID "${item.id}".`);
    index.set(item.id, item);
  }
  return index;
}

function matchingIds(expected, actual) {
  return expected.length === actual.length && new Set(actual).size === actual.length &&
    expected.every((id) => actual.includes(id));
}

function checkAssertions(figure, nodes, errors) {
  const name = (id) => nodes.has(id) ? `${id} (${nodes.get(id).label})` : id;
  const list = (ids) => `[${ids.map(name).join(", ")}]`;
  for (const { loss, sources } of figure.assertions?.lossInputs ?? []) {
    if (nodes.get(loss)?.kind !== "loss" || sources.some((id) => !nodes.has(id))) {
      errors.push(`lossInputs ${name(loss)}: declare an existing loss and existing sources ${list(sources)}.`);
      continue;
    }
    const incoming = figure.edges.filter((edge) => edge.to.node === loss && edge.kind !== "update");
    const actual = incoming.map((edge) => edge.from.node);
    if (!matchingIds(sources, actual) || incoming.some((edge) => edge.kind !== "compare")) {
      const observed = incoming.map((edge) => `${edge.kind}:${name(edge.from.node)} via ${edge.id}`);
      const missing = sources.filter((id) => !incoming.some((edge) => edge.kind === "compare" && edge.from.node === id));
      errors.push(`lossInputs ${name(loss)}: expected compare from ${list(sources)}; actual [${observed.join(", ")}]; missing ${list(missing)}.`);
    }
  }
  for (const { from, targets } of figure.assertions?.updateTargets ?? []) {
    if (!nodes.has(from) || targets.some((id) => !nodes.has(id))) {
      errors.push(`updateTargets ${name(from)}: declare existing source and existing targets ${list(targets)}.`);
      continue;
    }
    const actual = figure.edges.filter((edge) => edge.kind === "update" && edge.from.node === from)
      .map((edge) => edge.to.node);
    if (!matchingIds(targets, actual)) {
      errors.push(`updateTargets ${name(from)}: expected ${list(targets)}; actual ${list(actual)}.`);
    }
  }
}

export function problems(figure) {
  if (!validate(figure)) {
    return validate.errors.map((error) => {
      const field = error.params.additionalProperty ?? error.params.missingProperty;
      return `${error.instancePath || "/"} ${error.message}${field ? ` (${field})` : ""}.`;
    });
  }
  const errors = [];
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(figure.id)) {
    errors.push(`Figure ID "${figure.id}" is a reserved Windows filename.`);
  }
  const { width, height } = figure.page;
  const inside = ({ x, y }) => x <= width && y <= height;
  const nodes = indexById(figure.nodes, "node", errors);
  indexById(figure.edges, "edge", errors);
  for (const node of figure.nodes) {
    if (!inside({ x: node.x + node.width, y: node.y + node.height })) {
      errors.push(`Node "${node.id}" extends outside the page.`);
    }
  }
  for (const edge of figure.edges) {
    const from = nodes.get(edge.from.node);
    const to = nodes.get(edge.to.node);
    if (!from || !to) {
      errors.push(`Edge "${edge.id}" references missing node "${!from ? edge.from.node : edge.to.node}".`);
      continue;
    }
    if (edge.kind === "update" && to.kind === "frozen") {
      errors.push(`Edge "${edge.id}" sends an update to frozen node "${to.id}" (${to.label}).`);
    }
    const points = [pointAt(from, edge.from.port), ...(edge.via ?? []), pointAt(to, edge.to.port)];
    if (points.some((point) => !inside(point))) {
      errors.push(`Edge "${edge.id}" has a waypoint outside the page.`);
    }
    if (edge.label && (edge.label.x <= 0 || edge.label.x >= width || edge.label.y <= 0 || edge.label.y >= height)) {
      errors.push(`Edge "${edge.id}" needs a label anchor inside the page, away from the border.`);
    }
    if (samePoint(points[0], points.at(-1)) || points.some((point, i) => i > 0 && samePoint(point, points[i - 1]))) {
      errors.push(`Edge "${edge.id}" needs distinct endpoints and consecutive waypoints.`);
    }
  }
  checkAssertions(figure, nodes, errors);
  return errors;
}

export async function loadFigure(file) {
  const figure = JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
  const errors = problems(figure);
  if (errors.length) throw new Error(errors.join("\n"));
  return figure;
}

export function layout(figure) {
  const nodes = figure.nodes.map((node) => ({
    ...node,
    ...nodeStyles[node.kind],
    ink: "#172c33",
    fontSize: node.fontSize ?? 8.8
  }));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const edges = figure.edges.map((edge) => ({
    ...edge,
    stroke: edge.kind === "update" ? "#09685b" : "#32444b",
    points: [
      pointAt(byId.get(edge.from.node), edge.from.port),
      ...(edge.via ?? []),
      pointAt(byId.get(edge.to.node), edge.to.port)
    ]
  }));
  return { ...figure, nodes, edges };
}

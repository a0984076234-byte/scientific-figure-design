import { toUSVString } from "node:util";

function xml(text) {
  return toUSVString(text)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uFFFE\uFFFF]/gu, "\uFFFD")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function makeSvg(figure) {
  const { width, height } = figure.page;
  const shapes = figure.nodes.map((node) => {
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    return [
      `  <g id="node-${node.id}">`,
      `    <rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" rx="3" fill="${node.fill}" stroke="${node.stroke}" stroke-width=".85"/>`,
      `    <text x="${cx}" y="${cy}" dominant-baseline="central" fill="${node.ink}" font-size="${node.fontSize}"${node.bold ? ' font-weight="bold"' : ""}>${xml(node.label)}</text>`,
      "  </g>"
    ].join("\n");
  });
  const paths = figure.edges.map((edge) => {
    const update = edge.kind === "update";
    const d = edge.points.map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
    return `  <path id="edge-${edge.id}" d="${d}" fill="none" stroke="${edge.stroke}" stroke-width="1.05" stroke-linejoin="round" marker-end="url(#tip-${update ? "update" : "forward"})"${update ? ' stroke-dasharray="3 2"' : ""}/>`;
  });
  const labels = figure.edges.filter((edge) => edge.label).map((edge) => {
    const { text, x, y, fontSize = 7.8 } = edge.label;
    return `  <text id="label-${edge.id}" x="${x}" y="${y}" dominant-baseline="central" font-size="${fontSize}" fill="${edge.stroke}">${xml(text)}</text>`;
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}pt" height="${height}pt" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="figure-title figure-description" font-family="Arial, Liberation Sans, sans-serif" text-anchor="middle">`,
    `  <title id="figure-title">${xml(figure.title)}</title>`,
    `  <desc id="figure-description">${xml(figure.description ?? figure.title)}</desc>`,
    "  <defs>",
    '    <marker id="tip-forward" viewBox="0 0 6 6" refX="6" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#32444b"/></marker>',
    '    <marker id="tip-update" viewBox="0 0 6 6" refX="6" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#09685b"/></marker>',
    "  </defs>",
    `  <rect width="${width}" height="${height}" fill="#ffffff"/>`,
    ...shapes,
    ...paths,
    ...labels,
    "</svg>",
    ""
  ].join("\n");
}

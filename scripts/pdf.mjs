import { PDFDocument } from "pdf-lib";
import { chromium } from "playwright";

const browserSetup = "Run npx playwright install --only-shell chromium, or set FIGURE_CHROME to a local Chrome executable.";

export async function launchBrowser() {
  try {
    return await chromium.launch({ executablePath: process.env.FIGURE_CHROME || undefined, timeout: 20_000 });
  } catch (error) {
    throw new Error(`${browserSetup}\n${error.message}`, { cause: error });
  }
}

export async function svgToPdf(source) {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, offline: true });
    await page.setContent(`<!doctype html><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
      <style>html,body{margin:0;padding:0}</style>`);
    const size = await page.evaluate(async (xml) => {
      const parsed = new DOMParser().parseFromString(xml, "image/svg+xml");
      const svg = parsed.documentElement;
      if (svg.localName !== "svg" || svg.namespaceURI !== "http://www.w3.org/2000/svg" || parsed.querySelector("parsererror")) {
        throw new Error("Expected a well-formed SVG document.");
      }
      for (const element of svg.querySelectorAll("image,use,feImage")) {
        const href = element.getAttribute("href") ?? element.getAttributeNS("http://www.w3.org/1999/xlink", "href");
        if (href && !href.startsWith("#") && !href.startsWith("data:")) {
          throw new Error("Embed all SVG resources before printing. Found an external image or reference.");
        }
      }
      const absoluteLength = /^\s*(?:\d+(?:\.\d*)?|\.\d+)(?:pt|pc|mm|cm|in|px)?\s*$/;
      if (!["width", "height"].every((axis) => absoluteLength.test(svg.getAttribute(axis) ?? ""))) {
        throw new Error("Set the root SVG width and height to positive absolute lengths.");
      }
      const imported = document.importNode(svg, true);
      document.body.append(imported);
      const width = imported.width.baseVal.value;
      const height = imported.height.baseVal.value;
      if (![width, height].every((px) => Number.isFinite(px) && px > 0)) {
        throw new Error("Set positive SVG page dimensions.");
      }
      imported.style.setProperty("display", "block", "important");
      imported.style.setProperty("width", `${width}px`, "important");
      imported.style.setProperty("height", `${height}px`, "important");
      const paper = document.createElement("style");
      paper.textContent = `@page{size:${width}px ${height}px;margin:0}`;
      document.head.append(paper);
      await document.fonts.ready;
      return { width: width * 0.75, height: height * 0.75 };
    }, source);
    const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true, timeout: 20_000 });
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
    if (pdf.getPageCount() !== 1) {
      throw new Error(`Expected one PDF page. Chromium produced ${pdf.getPageCount()}.`);
    }
    const actual = pdf.getPage(0).getSize();
    if (Math.abs(size.width - actual.width) > 0.75 || Math.abs(size.height - actual.height) > 0.75) {
      throw new Error(`PDF page ${actual.width} x ${actual.height} pt differs from the requested ${size.width} x ${size.height} pt.`);
    }
    return bytes;
  } finally {
    await browser.close();
  }
}

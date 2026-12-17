#!/usr/bin/env node

/**
 * extract_pdf.mjs
 *
 * Extracts text blocks, images, and metadata from a PDF using pdf.js.
 * Outputs a JSON file that the agent reads to determine semantic structure.
 *
 * Usage: node extract_pdf.mjs <input.pdf> <output-dir>
 */

import { createRequire } from "module";
import { resolve, basename, join } from "path";
import { mkdirSync, writeFileSync } from "fs";
import { pathToFileURL } from "url";

let pdfjsLib;
try {
  const cwdRequire = createRequire(join(process.cwd(), "package.json"));
  const pdfjsPath = cwdRequire.resolve("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjsLib = await import(pathToFileURL(pdfjsPath).href);
} catch {
  console.error(
    "pdfjs-dist is not installed. Run: npm install pdfjs-dist"
  );
  process.exit(1);
}

const cwdRequire = createRequire(join(process.cwd(), "package.json"));
pdfjsLib.GlobalWorkerOptions.workerSrc = cwdRequire.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs");

const [,, inputPath, outputDir] = process.argv;

if (!inputPath || !outputDir) {
  console.error("Usage: node extract_pdf.mjs <input.pdf> <output-dir>");
  process.exit(1);
}

const pdfPath = resolve(inputPath);
const outDir = resolve(outputDir);
mkdirSync(outDir, { recursive: true });
mkdirSync(join(outDir, "images"), { recursive: true });

const data = new Uint8Array(await import("fs").then(fs => fs.readFileSync(pdfPath)));
const loadingTask = pdfjsLib.getDocument({ data });
const pdf = await loadingTask.promise;

const metadata = await pdf.getMetadata().catch(() => ({ info: {} }));
const info = metadata?.info ?? {};

const result = {
  source: basename(pdfPath),
  title: info.Title || "Untitled Document",
  language: info.Language || "en",
  pages: pdf.numPages,
  textBlocks: [],
  images: [],
};

let blockId = 0;

for (let p = 1; p <= pdf.numPages; p++) {
  const page = await pdf.getPage(p);
  const viewport = page.getViewport({ scale: 1 });

  // --- Text blocks ---
  const textContent = await page.getTextContent();
  const lines = new Map();

  for (const item of textContent.items) {
    if (!item.str || !item.str.trim()) continue;
    const y = Math.round(item.transform[5]);
    if (!lines.has(y)) {
      lines.set(y, { items: [], y });
    }
    lines.get(y).items.push(item);
  }

  for (const { items, y } of Array.from(lines.values()).sort((a, b) => b.y - a.y)) {
    const text = items.map(i => i.str).join(" ").trim();
    if (!text) continue;

    const fontSize = Math.abs(items[0].transform[3]);
    const fontName = items[0].fontName || "";
    const x = Math.min(...items.map(i => i.transform[4]));
    const w = items.reduce((sum, i) => sum + (i.width || 0), 0);

    result.textBlocks.push({
      id: `b_${String(++blockId).padStart(4, "0")}`,
      text,
      page: p,
      x: Math.round(x),
      y: Math.round(viewport.height - y),
      w: Math.round(w),
      fontSize: Math.round(fontSize * 10) / 10,
      fontName,
    });
  }

  // --- Images ---
  const ops = await page.getOperatorList();
  const OPS = pdfjsLib.OP || pdfjsLib.OPS || {};
  const imageOps = new Set([OPS.paintImageXObject, OPS.paintInlineImageXObject].filter(Boolean));

  let imgIdx = 0;
  for (let i = 0; i < ops.fnArray.length; i++) {
    if (!imageOps.has(ops.fnArray[i])) continue;
    imgIdx++;

    const imgName = ops.argsArray[i][0];
    try {
      const imgObj = await new Promise((res, rej) => {
        try { res(page.objs.get(imgName)); } catch { rej(new Error("not ready")); }
      }).catch(() => null);

      if (!imgObj || !imgObj.width || !imgObj.height) {
        result.images.push({ page: p, index: imgIdx, note: "could not extract" });
        continue;
      }

      // Render to canvas and export as PNG
      const canvas = document.createElement("canvas");
      canvas.width = imgObj.width;
      canvas.height = imgObj.height;
      const ctx = canvas.getContext("2d");
      // pdf.js image objects may have .data (RGBA) or .bitmap
      if (imgObj.bitmap) {
        ctx.putImageData(new ImageData(new Uint8ClampedArray(imgObj.bitmap), imgObj.width, imgObj.height), 0, 0);
      } else if (imgObj.data) {
        // Convert RGB/BGR to RGBA
        const rgba = new Uint8ClampedArray(imgObj.width * imgObj.height * 4);
        const src = imgObj.data;
        const comps = src.length / (imgObj.width * imgObj.height);
        for (let j = 0; j < imgObj.width * imgObj.height; j++) {
          if (comps >= 3) {
            rgba[j * 4]     = src[j * comps];
            rgba[j * 4 + 1] = src[j * comps + 1];
            rgba[j * 4 + 2] = src[j * comps + 2];
            rgba[j * 4 + 3] = 255;
          }
        }
        ctx.putImageData(new ImageData(rgba, imgObj.width, imgObj.height), 0, 0);
      }

      const filename = `img_p${p}_${String(imgIdx).padStart(3, "0")}.png`;
      const pngData = canvas.toDataURL("image/png");
      const base64 = pngData.split(",")[1];
      writeFileSync(join(outDir, "images", filename), Buffer.from(base64, "base64"));

      result.images.push({
        page: p,
        index: imgIdx,
        file: `images/${filename}`,
        width: imgObj.width,
        height: imgObj.height,
      });
    } catch {
      result.images.push({ page: p, index: imgIdx, note: "extraction failed" });
    }
  }
}

const outPath = join(outDir, "extracted.json");
writeFileSync(outPath, JSON.stringify(result, null, 2));

console.log(`Extracted ${result.textBlocks.length} text blocks, ${result.images.length} images across ${result.pages} pages.`);
console.log(`Output: ${outPath}`);

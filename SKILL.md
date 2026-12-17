---
name: pdf-accessible-html
description: Convert a PDF into semantic HTML aligned with WCAG 2.1 AA. Use when the user provides a PDF file and wants accessible HTML output, optionally previewed with UCSD Decorator 5 branding.
---

# PDF to Accessible HTML

Convert a PDF document into clean, semantic HTML aligned with WCAG 2.1 AA.
Replicate the *content*, not the visual layout. The agent performs the
semantic structuring directly - no external API calls are needed.

## Content-first reconstruction

PDF text is a sequence of positioned visual fragments, not paragraphs. Treat
font, position, and line breaks as extraction hints. Reconstruct meaning:

- Merge adjacent continuation lines in the same column into one paragraph.
  Only preserve a visual line break for meaningful content such as addresses,
  poems, lyrics, or intentional captions.
- Reconstruct multi-column text in logical reading order, not left-to-right
  across unrelated columns.
- Keep headings and images in the order a reader would encounter them.
- Use simple semantic markup and minimal, portable CSS. Do not reproduce the
  PDF's columns, text boxes, absolute positioning, or per-line styling.

## Workflow

### 1. Extract

Run the extraction script on the PDF:

    node scripts/extract_pdf.mjs <input.pdf> <output-dir>

This produces a JSON file with text blocks (including font size, font name,
and position) and extracted images, plus a metadata summary. Read the JSON
output; do not parse the PDF manually.

If `pdfjs-dist` is not installed, install it in the output directory:

    cd <output-dir> && npm install pdfjs-dist

### 2. Structure

Read the extracted JSON. Using your understanding of the document content,
determine the semantic structure. Font size and style are *hints*, not rules -
context matters more:

- Larger/bolder text at section starts are headings; infer level from
  relative size and hierarchy. Normalize the hierarchy so it does not skip
  levels; if a heading must move, update its level rather than inserting an
  empty heading.
- Repeated short lines with terminal punctuation or bullets are list items.
  Do not treat ordinary wrapped paragraphs as separate list items.
- Grid-aligned text with repeated column patterns are tables; reconstruct
  rows and columns from position data
- Short labeled blocks (e.g. "Name:", "Date:") may be definition lists or
  paragraphs depending on context
- Running headers, footers, page numbers, and repeated boilerplate should be
  omitted

When the structure is ambiguous, ask the user. For example, confirm heading
levels on documents with inconsistent formatting, or confirm column headers
when a table lacks clear labels.

### Images

Show or inspect an extracted image before writing alt text. If an image lacks
a meaningful role or context and appears to be a background, divider,
repeating decoration, or other ornament, use `alt=""` and tell the user why.
If an image appears informative but its purpose is unclear, provide a draft
description and ask the user to confirm it.

### 3. Generate HTML

Produce a complete HTML document. Apply the WCAG 2.1 AA patterns in
[references/wcag-html-patterns.md](references/wcag-html-patterns.md). Key
requirements:

- One `<h1>`, sequential heading levels (no skips)
- Semantic elements: `<p>`, `<table>` with `<caption>` and `<th scope>`,
  `<ul>`/`<ol>`, `<figure>`/`<figcaption>`
- `lang` attribute from document metadata (default `en`)
- All images have descriptive `alt` text; decorative images get `alt=""`
- Colour contrast 4.5:1 minimum for body text
- Relative font sizes and a readable base line height

For images, use the extracted image files. If the image is a chart or diagram,
describe the data or information it conveys. If it is purely decorative,
use `alt=""`.

### 4. Preview (optional)

If the user wants a branded preview, wrap the content HTML in the UCSD
Decorator 5 shell. Use the `ucsd-branding` skill for the correct chrome
markup, CDN links, and constraints. Save the preview as a standalone HTML
file the user can open in a browser.

The preview is separate from the deliverable. The final output for
copy-paste is the clean content HTML only (the inner body content, not the
full page shell).

### 5. Deliver

Provide the clean content HTML and, when assets or a preview are wanted:

1. **Clean HTML** - the semantic content markup for pasting into a CMS page.
   Use relative image paths such as `images/example.png`, not URLs tied to
   the conversion app.
2. **Preview file** - optionally, a standalone `.html` file (Decorator 5
   shell + content) the user can open locally.
3. **ZIP package** - optionally, a ZIP containing `index.html`, the image
   assets under `images/`, and an accessibility findings report.

If a ZIP is produced, ensure its HTML uses local image paths so it works
without the conversion service. Present clean HTML in a fenced code block.

### 6. Built-in browser preview

After creating the HTML and assets, open the result in the TritonAI built-in
browser. Serve the output directory over a temporary local HTTP server so
relative paths such as `images/example.png` resolve correctly, then open
`index.html` (or the standalone branded preview file) in the browser and show
it to the user.

Do not finish by giving only a file path. The user should see the rendered
converted page as the final stage. If the preview cannot load, explain the
specific error and keep the files available for retry.

## Constraints

- Do not attempt to replicate the PDF's pixel layout, absolute positioning,
  or visual styling
- Do not use inline styles, `<font>` tags, or `<br>` for spacing
- Do not skip heading levels (h1 to h3 without h2)
- Do not use tables for layout - only for tabular data
- If the PDF is a scanned image with no extractable text, inform the user
  that OCR is needed and offer alternatives

## Accessibility caveat

Automated extraction and generation can catch many common issues, but it
cannot prove WCAG conformance. Tell the user that manual review with
assistive technology is recommended before publishing, especially for alt
text, reading order, tables, and complex images.

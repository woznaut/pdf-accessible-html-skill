# PDF to Accessible HTML Skill

A TritonAI Harness skill for converting PDF documents into clean, semantic
HTML aligned with WCAG 2.1 AA. The skill extracts PDF text and images,
reconstructs content in logical reading order, and produces portable HTML.

## Repository purpose

This repository contains the standalone Harness skill. It is separate from the
web application version of the PDF to HTML converter.

## Contents

- `SKILL.md`: the skill workflow and conversion rules
- `scripts/extract_pdf.mjs`: PDF extraction helper
- `references/wcag-html-patterns.md`: semantic HTML patterns
- `agents/openai.yaml`: agent interface metadata

## Use

Install the skill into `$CODEX_HOME/skills/pdf-accessible-html`. Invoke it with
a PDF and request semantic HTML, a branded preview, or a ZIP package containing
HTML and image assets.

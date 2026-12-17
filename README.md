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

## Requirements

- TritonAI Harness with the Codex-style skill loader
- Node.js 20 or newer
- `pdfjs-dist`, installed in the working directory where the skill extracts a
  PDF. The skill will prompt for this dependency when it is missing.

## Install in TritonAI Harness

The easiest way is to ask TritonAI to install a GitHub skill:

```text
Install the GitHub skill woznaut/pdf-accessible-html-skill at path . as
pdf-accessible-html.
```

Alternatively, run the Harness skill installer directly:

```bash
python "$CODEX_HOME/skills/.system/skill-installer/scripts/install-skill-from-github.py" \
  --repo woznaut/pdf-accessible-html-skill \
  --path . \
  --name pdf-accessible-html
```

If `CODEX_HOME` is not set, TritonAI uses the Codex-compatible skill directory
under the TritonAI Harness profile, and the installer defaults to
`~/.codex/skills`. The skill becomes available on the next turn.

To update an existing installation, pull from the repository:

```bash
git -C "$CODEX_HOME/skills/pdf-accessible-html" pull
```

If that installation is not a Git checkout, remove it and rerun the installer.

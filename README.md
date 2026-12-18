# PDF to Accessible HTML Skill

A TritonAI Harness skill for converting PDF documents into clean, semantic
HTML aligned with WCAG 2.1 AA. The skill extracts PDF text and images,
reconstructs content in logical reading order, and produces portable HTML.

## Before and after

Real documents converted with the skill. The original PDF is on the left; the
accessible HTML output is on the right.

### Acknowledgment of Notice of Privacy Practices

| Before (PDF) | After (HTML) |
| --- | --- |
| <img src="docs/screenshots/before-privacy-acknowledgment.jpg" alt="Before: the original Acknowledgment of Notice of Privacy Practices form as a PDF" width="400" /> | <img src="docs/screenshots/after-privacy-acknowledgment.jpg" alt="After: the same acknowledgment form rebuilt as accessible semantic HTML" width="400" /> |

### Community Guidelines

| Before (PDF) | After (HTML) |
| --- | --- |
| <img src="docs/screenshots/before-community-guidelines.jpg" alt="Before: the original UC San Diego Student Health and Well-Being Community Guidelines PDF" width="400" /> | <img src="docs/screenshots/after-community-guidelines.jpg" alt="After: the same Community Guidelines rebuilt as accessible semantic HTML" width="400" /> |

### School of Arts and Humanities

| Before (PDF) | After (HTML) |
| --- | --- |
| <img src="docs/screenshots/before-arts-humanities.jpg" alt="Before: the original School of Arts and Humanities flyer as a PDF" width="400" /> | <img src="docs/screenshots/after-arts-humanities.jpg" alt="After: the same School of Arts and Humanities page rebuilt as accessible semantic HTML" width="400" /> |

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

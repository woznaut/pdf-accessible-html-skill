# WCAG 2.1 AA HTML Patterns

Concrete patterns for generating conformant HTML. Organized by the criteria
that matter most for PDF-to-HTML conversion.

## 1.1.1 Non-text Content

Every `<img>` must have an `alt` attribute. If the image conveys information,
the alt text describes that information. If it is purely decorative, use
`alt=""`. Never omit the attribute.

For charts and graphs, describe the trend or key data points, not the visual
appearance. For complex images that need a long description, use a `<figure>`
with `<figcaption>` or an adjacent text explanation.

## 1.3.1 Info and Relationships

Structure must be conveyed through semantic HTML, not visual formatting.

### Headings

Use `<h1>` through `<h6>` in order. Exactly one `<h1>`. Never skip levels
(h1 followed by h3 is a failure). Heading level reflects the document
outline, not font size.

### Tables

Use `<table>` only for tabular data. Include a `<caption>`. Mark header
cells with `<th scope="col">` or `<th scope="row">`. For complex tables with
merged cells, use `scope` on all `<th>` elements.

### Lists

Use `<ul>` or `<ol>` for lists. `<ol>` when order matters. Nest lists with
nested `<ul>`/`<ol>`, not with indentation or dashes in text.

### Emphasis

Use `<strong>` instead of `<b>`, `<em>` instead of `<i>`. Do not use `<br>`
to simulate paragraph breaks.

### Paragraphs

Reconstruct wrapped PDF lines into paragraphs. A new paragraph usually begins
with a sentence, heading, label, or clear topical shift; a line ending without
terminal punctuation is often a continuation. Preserve line breaks only where
they carry meaning, such as addresses, poems, or song lyrics.

## 1.3.2 Meaningful Sequence

The DOM order must match the logical reading order. Place content in the
order a person would read it, regardless of the original PDF's visual layout.

## 1.4.3 Contrast (Minimum)

Text contrast must be at least 4.5:1 against its background. Large text
(18pt or 14pt bold) needs at least 3:1. When generating CSS, verify ratios
with a contrast checker or use pre-verified color pairs.

## 1.4.4 Resize Text

Do not use fixed pixel font sizes that prevent zoom to 200%. Use relative
units (`rem`, `em`) or allow the browser default.

## 2.4.1 Bypass Blocks

If the output includes a navigation area, provide a skip link as the first
focusable element:

```html
<a href="#main-content" class="skip-nav">Skip to main content</a>
```

For plain content-only HTML (no nav), this is not required.

## 2.4.6 Headings and Labels

Headings must describe the topic or purpose of the section that follows.
Do not use generic labels like "Section 1" unless that is the original text.

## 3.1.1 Language of Page

Set `lang` on the `<html>` element. Use the document's language from metadata
or ask the user. Default to `en` if unknown.

## 3.1.2 Language of Parts

If a passage is in a different language from the document, wrap it with
`lang` on the containing element.

## 4.1.2 Name, Role, Value

For any custom interactive elements, provide accessible names via `aria-label`
or visible text. For standard HTML elements (`<button>`, `<a>`, `<input>`),
the built-in semantics are sufficient.

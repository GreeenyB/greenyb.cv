"""Build bundled HTML outputs for local preview and Ola.cv custom template deployment."""

from pathlib import Path
import re

from static_render import render_static_sections

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DIST = ROOT / "dist"


def strip_esm(js_text: str) -> str:
    """Remove top-level import statements and export modifiers for single-IIFE bundling."""
    # Remove multi-line and single-line import statements
    cleaned = re.sub(r"(?ms)^import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*\n?", "", js_text)
    cleaned = re.sub(r"(?m)^import\s+['\"][^'\"]+['\"];?\s*\n?", "", cleaned)
    # Remove export modifiers
    cleaned = re.sub(r"(?m)^export\s+(?=(const|let|var|function|async\s+function|class)\b)", "", cleaned)
    cleaned = re.sub(r"(?m)^export\s*\{[^}]*\};?\s*$", "", cleaned)
    return cleaned.strip()


def validate_no_liquid_collisions(text: str, label: str) -> None:
    """Ensure CSS/JS has no accidental Liquid delimiters {{ or {%."""
    if "{{" in text or "{%" in text:
        raise ValueError(f"Accidental Liquid delimiter found in {label}!")


def main() -> None:
    DIST.mkdir(parents=True, exist_ok=True)

    html_shell = (SRC / "index.html").read_text(encoding="utf-8")
    css = (SRC / "styles.css").read_text(encoding="utf-8").strip()
    data_js = strip_esm((SRC / "data.js").read_text(encoding="utf-8"))
    sim_js = strip_esm((SRC / "simulators.js").read_text(encoding="utf-8"))
    app_js = strip_esm((SRC / "app.js").read_text(encoding="utf-8"))

    validate_no_liquid_collisions(css, "styles.css")
    validate_no_liquid_collisions(data_js, "data.js")
    validate_no_liquid_collisions(sim_js, "simulators.js")
    validate_no_liquid_collisions(app_js, "app.js")

    bundled_js = "(function() {\n'use strict';\n" + "\n\n".join([data_js, sim_js, app_js]) + "\n})();"

    # Inject static HTML/SVG fallbacks (so no-JS SSR on Ola.cv renders 100% of all sections cleanly)
    static_map = render_static_sections()
    for placeholder, block in static_map.items():
        validate_no_liquid_collisions(block, placeholder)
        html_shell = html_shell.replace(placeholder, block)

    # Build Ola.cv Liquid template output
    ola_html = html_shell.replace("/*INJECT_CSS*/", css).replace("/*INJECT_JS*/", bundled_js)
    size_chars = len(ola_html)
    if size_chars >= 524288:
        raise ValueError(f"Template exceeds Ola.cv 524,288 char limit: {size_chars}")

    (DIST / "ola-template.html").write_text(ola_html, encoding="utf-8")

    # Build local static preview with Liquid tags resolved to defaults
    local_html = ola_html
    replacements = {
        '{{ resume.basics.name | default: "Trần Minh Nhật" | escape }}': "Trần Minh Nhật",
        '{{ resume.basics.name | default: "TRẦN MINH NHẬT" | escape }}': "TRẦN MINH NHẬT",
        "{{ resume.basics.label | default: 'Computer Engineering Portfolio & Interactive Engineering Labs' | escape }}": "Computer Engineering Portfolio & Interactive Engineering Labs",
        '{{ resume.basics.label | default: "Computer Engineering — UIT VNU-HCM" | escape }}': "Computer Engineering — UIT VNU-HCM",
        "{{ resume.basics.email | default: '23521100@gm.uit.edu.vn' | escape }}": "23521100@gm.uit.edu.vn",
        '{{ resume.basics.email | default: "23521100@gm.uit.edu.vn" | escape }}': "23521100@gm.uit.edu.vn",
    }
    for k, v in replacements.items():
        local_html = local_html.replace(k, v)

    (DIST / "index.html").write_text(local_html, encoding="utf-8")
    (ROOT / "index.html").write_text(local_html, encoding="utf-8")
    print(f"Built dist/ola-template.html ({size_chars:,} chars / 524,288 max)")
    print(f"Built dist/index.html & index.html ({len(local_html):,} chars)")


if __name__ == "__main__":
    main()

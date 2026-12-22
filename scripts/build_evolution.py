#!/usr/bin/env python3
"""Build the minimal Portuguese image timeline from the capture manifest."""

import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CASE = ROOT / "projects/portfolio-evolution"
data = json.loads((CASE / "timeline.json").read_text())
asset = "../../public/images/cases/portfolio-evolution/"
visual = {
    "338d3e6",
    "df69626",
    "db2f11a",
    "965b240",
    "8c59af2",
    "585f05b",
    "cfa01e6",
    "d5d556e",
    "8c79505",
    "763e258",
    "4771bec",
    "a95c60c",
    "e41a75e",
    "594104f",
    "b18b050",
    "7507658",
    "3cd2208",
    "ce876ba",
}


def preview(entry):
    images = entry["images"]
    description = escape(f"Home em português — {entry['title']}, desktop")
    return f'''<figure class="evolution-desktop"><a class="figure-image-link" href="{asset}{images["desktop"]}" target="_blank" rel="noopener" aria-label="Ampliar: {description}"><img src="{asset}{images["desktopViewport"]}" width="1440" height="1000" loading="lazy" alt="{description}"></a></figure>'''


items = []
for entry in data["commits"] + data.get("snapshots", []):
    if entry.get("id") is None and entry["sha"][:7] not in visual:
        continue
    captures = "".join(preview(view) for view in entry.get("themes", [entry]))
    items.append(
        f'<li class="evolution-step"><div class="evolution-captures">{captures}</div></li>'
    )

references = f'''<figure class="evolution-desktop evolution-reference"><a class="figure-image-link" href="{asset}2026-09-14-c623256-reference-desktop.webp" target="_blank" rel="noopener" aria-label="Ampliar referência inicial de design, desktop"><img src="{asset}2026-09-14-c623256-reference-desktop.webp" loading="lazy" alt="Referência inicial de design da home, desktop; não é uma captura do site"></a></figure>'''


def render_timeline():
    return f'<li class="evolution-step"><div class="evolution-captures">{references}</div></li>\n' + "".join(items)


if __name__ == "__main__":
    from build_site import main
    main()

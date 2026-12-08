#!/usr/bin/env python3
"""Gera as prévias locais dos temas. Passe --check para verificar sem gravar."""
import argparse
from hashlib import sha256
from html import escape
import re
from html.parser import HTMLParser
import json
import os
from pathlib import Path
from string import Template
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
THEMES = ROOT / "themes"
TEMPLATES = THEMES / "templates"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def render(template_file, **fields):
    return Template(template_file.read_text(encoding="utf-8").strip()).substitute(fields)


def project_fields(project, directory):
    fields = {k: escape(v) for k, v in project.items() if isinstance(v, str)}
    for key, field in (("path", "url"), ("image", "image")):
        target = ROOT / project[key]
        if not target.is_file():
            raise ValueError(f"Arquivo ausente: {target}")
        fields[field] = quote(os.path.relpath(target, directory))
    return fields


def generate(directory, content):
    config = read_json(directory / "theme.json")
    if directory.name == "padrao":
        return generate_collage(directory, content)
    layout = config["layout"]
    if layout not in ("desktop", "editorial", "documento"):
        raise ValueError(f"Layout desconhecido em {directory}: {layout}")

    def template(name, fallback):
        local = directory / name
        return local if local.is_file() else TEMPLATES / fallback

    name = escape(content["name"])
    menu = content["menu"]
    switch_theme = ""
    header_template = "documento-header.html" if layout == "documento" else "header.html"
    header = render(template("header.html", header_template), name=name, role=escape(content["role"]),
                    projects_label=escape(content["labels"]["projects"]), contact_label=escape(menu["contact"]),
                    switch_theme=switch_theme,
                    contact=f'<button class="tray" type="button" data-whatsapp hidden>{escape(menu["contact"])} ↗</button>')
    art = directory / "art.html"
    intro = render(template("intro.html", f"{layout}-intro.html"),
                   **{k: escape(v) for k, v in content["intro"].items()},
                   name=name, role=escape(content["role"]), projects_label=escape(content["labels"]["projects"]), presentation_label=escape(content["labels"]["presentation"]),
                   art=art.read_text().strip() if art.is_file() else "")

    fields = {}
    for section in ("featured", "experiment"):
        for key, value in project_fields(content[section], directory).items():
            fields[f"{section}_{key}"] = value
    art_override = config.get("featured_art")
    if art_override and art_override["source"] == content["featured"]["image"]:
        fields["featured_image"] = quote(art_override["file"])
        fields["featured_alt"] = escape(art_override["alt"])
    cards = [render(template("card.html", f"{layout}-card.html"), **project_fields(project, directory))
             for project in content["archive"]]
    labels = content["labels"]
    projects = render(template("projects.html", f"{layout}-projects.html"), **fields,
                      projects_label=escape(labels["projects"]), archive_label=escape(labels["archive"]),
                      board_caption_title=escape(labels["board_caption_title"]),
                      board_caption_description=escape(labels["board_caption_description"]),
                      latest=escape(labels["latest"]), cards="\n".join(cards),
                      tag_items="".join(f"<li>{escape(tag)}</li>" for tag in content["featured"]["tags"]),
                      tags=" · ".join(escape(tag) for tag in content["featured"]["tags"]))
    scripts = []
    if config.get("header_script"):
        scripts.append('<script src="../../js/header.js" defer></script>')
    if (directory / "menu.js").is_file():
        scripts.append('<script src="menu.js" defer></script>')
    if (directory / "motion.js").is_file():
        version = sha256((directory / "motion.js").read_bytes()).hexdigest()[:12]
        scripts.append(f'<script src="motion.js?v={version}" defer></script>')
    body_attrs = f' class="{escape(config["body_class"])}"' if "body_class" in config else ""
    return render(TEMPLATES / "page.html", name=name, theme=escape(config["title"]),
                  body_attrs=body_attrs, header=header, intro=intro, projects=projects,
                  script="\n  ".join(scripts)) + "\n"


def generate_collage(directory, content):
    """Render the author’s collage from editable content, preserving case sources."""
    settings = content['collage']
    cases = {Path(p['path']).parent.name: p for p in [content['featured'], *content['archive']]}
    cards = []
    for item in settings['projects']:
        if item['case'] not in cases:
            raise ValueError('Case da colagem fora da seleção da home: ' + item['case'])
        project = {**cases[item['case']], 'image': item['image'], 'alt': item['alt']}
        fields = project_fields(project, directory)
        cards.append(render(directory / 'collage-card.html', slug=escape(item['case']), **fields))
    if len(settings['projects']) != len(cases) or set(cases) != {item['case'] for item in settings['projects']}:
        raise ValueError('A colagem deve representar todos os cases selecionados.')
    def external(url):
        if urlsplit(url).scheme != 'https' or not urlsplit(url).netloc:
            raise ValueError('URL externa inválida: ' + url)
        return escape(url, quote=True)
    personal = ''.join(f'<a href="{external(item["url"])}" target="_blank" rel="noopener noreferrer">{escape(item["label"])}</a>' for item in settings['personal'])
    version = sha256((directory / 'motion.js').read_bytes()).hexdigest()[:12]
    return render(directory / 'collage.html', name=escape(content['name']),
                  role=escape(content['role']), linkedin=external(settings['linkedin']),
                  cards='\n'.join(cards), personal=personal, version=version,
                  style_version=sha256((directory / 'theme.css').read_bytes()).hexdigest()[:12]) + '\n'


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.paths = []
        self.case_links = []
        self.words = []

    def handle_data(self, text):
        self.words.extend(text.split())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for key in ("href", "src", "action"):
            if key in attrs:
                self.paths.append(attrs[key])
        if "srcset" in attrs:
            self.paths.extend(candidate.strip().split()[0] for candidate in attrs["srcset"].split(","))
        if tag == "a" and not attrs["href"].startswith("#"):
            self.case_links.append(attrs["href"])


def validate(page, html, content):
    refs = References()
    refs.feed(html)
    for ref in refs.paths:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        if url.path and not (page.parent / unquote(url.path)).is_file():
            raise ValueError(f"{page}: arquivo ausente: {ref}")
        if not url.path and url.fragment and url.fragment not in refs.ids:
            raise ValueError(f"{page}: âncora ausente: {ref}")
    if page.parent.name == 'padrao':
        expected = {str((ROOT / item['path']).resolve()) for item in [content['featured'], *content['archive']]}
        actual = {str((page.parent / unquote(urlsplit(ref).path)).resolve()) for ref in refs.case_links if not urlsplit(ref).scheme}
        if actual != expected:
            raise ValueError('Os links da colagem divergem dos cases selecionados.')
        return
    projects = [content["featured"], *content["archive"], content["experiment"]]
    intro = content["intro"]
    required = [intro["description"], " ".join(intro[key] for key in ("before", "emphasis", "after")),
                content["menu"]["contact"], *content["featured"]["tags"]]
    for project in projects:
        required.extend([project["name"], project["description"]])
        if "title" in project:
            required.append(project["title"])
    text = " ".join(refs.words)
    for phrase in required:
        if " ".join(phrase.split()) not in text:
            raise ValueError(f"{page}: texto ausente: {phrase}")
    expected = [(ROOT / item["path"]).resolve() for item in projects]
    actual = [(page.parent / unquote(ref)).resolve() for ref in refs.case_links]
    if list(dict.fromkeys(actual)) != expected:
        raise ValueError(f"{page}: os destinos ou a ordem dos cases divergem do conteúdo.")


def generate_home(pages, content):
    """Inline inert variants so the homepage also works under file:// and subpaths."""
    variants = []
    catalog = []
    fallback = None
    for page, html in pages.items():
        directory = page.parent
        slug = directory.name
        config = read_json(directory / "theme.json")
        # Rebase every local source, preserving responsive width/density descriptors.
        def from_root(match):
            attr, value = match.groups()
            if value.startswith("#") or urlsplit(value).scheme or urlsplit(value).netloc:
                return match.group(0)
            if attr == "srcset":
                candidates = []
                for candidate in value.split(","):
                    url, *descriptor = candidate.split()
                    path = os.path.normpath(directory.relative_to(ROOT) / url)
                    candidates.append(" ".join([path, *descriptor]))
                return f'srcset="{", ".join(candidates)}"'
            path = os.path.normpath(str(directory.relative_to(ROOT) / value))
            return f'{attr}="{path}"'

        body = html.split("<body", 1)[1].split(">", 1)[1].rsplit("</body>", 1)[0].strip()
        body = re.sub(r'\b(href|src|srcset|action)="([^"]+)"', from_root, body)
        scripts = re.findall(r'<script src="([^"]+)"', html)
        catalog.append({
            "id": slug, "style": f"themes/{slug}/theme.css",
            "bodyClass": config.get("body_class", ""),
            "scripts": [os.path.relpath(directory / src, ROOT) for src in scripts
                        if (directory / src).resolve() != ROOT / "js/contact.js"],
        })
        if slug == "padrao":
            fallback = body
        else:
            variants.append(f'<template data-theme id="theme-{escape(slug)}">\n{body}\n</template>')
    if fallback is None:
        raise ValueError("Tema Padrão ausente")
    return render(TEMPLATES / "home.html", style_version=sha256((THEMES / "padrao/theme.css").read_bytes()).hexdigest()[:12], name=escape(content["name"]), role=escape(content["role"]),
                  description=escape(content["intro"]["description"]),
                  scripts="\n  ".join(f'<script src="{escape(src)}" defer></script>' for src in catalog[0]["scripts"]),
                  fallback=fallback, variants="\n".join(variants)) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    from site_content import load_home
    outputs = build_outputs(load_home())
    count = len(outputs) - 1
    stale = [p for p, html in outputs.items() if not p.exists() or p.read_text() != html]
    if args.check and stale:
        raise SystemExit("Regenerar: " + ", ".join(str(p.relative_to(ROOT)) for p in stale))
    for page in stale:
        page.write_text(outputs[page], encoding="utf-8")
    print(f"{count} temas verificados. {len(stale)} páginas atualizadas.")


def build_outputs(content):
    outputs = {}
    for config in sorted(THEMES.glob("*/theme.json")):
        page = config.parent / "index.html"
        outputs[page] = generate(config.parent, content)
        validate(page, outputs[page], content)
    active = THEMES / "padrao/index.html"
    outputs[ROOT / "index.html"] = generate_home({active: outputs[active]}, content)
    for page in list(outputs):
        if page.parent.parent == THEMES and page != active:
            outputs[page] = render(TEMPLATES / "disabled-theme.html") + "\n"
    return outputs


if __name__ == "__main__":
    main()

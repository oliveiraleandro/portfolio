#!/usr/bin/env python3
"""Gera a home, sua prévia e as rotas antigas. Passe --check para verificar sem gravar."""
import argparse
from hashlib import sha256
from html import escape
import re
from html.parser import HTMLParser
import os
from pathlib import Path
from string import Template
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
THEMES = ROOT / "themes"
TEMPLATES = THEMES / "templates"


LEGACY_ROUTES = (
    'agencia-2019', 'atelie', 'boletim', 'cristal', 'de-bolso', 'favoritos',
    'fichario', 'flickr', 'hipertexto', 'lado-b', 'mac-classico', 'orbita',
    'sequencia', 'windows-xp',
)


def render(template_file, **fields):
    return Template(template_file.read_text(encoding="utf-8").strip()).substitute(fields)


def project_fields(project, directory):
    fields = {k: escape(v) for k, v in project.items() if isinstance(v, str)}
    for key, field in (("path", "url"), ("image", "image")):
        target = ROOT / project[key]
        if key == "image" and not target.is_file():
            raise ValueError(f"Arquivo ausente: {target}")
        fields[field] = quote(os.path.relpath(target, directory))
    return fields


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
        # Coordenadas em pixels da imagem original. A escala é responsiva.
        width, height, x, y, w, h = item['crop']
        if not (0 <= x < x + w <= width and 0 <= y < y + h <= height):
            raise ValueError('Recorte fora da imagem: ' + item['case'])
        crop = (f'--ratio:{w}/{h};--width:{100*width/w:.5f}%;'
                f'--left:{-100*x/w:.5f}%;--top:{-100*y/h:.5f}%')
        cards.append(render(directory / 'collage-card.html', slug=escape(item['case']),
                            crop=crop, **fields))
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


def validate(page, html, content, generated):
    refs = References()
    refs.feed(html)
    for ref in refs.paths:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        target = (page.parent / unquote(url.path)).resolve()
        if url.path and target not in generated and not target.is_file():
            raise ValueError(f"{page}: arquivo ausente: {ref}")
        if not url.path and url.fragment and url.fragment not in refs.ids:
            raise ValueError(f"{page}: âncora ausente: {ref}")
    selected = [content['featured'], *content['archive']]
    expected = {(ROOT / item['path']).resolve() for item in selected}
    actual = {(page.parent / unquote(urlsplit(ref).path)).resolve()
              for ref in refs.case_links if not urlsplit(ref).scheme}
    if actual != expected:
        raise ValueError('Os links da colagem divergem dos cases selecionados.')


def generate_home(preview, content):
    """Reutiliza a colagem com caminhos relativos à raiz do site."""
    def from_root(match):
        attr, value = match.groups()
        if value.startswith("#") or urlsplit(value).scheme or urlsplit(value).netloc:
            return match.group(0)
        path = os.path.normpath("themes/padrao/" + value)
        return f'{attr}="{path}"'

    body = preview.split("<body", 1)[1].split(">", 1)[1].rsplit("</body>", 1)[0].strip()
    body = re.sub(r'\b(href|src|action)="([^"]+)"', from_root, body)
    return render(TEMPLATES / "home.html", name=escape(content["name"]),
                  role=escape(content["role"]), description=escape(content["intro"]["description"]),
                  style_version=sha256((THEMES / "padrao/theme.css").read_bytes()).hexdigest()[:12],
                  version=sha256((THEMES / "padrao/motion.js").read_bytes()).hexdigest()[:12],
                  collage=body) + "\n"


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
        page.parent.mkdir(exist_ok=True)
        page.write_text(outputs[page], encoding="utf-8")
    print(f"{count} rotas de temas verificadas. {len(stale)} páginas atualizadas.")


def build_outputs(content, generated=()):
    active = THEMES / "padrao/index.html"
    preview = generate_collage(active.parent, content)
    validate(active, preview, content, generated)
    outputs = {active: preview, ROOT / "index.html": generate_home(preview, content)}
    redirect = render(TEMPLATES / "disabled-theme.html") + "\n"
    for slug in LEGACY_ROUTES:
        outputs[THEMES / slug / "index.html"] = redirect
    return outputs


if __name__ == "__main__":
    main()

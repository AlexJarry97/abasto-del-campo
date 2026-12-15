"""Comprobación local de la copia pública de La Golondrina. Sin red ni dependencias."""

import csv
import hashlib
import subprocess
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
VIDEO = "Abasto-del-Campo.mp4"
DIGEST = "6e50fcefa6df5ccf749e4c1bbf0a1362ed3b5fa374b213946edd36a4fc81a461"
COMMERCIAL = "La-Golondrina.mp4"
NEW_DIGEST = "48f4f22b605a00bee28245ce805912e2d718352ff1441041287bb837dc5b4856"
PAGES = ("index.html", "tienda.html", "video.html", "prueba-completa.html", "evidencia.html", "privacidad.html", "pruebas.html")
EXCEPTION = "407f68c414d54f02505a927af8329c7c7386bfa1:tienda.js:generic-api-key:40"


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def asset(name):
    path = (ROOT / name).resolve()
    require(ROOT in path.parents and path.is_file(), f"Falta el recurso local {name}")
    require(path.stat().st_size > 0, f"Archivo vacío {name}")
    return path


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name
        self.ids = set()
        self.chapters = {}
        self.links = set()
        self.videos = set()
        self.no_referrer = False
        self.feed(asset(name).read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag == "meta" and props.get("name") == "referrer":
            self.no_referrer = props.get("content") == "no-referrer"
        if tag in {"script", "iframe", "img", "source", "video", "audio", "link"}:
            for attr in ("src", "href", "poster"):
                u = urlsplit(props.get(attr) or "")
                require(not u.netloc and u.scheme in {"", "data"}, f"Revisar recurso externo en {self.name}")
        if props.get("id"):
            self.ids.add(props["id"])
        if tag == "button" and props.get("data-name"):
            self.chapters[props["data-name"]] = props.get("data-at")
        for key in ("href", "src", "poster"):
            if not props.get(key):
                continue
            url = urlsplit(props[key])
            if url.scheme or url.netloc:
                continue
            name = unquote(url.path) or self.name
            if name.endswith("/"):
                name += "index.html"
            name = Path(name).as_posix()
            self.links.add((name, unquote(url.fragment)))
            if tag == "video" and key == "src":
                self.videos.add(name)


def documentation():
    names = ["README.md", "SECURITY.md", "CONTRIBUTING.md", "docs/arquitectura.md",
             "docs/plan.md", "docs/operacion.md", "docs/pruebas.md", "docs/privacidad.md",
             "docs/prueba-codi.md", "docs/adr/0001-separacion.md"]
    count = 0
    for name in names:
        path = asset(name)
        body = path.read_text(encoding="utf-8")
        require(body.count("```") % 2 == 0, f"Bloque de código sin cerrar en {name}")
        for block in re.findall(r"```mermaid\n(.*?)```", body, re.S):
            require(block.startswith(("flowchart ", "sequenceDiagram", "stateDiagram-v2")),
                    f"Revisar diagrama en {name}")
            count += 1
        for dest in re.findall(r"\]\(([^)\s]+)\)", body):
            u = urlsplit(dest)
            if u.scheme:
                require(u.scheme == "https" or (u.scheme == "http" and u.hostname == "127.0.0.1"),
                        f"Revisar protocolo en {name}")
                continue
            target = (path.parent / unquote(u.path)).resolve()
            require(ROOT in target.parents and target.is_file(), f"Enlace local roto en {name}")
    require(count >= 5, "Faltan diagramas de la arquitectura")
    print(f"OK {len(names)} documentos y estructura de {count} diagramas Mermaid")


def boundaries():
    require(asset(".gitleaksignore").read_text(encoding="utf-8").strip() == EXCEPTION,
            "Revisar excepciones del detector")
    if not (ROOT / ".git").exists():
        print("Sin directorio Git. Se omite la revisión del índice.")
        return
    data = subprocess.check_output(["git", "ls-files", "-z", "--stage"], cwd=ROOT)
    blocked = {".gitmodules", ".env", ".npmrc", ".netrc", ".gitleaks.toml"}
    public = {".md", ".html", ".css", ".js", ".webp", ".png", ".jpg", ".svg"}
    specific = {".nojekyll", ".gitignore", ".gitleaksignore", ".gitattributes", "vendor/LICENSE",
                "comprobar.py", "presentacion.pdf", VIDEO, COMMERCIAL, "tests/folios.test.cjs", "tests/rescate.test.cjs",
                ".github/workflows/verificar.yml"}
    for item in data.decode("utf-8").split("\x00"):
        if not item:
            continue
        metadata, name = item.split("\t", 1)
        parts = Path(name).parts
        require(metadata.split()[0] in {"100644", "100755"}, "Solo se admiten archivos normales")
        require(not any(p.lower() in blocked or p.lower().startswith(".env.") for p in parts),
                "Revisar archivos de configuración privados")
        ok = len(parts) == 1 or parts[0] in {"docs", "vendor", "assets", "render"}
        require(name in specific or (ok and Path(name).suffix in public),
                "Revisar el índice. Hay rutas o extensiones fuera del conjunto público.")
    print("OK Límites de archivos en el índice de Git")


def verify():
    require((ROOT / ".nojekyll").is_file(), "Falta .nojekyll para el sitio estático")
    boundaries()
    documentation()
    pages = {name: Page(name) for name in PAGES}
    for page in pages.values():
        require(page.no_referrer, f"Falta no-referrer en {page.name}")
        if page.name != "privacidad.html":
            require(("privacidad.html", "") in page.links, f"Falta la guía de datos en {page.name}")
        for name, fragment in sorted(page.links):
            asset(name)
            if fragment and name in pages:
                dest = pages[name]
                require(fragment in dest.ids or fragment in dest.chapters,
                        f"Enlace de {page.name} sin destino {name}#{fragment}")

    for key in ("entrega","pago","fila"):
        require(("pruebas.html",key) in pages["index.html"].links, f"Falta acceso a {key}")
    require(pages["pruebas.html"].videos == {VIDEO}, "Revisar la grabación de los cinco momentos")
    home = pages["index.html"]
    require({"modelo", "accion", "peso", "stock", "corte"} <= home.ids,
            "Falta un control del mostrador")
    require({("mesa.js", ""), ("video.html", "prueba"), ("tienda.html", "costos"),
             ("tienda.html", "mapa")} <= home.links, "Falta un enlace esencial")
    for name in ("modelo.js", "placa.js", "vendor/three.core.min.js",
                 "vendor/three.module.min.js", "vendor/RoomEnvironment.js",
                 "vendor/RoundedBoxGeometry.js", "vendor/LICENSE", "mesa.webp",
                 "pesaje.webp", "jarra.webp", "vertido.webp", "frasco.webp"):
        asset(name)
    print("OK Páginas, controles y recursos locales")

    # Leer el ejemplo que la interfaz ofrece como CSV, sin evaluar el código.
    js = asset("mesa.js").read_text(encoding="utf-8")
    row = re.search(r"\\r\\n(Simulación,Frijol negro,[^'\\]+)\\r\\n", js)
    require(row, "No se encontró la fila de ejemplo del corte en mesa.js")
    cells = next(csv.reader([row.group(1)]))
    require(cells[2:] == ["10000", "250", "9750", "1", "0.00"],
            "El corte esperado es 10000 g - 250 g = 9750 g, una salida y 0.00 MXN")
    evidence = asset("evidencia.html").read_text(encoding="utf-8")
    require(row.group(1) in unquote(evidence), "El CSV de evidencia no coincide con la portada")
    print("OK Corte simulado de una salida de 250 g")

    commercial_chapters = ("inicio", "lucha", "prueba", "confirmacion", "inventario", "salida", "caldo", "cierre")
    original_chapters = ("inicio", "prueba", "confirmacion", "inventario", "salida", "caldo")
    cuts = (
        ("video.html", COMMERCIAL, NEW_DIGEST, commercial_chapters,
         ("0", "40", "52", "73.28", "84.04", "89.60", "95", "107.4")),
        ("prueba-completa.html", VIDEO, DIGEST, original_chapters,
         ("0", "47", "81.52", "92.28", "95.84", "101.24")),
    )
    for name, filename, expected, chapter_names, starts in cuts:
        player = pages[name]
        require(player.videos == {filename}, f"Revisar el MP4 en {name}")
        require(player.chapters == dict(zip(chapter_names, starts)), f"Revisar los capítulos de {name}")
        digest = hashlib.sha256()
        with asset(filename).open("rb") as video:
            for block in iter(lambda: video.read(1024 * 1024), b""):
                digest.update(block)
        require(digest.hexdigest() == expected, f"El archivo {filename} difiere de la versión revisada")
        print("OK Capítulos y SHA-256 de", filename, expected)
    for key in ("prueba", "confirmacion", "salida"):
        require(("prueba-completa.html", key) in pages["video.html"].links,
                f"Falta el enlace al momento original de {key}")


if __name__ == "__main__":
    try:
        verify()
    except (OSError, ValueError, csv.Error, subprocess.SubprocessError) as error:
        print("REVISAR", error, file=sys.stderr)
        sys.exit(1)
    print("Verificación estática terminada. Prueba el recorrido manual del README.")

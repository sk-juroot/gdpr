"""
Doplní do každej stránky webu bezpečnostnú politiku obsahu (CSP).

Politika zakazuje stránkam načítavať čokoľvek z iných serverov a posielať
tam dáta (fetch, obrázky, formuláre, rámce). Vložené skripty témy sú
povolené len podľa svojho odtlačku (SHA-256), takže sa nedá podstrčiť iný.

GitHub Pages nevie posielať vlastné hlavičky, preto ide politika do
značky <meta http-equiv="Content-Security-Policy"> hneď na začiatok <head>.

Použitie: python skripty/csp.py site
"""
import base64
import hashlib
import pathlib
import re
import sys

SKRIPT = re.compile(r"<script(?P<attr>[^>]*)>(?P<telo>.*?)</script>", re.S | re.I)
CHARSET = re.compile(r"<meta charset=[\"']?utf-8[\"']?\s*/?>", re.I)


def politika(odtlacky):
    skripty = " ".join(f"'sha256-{o}'" for o in sorted(odtlacky))
    return "; ".join([
        "default-src 'self'",
        f"script-src 'self' 'wasm-unsafe-eval' {skripty}".strip(),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data: blob:",
        "connect-src 'self'",
        "worker-src 'self' blob:",
        "media-src 'self'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
    ])


def main(adresar):
    stranky = list(pathlib.Path(adresar).rglob("*.html"))
    for p in stranky:
        html = p.read_text(encoding="utf-8")
        if "Content-Security-Policy" in html:
            continue
        odtlacky = set()
        for m in SKRIPT.finditer(html):
            if re.search(r"\bsrc\s*=", m["attr"], re.I):
                continue
            if re.search(r"type\s*=\s*[\"']application/(ld\+)?json", m["attr"], re.I):
                continue
            odtlacky.add(base64.b64encode(hashlib.sha256(m["telo"].encode("utf-8")).digest()).decode())
        meta = f'<meta http-equiv="Content-Security-Policy" content="{politika(odtlacky)}">'
        m = CHARSET.search(html)
        if not m:
            sys.exit(f"{p}: chýba <meta charset>, CSP sa nedá vložiť na začiatok hlavičky")
        html = html[: m.end()] + "\n    " + meta + html[m.end():]
        p.write_text(html, encoding="utf-8")
    print(f"CSP doplnená do {len(stranky)} stránok")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "site")

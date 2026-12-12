"""
Pridá k vlastným skriptom, štýlom a modulom nástroja odtlačok obsahu (?v=…).

Prehliadač a GitHub Pages si súbory chvíľu pamätajú. Bez odtlačku sa po
novom nasadení môže stať, že stránka spojí novú verziu jedného súboru so
starou verziou iného (napr. nový app.mjs so starým formaty.mjs). S odtlačkom
má každá verzia vlastnú adresu, takže sa načíta vždy celá jedna verzia.

Spúšťa sa po zostavení webu, pred csp.py.

Použitie: python skripty/verzie.py site
"""
import hashlib
import pathlib
import re
import sys

IMPORT = re.compile(r"""(from\s*|import\s*\(\s*)(["'])\./([\w.-]+\.mjs)\2""")
ODKAZ = re.compile(r"""((?:src|href)=["'])([^"'?#]*?(?:javascripts|stylesheets)/[\w.-]+\.(?:js|css))(["'])""")
SPUSTAC = re.compile(r"""(["'])app\.mjs\1""")


def odtlacok(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:10]


def moduly(adresar: pathlib.Path) -> dict:
    """Prepíše importy v moduloch nástroja; vráti odtlačok každého modulu."""
    hotove = {}

    def spracuj(meno, cesta=()):
        if meno in hotove:
            return hotove[meno]
        if meno in cesta:
            raise SystemExit("Kruhový import: " + " -> ".join(cesta + (meno,)))
        subor = adresar / meno
        text = subor.read_text(encoding="utf-8")

        def nahrad(m):
            v = spracuj(m.group(3), cesta + (meno,))
            return f"{m.group(1)}{m.group(2)}./{m.group(3)}?v={v}{m.group(2)}"

        text = IMPORT.sub(nahrad, text)
        subor.write_text(text, encoding="utf-8")
        hotove[meno] = odtlacok(text.encode("utf-8"))
        return hotove[meno]

    for subor in sorted(adresar.glob("*.mjs")):
        spracuj(subor.name)
    return hotove


def main(site: pathlib.Path):
    nastroj = site / "anonymizator"
    if nastroj.is_dir():
        verzie = moduly(nastroj)
        spustac = site / "javascripts" / "anonymizator.js"
        text = spustac.read_text(encoding="utf-8")
        novy, pocet = SPUSTAC.subn(lambda m: f'{m.group(1)}app.mjs?v={verzie["app.mjs"]}{m.group(1)}', text)
        if pocet != 1:
            raise SystemExit("V anonymizator.js sa nenašiel odkaz na app.mjs")
        spustac.write_text(novy, encoding="utf-8")

    pamat = {}

    def verzia(stranka: pathlib.Path, adresa: str):
        cesta = (stranka.parent / adresa).resolve()
        if cesta not in pamat:
            pamat[cesta] = odtlacok(cesta.read_bytes()) if cesta.is_file() else None
        return pamat[cesta]

    pocet = 0
    for stranka in site.rglob("*.html"):
        text = stranka.read_text(encoding="utf-8")

        def nahrad(m):
            nonlocal pocet
            if "://" in m.group(2):
                return m.group(0)
            v = verzia(stranka, m.group(2))
            if not v:
                return m.group(0)
            pocet += 1
            return f"{m.group(1)}{m.group(2)}?v={v}{m.group(3)}"

        novy = ODKAZ.sub(nahrad, text)
        if novy != text:
            stranka.write_text(novy, encoding="utf-8")
    print(f"Odtlačky doplnené: {pocet} odkazov na skripty a štýly")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "site"))

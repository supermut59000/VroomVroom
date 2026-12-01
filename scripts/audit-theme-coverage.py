#!/usr/bin/env python3
"""Inventaire de couverture du theme : chaque feature, ses controles natifs, ses etats,
et toute couleur qui ne vient pas de docs/palette.md.

Usage : python3 scripts/audit-theme-coverage.py   (depuis la racine du repo)
Sortie : rapport + code 1 si une couleur hors palette est trouvee.
"""
import os
import re
import subprocess
import sys

SRC = "frontend-react/src"
RES = "frontend-react/android/app/src/main/res"
STATE_FILES = ("components", "pages")

PALETTE = set()          # hex autorises (venant de index.css)
native_controls = {}     # fichier -> liste de controles natifs
states = {}              # fichier -> (chargement, erreur, vide)
offenders = []           # (fichier, ligne, raison)

# Derogations documentees dans docs/palette.md : marques imposees, non modifiables.
EXCEPTIONS = {
    ("components/layout/SettingsDialog.tsx", "#003087"),
    ("components/layout/SettingsDialog.tsx", "#0070e0"),
    ("components/layout/SettingsDialog.tsx", "#009cde"),
    ("components/ui/map.tsx", "#4285f4"),
}


def load_palette():
    try:
        with open(f"{SRC}/index.css", encoding="utf8") as handle:
            css = handle.read()
    except OSError as exc:
        sys.exit(f"lecture impossible de {SRC}/index.css : {exc}")
    for hex_value in re.findall(r"#[0-9a-fA-F]{6}", css):
        PALETTE.add(hex_value.lower())


def walk_files():
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in {"node_modules", "assets"}]
        for name in files:
            if name.endswith((".tsx", ".ts")) and ".test." not in name:
                yield os.path.join(root, name)


def scan_sources():
    for path in walk_files():
        try:
            with open(path, encoding="utf8") as handle:
                text = handle.read()
        except OSError:
            continue
        rel = path[len(SRC) + 1 :]
        code = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
        code = re.sub(r"//[^\n]*", "", code)
        native = []
        for kind, pattern in (
            ("input type=date", r'type="date"'),
            ("input type=number", r'type="number"'),
            ("input type=time", r'type="time"'),
            ("<select> natif", r"<select[ >]"),
            ("<datalist>", r"<datalist"),
            ("window.confirm", r"window\.confirm\("),
            ("window.alert", r"window\.alert\("),
            ("window.prompt", r"window\.prompt\("),
        ):
            hits = len(re.findall(pattern, code))
            if hits:
                native.append(f"{kind} x{hits}")
        if native:
            native_controls[rel] = native
        states[rel] = (
            "isLoading" in text or "isPending" in text or "Skeleton" in text,
            "isError" in text or "refetch" in text,
            bool(re.search(r"Aucun|Aucune|Pas encore", text)),
        )
        for n, line in enumerate(text.splitlines(), 1):
            if re.match(r"\s*(//|#)", line):
                continue
            for hex_value in re.findall(r"#[0-9a-fA-F]{6}\b", line):
                if (rel, hex_value.lower()) in EXCEPTIONS:
                    continue
                if hex_value.lower() not in PALETTE:
                    offenders.append((rel, n, f"hex hors palette : {hex_value}"))
            if re.search(r"hsl\(\s*\d", line):
                offenders.append((rel, n, "hsl() en dur"))
            for hue in re.findall(
                r"(?:bg|text|border|ring|fill|stroke)-(?:emerald|green|red|rose|blue|amber|orange|purple|violet|teal|cyan|slate|indigo|yellow|lime)-[0-9]{2,3}",
                line,
            ):
                offenders.append((rel, n, f"teinte Tailwind hors palette : {hue}"))


def scan_android_res():
    if not os.path.isdir(RES):
        return
    for root, _dirs, files in os.walk(RES):
        for name in files:
            path = os.path.join(root, name)
            if name.endswith(".xml"):
                try:
                    with open(path, encoding="utf8") as handle:
                        text = handle.read()
                except OSError:
                    continue
                text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
                for n, line in enumerate(text.splitlines(), 1):
                    for hex_value in re.findall(r"#[0-9a-fA-F]{6}\b", line):
                        if hex_value.lower() not in PALETTE:
                            offenders.append((path, n, f"hex hors palette (ressource Android) : {hex_value}"))
            elif name.endswith(".png") and "splash" in name:
                out = subprocess.run(
                    ["magick", path, "-format", "%c", "histogram:info:-"],
                    capture_output=True,
                    text=True,
                )
                rows = re.findall(r"(\d+):\s+\([^)]*\)\s+#([0-9A-Fa-f]{6})", out.stdout)
                rows.sort(key=lambda r: -int(r[0]))
                for _count, hex_value in rows[:2]:
                    if f"#{hex_value.lower()}" not in PALETTE:
                        offenders.append((path, 0, f"splash hors palette : #{hex_value}"))


def main():
    load_palette()
    scan_sources()
    scan_android_res()

    print(f"couleurs de la palette (index.css) : {len(PALETTE)}")
    print(f"fichiers de fonctionnalites analyses : {len(states)}")
    print()
    print("=== controles natifs utilises (dépendent de color-scheme pour etre themés) ===")
    for rel, kinds in sorted(native_controls.items()):
        print(f"  {rel:52} {', '.join(kinds)}")
    print()
    print("=== etats par feature (chargement / erreur+retry / vide) ===")
    missing = []
    for rel, (load, err, empty) in sorted(states.items()):
        if rel.startswith(STATE_FILES) and "/" in rel and not rel.startswith("ui/"):
            if not (load and err):
                missing.append(rel)
            print(f"  {rel:52} chargement={load!s:5} erreur={err!s:5} vide={empty}")
    print()
    print("features sans chargement OU sans erreur :", len(missing))
    for rel in missing:
        print("  ", rel)
    print()
    print("=== couleurs hors palette ===")
    for rel, n, why in offenders:
        print(f"  {rel}:{n}  {why}")
    print("total hors palette :", len(offenders))
    sys.exit(1 if offenders else 0)


if __name__ == "__main__":
    main()

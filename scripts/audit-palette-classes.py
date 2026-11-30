#!/usr/bin/env python3
"""Contrôle palette : aucune classe de couleur hors palette dans les className React.

Usage : python3 scripts/audit-palette-classes.py [racine_src]   (defaut : frontend-react/src)
Sortie : liste des anomalies + code 1 si != 0. Les exceptions de marque sont dans EXCEPTIONS.
"""
import os
import re
import sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "frontend-react/src"
CSS = "frontend-react/src/index.css"

# Exceptions assumees et documentees (docs/palette.md) : marques imposees, fond cartographique.
EXCEPTIONS = [
    ("components/layout/SettingsDialog.tsx", "text-white"),  # bouton Google Play (degrade Google)
]

HUES = r"(?:emerald|green|red|rose|blue|amber|orange|purple|violet|teal|cyan|slate|indigo)"

try:
    with open(CSS, encoding="utf8") as handle:
        css = handle.read()
except OSError as exc:
    sys.exit(f"lecture impossible de {CSS} : {exc} (a lancer depuis la racine du repo)")
defined = {m.group(1) for m in re.finditer(r"(--[a-z0-9-]+)\s*:", css)}
bad = []

for root, dirs, files in os.walk(SRC):
    dirs[:] = [d for d in dirs if d != "node_modules"]
    for f in files:
        if not f.endswith((".tsx", ".ts")) or ".test." in f:
            continue
        path = os.path.join(root, f)
        try:
            with open(path, encoding="utf8") as handle:
                text = handle.read()
        except OSError:
            continue
        for m in re.finditer(r'className=(["\'])([^"\']*)\1', text):
            line = text[: m.start()].count("\n") + 1
            for cls in m.group(2).split():
                if (path.replace(SRC + "/", ""), cls) in EXCEPTIONS:
                    continue
                if "[" in cls and not re.fullmatch(r"[^\[\]]*(?:\[[^\[\]]*\][^\[\]]*)*", cls):
                    bad.append((path, line, "accolades cassees : " + cls))
                elif "[" in cls and re.search(r"\][A-Za-z0-9]", cls):
                    bad.append((path, line, "caractere colle apres [..] : " + cls))
                for var in re.findall(r"var\((--[a-z0-9-]+)", cls):
                    if var not in defined and var != "--sat":
                        bad.append((path, line, "token palette non defini : " + var))
                if re.fullmatch(r"(?:bg|text|border|ring|fill|stroke|from|to)-" + HUES + r"-[0-9]{2,3}(?:/[0-9]{1,3})?", cls):
                    bad.append((path, line, "teinte hors palette : " + cls))
                if cls in ("text-white", "bg-white", "text-black", "bg-black"):
                    bad.append((path, line, "blanc/noir code en dur : " + cls))
                if "hsl(" in cls:
                    bad.append((path, line, "hsl() en dur : " + cls))

for path, line, why in bad:
    print(f"{path}:{line}  {why}")
print("anomalies:", len(bad))
sys.exit(1 if bad else 0)

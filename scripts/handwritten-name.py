#!/usr/bin/env python3
"""
Cut a handwritten name into one SVG per character, for the home page.

    python3 scripts/handwritten-name.py ~/Downloads/sign.pdf 源嘉杨 yuan jia yang

The PDF is the name written once, left to right, in pen (vector strokes, as
Preview's signature tool or an iPad note saves it). Inkscape converts it to SVG;
this script keeps the black filled path, splits its strokes into as many
characters as are named (by where they sit left to right), and writes
src/assets/name/<name>.svg for each. Every SVG shares one vertical extent, so
the characters keep their written sizes and heights relative to one another.
They fill with currentColor, so the page sets their colour.

Needs Inkscape on the PATH (brew install --cask inkscape). No Python packages.
"""

import re
import subprocess
import sys
import tempfile
from pathlib import Path

NUMBER = r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?"
ARITY = {"m": 2, "l": 2, "c": 6, "z": 0}


def tokens(d):
    for cmd, args in re.findall(r"([MmLlCcZz])([^MmLlCcZz]*)", d):
        yield cmd, [float(n) for n in re.findall(NUMBER, args)]


def subpaths(d):
    """Absolute subpaths, each a list of (command, points), from M/m, L/l, C/c, Z/z data."""
    out, current = [], None
    x = y = sx = sy = 0.0
    for cmd, nums in tokens(d):
        rel, kind = cmd.islower(), cmd.lower()
        if kind not in ARITY:
            raise ValueError(f"unsupported path command {cmd!r}")
        if kind == "z":
            current.append(("Z", []))
            x, y = sx, sy
            continue
        n = ARITY[kind]
        for i in range(0, len(nums), n):
            vals = nums[i : i + n]
            pts = [(vals[j] + (x if rel else 0), vals[j + 1] + (y if rel else 0)) for j in range(0, n, 2)]
            if kind == "m" and i == 0:
                current = [("M", pts)]
                out.append(current)
                sx, sy = pts[0]
            elif kind in ("m", "l"):
                current.append(("L", pts))
            else:
                current.append(("C", pts))
            x, y = pts[-1]
    return out


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    pdf, chars, names = Path(sys.argv[1]).expanduser(), sys.argv[2], sys.argv[3:]
    if len(chars) != len(names):
        sys.exit("Give one name per character.")

    with tempfile.TemporaryDirectory() as tmp:
        svg = Path(tmp) / "name.svg"
        subprocess.run(
            ["inkscape", str(pdf), "--export-type=svg", "--export-plain-svg", f"--export-filename={svg}"],
            check=True,
            capture_output=True,
        )
        text = svg.read_text()

    # The writing: the longest path filled in black (the rest is the page).
    paths = re.findall(r"<path\b[^>]*>", text)
    ink = max((p for p in paths if "fill:#000000" in p), key=len)
    d = re.search(r'\sd="([^"]*)"', ink).group(1)
    a, b, c, e_, f, g = map(float, re.search(r'transform="matrix\(([^)]*)\)"', ink).group(1).split(","))

    def place(pt):
        return (a * pt[0] + c * pt[1] + f, b * pt[0] + e_ * pt[1] + g)

    strokes = []
    for sub in subpaths(d):
        sub = [(cmd, [place(p) for p in pts]) for cmd, pts in sub]
        xs = [p[0] for _, pts in sub for p in pts]
        ys = [p[1] for _, pts in sub for p in pts]
        strokes.append({"sub": sub, "x0": min(xs), "x1": max(xs), "y0": min(ys), "y1": max(ys)})

    # Group strokes that overlap left to right, then merge the closest
    # neighbours until there is one group per character.
    strokes.sort(key=lambda s: s["x0"])
    groups = []
    for s in strokes:
        if groups and s["x0"] <= groups[-1]["x1"]:
            groups[-1]["strokes"].append(s)
            groups[-1]["x1"] = max(groups[-1]["x1"], s["x1"])
        else:
            groups.append({"strokes": [s], "x0": s["x0"], "x1": s["x1"]})
    while len(groups) > len(chars):
        i = min(range(len(groups) - 1), key=lambda k: groups[k + 1]["x0"] - groups[k]["x1"])
        groups[i]["strokes"] += groups[i + 1]["strokes"]
        groups[i]["x1"] = max(groups[i]["x1"], groups[i + 1]["x1"])
        del groups[i + 1]
    if len(groups) != len(chars):
        sys.exit(f"Found {len(groups)} separate marks for {len(chars)} characters.")

    pad = 2.0
    top = min(s["y0"] for s in strokes) - pad
    height = max(s["y1"] for s in strokes) + pad - top
    out = Path(__file__).resolve().parent.parent / "src/assets/name"
    out.mkdir(parents=True, exist_ok=True)
    for char, name, group in zip(chars, names, groups):
        left = group["x0"] - pad
        width = group["x1"] + pad - left
        parts = []
        for s in group["strokes"]:
            for cmd, pts in s["sub"]:
                parts.append(cmd + " ".join(f"{p[0] - left:.2f} {p[1] - top:.2f}" for p in pts))
        path = " ".join(parts)
        (out / f"{name}.svg").write_text(
            # No <title>: the page shows the characters as decoration under the
            # English name and reads the Chinese name from a visually hidden line.
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.2f} {height:.2f}" fill="currentColor">'
            f'<path d="{path}"/></svg>\n'
        )
        print(f"{char} → src/assets/name/{name}.svg  ({len(group['strokes'])} strokes, {width:.0f} × {height:.0f})")


if __name__ == "__main__":
    main()

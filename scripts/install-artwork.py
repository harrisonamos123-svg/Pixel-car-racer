#!/usr/bin/env python3
"""Recover the supplied artwork archive from its damaged base64 source files."""
from pathlib import Path
import base64, binascii, io, re, string, zipfile

alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
sources = []
for name in ("assets/repo-assets.zip.b64", "assets/artwork-package.zip.b64"):
    p = Path(name)
    if p.exists():
        sources.append((name, re.sub(r"\s+", "", p.read_text(encoding="ascii"))))
p1, p2 = Path("assets/artwork-part1.b64"), Path("assets/artwork-part2.b64")
if p1.exists() and p2.exists():
    sources.append(("artwork-part1+part2", re.sub(r"\s+", "", p1.read_text(encoding="ascii")) +
                    re.sub(r"\s+", "", p2.read_text(encoding="ascii"))))

required = {
    "backgrounds/drag-strip.png", "backgrounds/dashboard-shell.png", "backgrounds/garage-bay.png",
    "cars/asia-turquoise-coupe.png", "cars/europe-silver-coupe.png", "cars/north-america-muscle.png",
    "wheels/multi-spoke-alloy.png", "effects/shift-leds.png", "effects/christmas-tree.png",
    "effects/gauge-needle.png", "effects/exhaust-flame.png"
}

def validate(candidate):
    try:
        blob = base64.b64decode(candidate, validate=True)
        if not blob.startswith(b"PK") or b"PK\x05\x06" not in blob[-128:]:
            return None
        with zipfile.ZipFile(io.BytesIO(blob)) as zf:
            names = zf.namelist()
            normalized = {n.lstrip("./") for n in names}
            if not required.issubset(normalized):
                return None
            if zf.testzip() is not None:
                return None
            return blob, names
    except Exception:
        return None

def repair_one(source):
    # First accept an already-valid archive.
    if len(source) % 4 == 0:
        result = validate(source)
        if result:
            return result, "unchanged"
    # The first archive is one character too long: test each single deletion.
    if len(source) % 4 == 1:
        for i in range(len(source)):
            result = validate(source[:i] + source[i+1:])
            if result:
                return result, f"deleted character at {i}"
    # The split archive is one character short: test each base64 insertion.
    if len(source) % 4 == 3:
        for i in range(len(source) + 1):
            left, right = source[:i], source[i:]
            for ch in alphabet:
                result = validate(left + ch + right)
                if result:
                    return result, f"inserted {ch!r} at {i}"
    return None

recovered = None
for name, source in sources:
    print(f"Checking {name}: {len(source)} base64 characters (mod 4 = {len(source)%4})", flush=True)
    recovered = repair_one(source)
    if recovered:
        (blob, names), repair = recovered
        print(f"Recovered {name}: {len(blob)} bytes; {repair}; {len(names)} ZIP members", flush=True)
        break

if not recovered:
    raise SystemExit("No supplied archive could be repaired with a single base64-character correction")

with zipfile.ZipFile(io.BytesIO(blob)) as zf:
    installed = 0
    for name in names:
        clean = name.lstrip("./")
        if clean not in required:
            continue
        if not clean.startswith(("backgrounds/", "cars/", "wheels/", "effects/")) or ".." in Path(clean).parts:
            raise SystemExit("Unsafe archive path: " + name)
        data = zf.read(name)
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise SystemExit("Invalid PNG payload: " + clean)
        out = Path("assets") / clean
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)
        installed += 1
        print(f"Installed {out} ({len(data)} bytes)", flush=True)
if installed != len(required):
    raise SystemExit(f"Expected {len(required)} PNGs, installed {installed}")
print("All 11 PNG artwork assets installed and CRC-verified.", flush=True)

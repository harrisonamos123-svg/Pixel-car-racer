#!/usr/bin/env python3
"""Recover and install the artwork ZIP whose base64 text has one stray character."""
from pathlib import Path
import base64, binascii, io, re, zipfile

source = Path("assets/repo-assets.zip.b64")
if not source.exists():
    raise SystemExit("Missing assets/repo-assets.zip.b64")
raw = re.sub(r"\s+", "", source.read_text(encoding="ascii"))
candidates = []
if len(raw) % 4 == 0:
    candidates.append((None, raw))
elif len(raw) % 4 == 1:
    candidates.extend((i, raw[:i] + raw[i+1:]) for i in range(len(raw)))
else:
    raise SystemExit(f"Unexpected base64 length {len(raw)} (mod 4 = {len(raw)%4})")

valid = None
for removed_at, candidate in candidates:
    try:
        blob = base64.b64decode(candidate, validate=True)
        with zipfile.ZipFile(io.BytesIO(blob)) as zf:
            names = zf.namelist()
            if len(names) < 11 or not any(n.endswith("drag-strip.png") for n in names):
                continue
            if zf.testzip() is not None:
                continue
            valid = (blob, names, removed_at)
            break
    except (binascii.Error, zipfile.BadZipFile, EOFError):
        continue

if valid is None:
    raise SystemExit("Could not recover a CRC-valid artwork ZIP by correcting one base64 character")

blob, names, removed_at = valid
print(f"Recovered archive: {len(blob)} bytes; corrected character at offset {removed_at}; {len(names)} members")
required = {
    "backgrounds/drag-strip.png", "backgrounds/dashboard-shell.png", "backgrounds/garage-bay.png",
    "cars/asia-turquoise-coupe.png", "cars/europe-silver-coupe.png", "cars/north-america-muscle.png",
    "wheels/multi-spoke-alloy.png", "effects/shift-leds.png", "effects/christmas-tree.png",
    "effects/gauge-needle.png", "effects/exhaust-flame.png"
}
normalized = {n.lstrip("./") for n in names}
missing = required - normalized
if missing:
    raise SystemExit("Archive is valid but missing expected artwork: " + ", ".join(sorted(missing)))
with zipfile.ZipFile(io.BytesIO(blob)) as zf:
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
        print(f"Installed {out} ({len(data)} bytes)")
print("All 11 PNG artwork assets installed and CRC-verified.")

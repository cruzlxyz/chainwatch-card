#!/usr/bin/env python3
"""
Local preflight for a HACS plugin repository.

Mirrors the checks HACS itself runs (hacs/action + the manifest schema in
hacs/integration), so problems are caught before pushing.

Usage:  python scripts/preflight.py
Exit code 0 = ready to push, 1 = blocking issue.
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Exactly the keys HACS accepts (vol.PREVENT_EXTRA — anything else fails).
ALLOWED_MANIFEST_KEYS = {
    "content_in_root",
    "country",
    "filename",
    "hacs",
    "hide_default_branch",
    "homeassistant",
    "persistent_directory",
    "render_readme",
    "zip_release",
    "name",
}

results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "", blocking: bool = True) -> None:
    results.append((name, ok, detail))
    if not ok and blocking:
        results.append(("", False, "BLOCKING"))


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8", errors="replace")


def main() -> int:
    # ---------------------------------------------------------------- manifest
    manifest_path = ROOT / "hacs.json"
    manifest: dict = {}
    if not manifest_path.exists():
        check("hacs.json exists", False, "missing at repository root")
    else:
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            check("hacs.json is valid JSON", True)
        except json.JSONDecodeError as err:
            check("hacs.json is valid JSON", False, str(err))

    if manifest:
        unknown = set(manifest) - ALLOWED_MANIFEST_KEYS
        check("hacs.json keys allowed by HACS", not unknown, f"unknown: {sorted(unknown)}" if unknown else "")
        check("hacs.json has `name`", isinstance(manifest.get("name"), str) and bool(manifest.get("name")))
        filename = manifest.get("filename")
        check("hacs.json has `filename` (plugin needs it)", isinstance(filename, str) and filename.endswith(".js"))
        if isinstance(filename, str):
            bundle = ROOT / filename
            check(f"`{filename}` exists at repo root", bundle.exists())
            if bundle.exists():
                js = bundle.read_text(encoding="utf-8", errors="replace")
                check("bundle defines the custom element", "customElements.define" in js)
                check("bundle is a single ES module (has export/import)", "export" in js or "import" in js)
                size_kb = bundle.stat().st_size / 1024
                check("bundle size sane (< 250 kB)", size_kb < 250, f"{size_kb:.1f} kB")
                check("bundle has no sourcemap reference", "sourceMappingURL" not in js)
        if "homeassistant" in manifest:
            check(
                "`homeassistant` looks like a version",
                bool(re.fullmatch(r"\d{4}\.\d{1,2}(\.\d+)?(b\d+)?", str(manifest["homeassistant"]))),
                str(manifest["homeassistant"]),
            )

    # ------------------------------------------------------------------- readme
    readme = ROOT / "README.md"
    check("README.md exists", readme.exists())
    if readme.exists():
        text = readme.read_text(encoding="utf-8", errors="replace")
        images = re.findall(r"!\[[^\]]*\]\(([^)]+)\)|<img[^>]+src=[\"']([^\"']+)[\"']", text)
        flat = [a or b for a, b in images]
        check("README contains an image (HACS `images` check)", bool(flat), f"{len(flat)} found")
        missing = [p for p in flat if not p.startswith("http") and not (ROOT / p).exists()]
        check("README images resolve locally", not missing, f"missing: {missing}" if missing else "")
        check("README has install instructions", "install" in text.lower())
        check("README documents the card type", "custom:chainwatch-card" in text)

    # ------------------------------------------------------------------ license
    lic = next((ROOT / n for n in ("LICENSE", "LICENSE.md", "LICENSE.txt") if (ROOT / n).exists()), None)
    check("LICENSE present at root", lic is not None)
    if lic:
        body = lic.read_text(encoding="utf-8", errors="replace")
        check("license is OSI-approved (MIT)", "MIT License" in body and "Permission is hereby granted" in body)

    # ------------------------------------------------------------------ package
    pkg = ROOT / "package.json"
    check("package.json exists", pkg.exists())
    if pkg.exists():
        data = json.loads(pkg.read_text(encoding="utf-8"))
        check("package.json has a name", bool(data.get("name")))
        scripts = data.get("scripts", {})
        check("build runs a type check", "tsc" in str(scripts.get("build", "")))

    # ----------------------------------------------------------------- workflow
    wf = ROOT / ".github/workflows/validate.yml"
    check("CI workflow exists", wf.exists())
    if wf.exists():
        y = wf.read_text(encoding="utf-8", errors="replace")
        check("CI runs hacs/action", "hacs/action" in y)
        check("CI category is plugin", re.search(r"category:\s*[\"']?plugin", y) is not None)
        check("CI fails on a stale bundle", "git diff --exit-code" in y)

    # -------------------------------------------------------------- repo hygiene
    ignored = {".git", "node_modules", ".vite"}
    big = []
    total = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in ignored]
        for f in filenames:
            p = Path(dirpath) / f
            size = p.stat().st_size
            total += size
            if size > 5 * 1024 * 1024:
                big.append((str(p.relative_to(ROOT)), size))
    check("no file larger than 5 MB", not big, str(big) if big else "")
    check("repository under 20 MB", total < 20 * 1024 * 1024, f"{total / 1024 / 1024:.1f} MB")
    check("no .env committed", not any(p.name == ".env" for p in ROOT.rglob(".env")))

    # ------------------------------------------------------------------ summary
    width = max(len(n) for n, _, _ in results if n) if results else 10
    failures = []
    print("HACS preflight — local checks\n")
    for name, ok, detail, *_ in [(r[0], r[1], r[2]) for r in results if r[0]]:
        mark = "PASS" if ok else "FAIL"
        print(f"  [{mark}] {name.ljust(width)}  {detail}")
        if not ok:
            failures.append(name)

    print()
    if failures:
        print(f"{len(failures)} blocking issue(s): {', '.join(failures)}")
        print("\nRepository-level checks that only GitHub can answer (after push):")
    else:
        print("All local checks passed.")
        print("\nStill to do on GitHub:")
    for line in (
        "  · repository description set",
        "  · topics set (home-assistant, hacs, lovelace, crypto)",
        "  · issues enabled",
        "  · license detected by GitHub (MIT)",
        "  · release published (v1.0.0) with the bundle attached",
        "  · hacs/action green",
    ):
        print(line)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())

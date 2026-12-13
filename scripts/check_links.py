#!/usr/bin/env python3
"""Customer-safe structural, link, security, CSV, PPTX, and JS syntax check for ge-workshop."""
import csv
import json
import os
import re
import subprocess
import sys
import urllib.parse
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORBIDDEN_XML_MARKERS = (
    "proprietary & confidential",
    "proprietary &amp; confidential",
    "strictly confidential",
    "internal only",
)


def docsify_slugify(text: str) -> str:
    """Approximate Docsify v4 slugify including leading underscore for numeric headings."""
    s = re.sub(r"<[^>]+>", "", text).strip().lower()
    s = re.sub(r"[^\w\u3131-\u318e\uac00-\ud7a3\s-]", "", s)
    s = re.sub(r"\s+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    if s and s[0].isdigit():
        s = "_" + s
    return s


def load_workshop_config() -> dict:
    out = subprocess.check_output(
        ["node", "-e", "console.log(JSON.stringify(require('./workshop.config.js')))"],
        cwd=ROOT,
        text=True,
    )
    return json.loads(out)


def check_js_syntax(errors: list):
    for rel in ["workshop.config.js", "assets/js/portal.js"]:
        p = os.path.join(ROOT, rel)
        res = subprocess.run(["node", "--check", p], capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f"JS syntax error in {rel}: {res.stderr.strip()}")


def check_links_and_anchors(cfg: dict, errors: list):
    md_files = sorted(f for f in os.listdir(ROOT) if f.endswith(".md"))
    headings_by_route = {}
    referenced_imgs = set()

    for mf in md_files:
        route = mf[:-3]
        txt = open(os.path.join(ROOT, mf), encoding="utf-8").read()
        slugs = set()
        for line in txt.splitlines():
            m = re.match(r"^(#{1,6})\s+(.+)$", line)
            if m:
                slugs.add(docsify_slugify(m.group(2)))
        headings_by_route[route] = slugs

    for t in cfg["tracks"]:
        p = os.path.join(ROOT, t["file"])
        if not os.path.exists(p):
            errors.append(f"Missing track markdown: {t['file']}")
            continue
        txt = open(p, encoding="utf-8").read()
        level = 3 if t.get("checkpointSelector") == "h3" else 2
        prefix = "#" * level + " "
        in_fence = False
        count = 0
        for line in txt.splitlines():
            if line.strip().startswith("```"):
                in_fence = not in_fence
                continue
            if not in_fence and line.startswith(prefix) and not line.startswith(prefix + "#"):
                count += 1
        if count != t["checkpoints"]:
            errors.append(
                f"Checkpoint mismatch in {t['file']}: config={t['checkpoints']}, actual {t.get('checkpointSelector')}={count}"
            )

    html_files = sorted(f for f in os.listdir(ROOT) if f.endswith(".html"))
    for rel in md_files + html_files:
        txt = open(os.path.join(ROOT, rel), encoding="utf-8").read()
        is_md = rel.endswith(".md")
        scan_txt = re.sub(r"```.*?```", "", txt, flags=re.S) if is_md else txt

        if is_md:
            for is_img, _label, target in re.findall(r"(!?)\[([^\]]*)\]\(([^)\n]+)\)", scan_txt):
                raw_target = target.strip().split()[0]
                if " " in target.strip() and ":ignore" not in target and not target.strip().startswith(("http://", "https://")):
                    errors.append(f"Unencoded space in markdown link ({rel}): {target}")
                if not is_img and (raw_target.startswith(("./samples/", "samples/")) or raw_target.endswith(".html")):
                    if ":ignore" not in target:
                        errors.append(f"Markdown link to static file without :ignore ({rel}): {raw_target}")
                validate_target(rel, raw_target, is_md, headings_by_route, referenced_imgs, errors)

        for _attr, val in re.findall(r'(src|href)=["\']([^"\']+)["\']', scan_txt):
            validate_target(rel, val.strip(), is_md, headings_by_route, referenced_imgs, errors)

    img_dir = os.path.join(ROOT, "img")
    if os.path.isdir(img_dir):
        disk_imgs = {f for f in os.listdir(img_dir) if not f.startswith(".")}
        orphans = sorted(disk_imgs - referenced_imgs)
        if orphans:
            errors.append(f"Unreferenced orphan images in img/ ({len(orphans)}): {orphans[:10]}")
        for f in sorted(disk_imgs):
            sz = os.path.getsize(os.path.join(img_dir, f))
            if sz >= 2 * 1024 * 1024:
                errors.append(f"Image exceeds 2MB: img/{f} ({sz} bytes)")


def validate_target(rel: str, target: str, is_md: bool, headings_by_route: dict, referenced_imgs: set, errors: list):
    if not target:
        return
    lower = target.lower()
    if lower.startswith("javascript:"):
        errors.append(f"Forbidden javascript: URI ({rel}): {target}")
        return
    if lower.startswith("data:"):
        if not is_md and lower.startswith("data:image/svg+xml"):
            return
        errors.append(f"Disallowed data: URI ({rel}): {target[:64]}")
        return
    if lower.startswith(("http://", "https://", "mailto:")):
        return
    if target.startswith("/"):
        errors.append(f"Root-absolute path forbidden for subpath hosting ({rel}): {target}")
        return
    if target.startswith("#"):
        if is_md and not target.startswith("#/"):
            errors.append(f"Raw #fragment breaks Docsify routing ({rel}): {target}")
            return
        if not is_md and not target.startswith("#/"):
            errors.append(f"Non-route #fragment in HTML ({rel}): {target}")
            return
        m = re.match(r"^#/([^?]+)(?:\?id=(.+))?$", target)
        if m:
            route = m.group(1).replace(".md", "")
            anchor = urllib.parse.unquote(m.group(2)) if m.group(2) else None
            if route and route not in headings_by_route and not os.path.exists(os.path.join(ROOT, route + ".md")):
                errors.append(f"Broken internal Docsify route ({rel}): {target}")
            elif anchor and route in headings_by_route and anchor not in headings_by_route[route]:
                errors.append(
                    f"Broken Docsify anchor ({rel}): {target} (available sample: {sorted(headings_by_route[route])[:5]})"
                )
        return

    clean = urllib.parse.unquote(target.split("#")[0].split("?")[0])
    if " " in target.split("#")[0]:
        errors.append(f"Unencoded space in URL ({rel}): {target}")
    resolved = os.path.realpath(os.path.join(ROOT, clean))
    real_root = os.path.realpath(ROOT)
    if os.path.commonpath([real_root, resolved]) != real_root:
        errors.append(f"Relative path escapes repository root ({rel}): {target}")
        return
    if not os.path.exists(resolved):
        errors.append(f"Broken relative asset path ({rel}): {target} -> {resolved}")
    else:
        rel_out = os.path.relpath(resolved, real_root)
        if rel_out.startswith("img/"):
            referenced_imgs.add(os.path.basename(rel_out))


def check_samples_and_csv(errors: list):
    csv_path = os.path.join(ROOT, "samples/builder/04_agy_nexttech_business_data.csv")
    if not os.path.exists(csv_path):
        errors.append("Missing 04_agy_nexttech_business_data.csv")
    else:
        raw = open(csv_path, "rb").read(3)
        if raw != b"\xef\xbb\xbf":
            errors.append("CSV missing UTF-8 BOM (utf-8-sig)")
        rows = 0
        missing = 0
        zero_rev = 0
        with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
            r = csv.DictReader(f)
            for row in r:
                rows += 1
                if not row.get("nextos_satisfaction_score", "").strip():
                    missing += 1
                if float(row.get("revenue_krw", 0)) == 0:
                    zero_rev += 1
        if (rows, missing, zero_rev) != (920, 23, 18):
            errors.append(f"CSV invariant broken: expected (920, 23, 18), got ({rows}, {missing}, {zero_rev})")

    zip_pairs = [
        ("samples/builder", "samples/workshop_builder_kit.zip"),
        ("samples/adk_custom_agents", "samples/adk_custom_agents.zip"),
    ]
    for src_rel, zip_rel in zip_pairs:
        src_dir = os.path.join(ROOT, src_rel)
        kit_zip = os.path.join(ROOT, zip_rel)
        if os.path.exists(kit_zip) and os.path.isdir(src_dir):
            expected = sorted(fn for fn in os.listdir(src_dir) if not fn.startswith(".") and fn != "__pycache__")
            with zipfile.ZipFile(kit_zip) as z:
                actual = sorted(z.namelist())
            if actual != expected:
                errors.append(f"{zip_rel} out of sync: {actual} != {expected}")

    for dirpath, _, filenames in os.walk(os.path.join(ROOT, "samples")):
        for fn in filenames:
            fp = os.path.join(dirpath, fn)
            if fn.endswith(".zip"):
                with zipfile.ZipFile(fp) as z:
                    for n in z.namelist():
                        if "__MACOSX" in n or ".DS_Store" in n:
                            errors.append(f"ZIP contains macOS junk: {fn} -> {n}")
            elif fn.endswith((".pptx", ".xlsx")):
                with zipfile.ZipFile(fp) as z:
                    for n in z.namelist():
                        if not n.endswith(".xml"):
                            continue
                        text = z.read(n).decode("utf-8", errors="ignore").lower()
                        for marker in FORBIDDEN_XML_MARKERS:
                            if marker in text:
                                errors.append(f"Confidential marker '{marker}' found in {fn}:{n}")
                                break


def main() -> int:
    errors = []
    check_js_syntax(errors)
    cfg = load_workshop_config()
    check_links_and_anchors(cfg, errors)
    check_samples_and_csv(errors)

    if errors:
        print(f"FAILED ({len(errors)} issues):")
        for e in errors:
            print(" -", e)
        return 1
    print("OK: All structural, link, security, checkpoint, CSV, Office XML, ZIP, and JS syntax checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

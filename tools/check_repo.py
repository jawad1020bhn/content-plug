#!/usr/bin/env python3
"""Check the catalog and retained publishing packages without rendering or network access."""
import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPORT = re.compile(r'quran-(?P<slug>[^/]+)_en_1080x1920_(?P<version>v\d+)\.mp4')
REQUIRED = {'caption', 'credits', 'poster'}


def validate(root: Path) -> tuple[list[str], int]:
    errors = []
    outputs = {p.name: p for p in (root / 'outputs').glob('*.mp4')}
    catalog = (root / 'docs/CATALOG.md').read_text()
    delivered = re.search(r'^## Delivered\s*\n(.*?)(?=^## |\Z)', catalog, re.M | re.S)
    listed = Counter(re.findall(r'`([^`]+\.mp4)`', delivered[1])) if delivered else Counter()
    for name in sorted(set(outputs) | set(listed)):
        if name not in outputs or listed[name] != 1:
            errors.append(f'Catalog/output mismatch: {name} (catalog rows: {listed[name]})')

    slugs = set()
    expected_manifests = set()
    for name, file in sorted(outputs.items()):
        match = EXPORT.fullmatch(name)
        if not match:
            errors.append(f'Invalid export filename: {name}')
            continue
        slug, version = match.group('slug', 'version')
        if slug in slugs or (slug.startswith('015_') and version != 'v2'):
            errors.append(f'Unexpected retained version: {name}')
        slugs.add(slug)
        if not (root / 'assets/quran' / slug / 'SOURCE.md').is_file():
            errors.append(f'Missing source notes for {slug}')
        manifest = root / 'metadata' / slug / 'post.json'
        expected_manifests.add(manifest)
        try:
            post = json.loads(manifest.read_text())
            if not isinstance(post, dict):
                raise ValueError('expected a JSON object')
        except (OSError, ValueError) as exc:
            errors.append(f'{manifest.relative_to(root)}: {exc}')
            continue
        rel = file.relative_to(root).as_posix()
        with file.open('rb') as video:
            digest = hashlib.file_digest(video, 'sha256').hexdigest()
        for key, expected in {'file': rel, 'version': version, 'bytes': file.stat().st_size, 'sha256': digest}.items():
            if post.get(key) != expected:
                errors.append(f'{slug}: incorrect {key} in post.json')
        rows = [row for row in delivered[1].splitlines() if f'`{name}`' in row] if delivered else []
        if len(rows) == 1 and f'`{digest[:12]}`' not in rows[0]:
            errors.append(f'{name}: catalog checksum mismatch')
        attachments = post.get('attachments')
        if not isinstance(attachments, dict) or not REQUIRED.issubset(attachments) or not {'qa_image', 'qa_report'}.intersection(attachments):
            errors.append(f'{slug}: missing caption, credits, poster, or QA attachment')
        if isinstance(attachments, dict):
            for key, path in attachments.items():
                if not isinstance(path, str) or not path or Path(path).name != path or not (manifest.parent / path).is_file():
                    errors.append(f'{slug}: missing or invalid {key} attachment: {path!r}')
    for stray in sorted(set((root / 'metadata').glob('*/post*.json')) - expected_manifests):
        errors.append(f'Unexpected manifest: {stray.relative_to(root)}')
    return errors, len(outputs)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT, help='Repository root (defaults to this checkout)')
    args = parser.parse_args()
    errors, count = validate(args.root.resolve())
    if errors:
        print('\n'.join(errors))
        return 1
    print(f'Validated {count} exports, checksums, catalog rows, source notes, and posting packages.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

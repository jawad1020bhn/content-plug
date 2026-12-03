#!/usr/bin/env python3
"""Extract a privately obtained MotionSmith ZIP into the local plug-in directory."""
import argparse
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from zipfile import ZipFile


def install(archive: Path) -> None:
    base = Path(__file__).resolve().parent
    folder = 'motionsmith-extract'
    destination = base / folder
    if destination.exists():
        raise SystemExit(f'Move {destination} aside before replacing it.')
    with ZipFile(archive) as bundle, TemporaryDirectory(prefix='.install-motionsmith.', dir=base) as tmp:
        entries = bundle.infolist()
        for entry in entries:
            path = PurePosixPath(entry.filename)
            if path.is_absolute() or '..' in path.parts or not path.parts or path.parts[0] != folder:
                raise SystemExit(f'Unexpected MotionSmith archive member: {entry.filename!r}')
        # Extraction checks each file against the ZIP's stored CRC.
        bundle.extractall(tmp, entries)
        source = Path(tmp) / folder
        expected = ['engine/bundle/LICENSE.md']
        expected += [f'engine/bundle/templates/render/{name}' for name in ('render.js', 'main.js', 'gpu.js', 'index.html')]
        if not all((source / path).is_file() for path in expected):
            raise SystemExit('Archive lacks the MotionSmith license or Framewright renderer files.')
        source.rename(destination)
    print(f'Installed private MotionSmith files in {destination}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path, help='Path to your private MotionSmith ZIP')
    install(parser.parse_args().archive)

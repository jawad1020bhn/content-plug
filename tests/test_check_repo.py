import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from tools.check_repo import validate


class RepoIntegrityTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        slug = '015_example_reciter'
        self.name = f'quran-{slug}_en_1080x1920_v2.mp4'
        self.video = self.root / 'outputs' / self.name
        self.video.parent.mkdir()
        self.video.write_bytes(b'fixture')
        digest = hashlib.sha256(b'fixture').hexdigest()
        self.catalog = self.root / 'docs/CATALOG.md'
        self.catalog.parent.mkdir()
        self.row = f'| 015 | `{self.name}` | `{digest[:12]}` |\n'
        self.catalog.write_text(f'## Delivered\n\n{self.row}\n## Other\n')
        source = self.root / 'assets/quran' / slug
        source.mkdir(parents=True)
        (source / 'SOURCE.md').write_text('Source notes')
        self.manifest = self.root / 'metadata' / slug / 'post.json'
        self.manifest.parent.mkdir(parents=True)
        attachments = {'caption': 'caption.txt', 'credits': 'credits.txt',
                       'poster': 'poster.png', 'qa_report': 'qa.json'}
        for filename in attachments.values():
            (self.manifest.parent / filename).touch()
        self.manifest.write_text(json.dumps({'file': f'outputs/{self.name}', 'version': 'v2',
                                             'bytes': 7, 'sha256': digest, 'attachments': attachments}))

    def test_complete_delivery(self):
        self.assertEqual(validate(self.root), ([], 1))

    def test_missing_credits(self):
        (self.manifest.parent / 'credits.txt').unlink()
        self.assertIn('missing or invalid credits attachment', '\n'.join(validate(self.root)[0]))

    def test_modified_export(self):
        self.video.write_bytes(b'changed')
        errors, _ = validate(self.root)
        self.assertIn('incorrect sha256', '\n'.join(errors))
        self.assertIn('catalog checksum mismatch', '\n'.join(errors))

    def test_duplicate_catalog_entry(self):
        self.catalog.write_text(f'## Delivered\n\n{self.row}{self.row}')
        self.assertIn('catalog rows: 2', '\n'.join(validate(self.root)[0]))

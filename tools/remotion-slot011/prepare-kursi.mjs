import {copyFileSync, mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const project = new URL('./', import.meta.url);
const root = new URL('../../', project);
const publicDir = new URL('public/', project);
mkdirSync(publicDir, {recursive: true});
for (const font of ['UthmanicHafs1Ver18.ttf', 'Amiri-Regular.ttf', 'CormorantGaramond-wght.ttf']) {
  copyFileSync(new URL(`clip-desk/skills/quran-subtitles/fonts/${font}`, root), new URL(font, publicDir));
}
const py = process.env.PYTHON || fileURLToPath(new URL('.venv/bin/python', root));
const run = (script, ...args) => {
  const r = spawnSync(py, [fileURLToPath(new URL(script, project)), ...args], {stdio: 'inherit'});
  if (r.error) throw r.error;
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run('prep_source.py');
run('master_kursi.py', '--source', fileURLToPath(new URL('jobs/013_al-baqarah_2-255_ali-jaber/recitation_clean.wav', root)));
run('envelope_kursi.py');
const edit = spawnSync(process.execPath, [fileURLToPath(new URL('build-kursi-edit.mjs', project))], {stdio: 'inherit'});
if (edit.status !== 0) process.exit(edit.status ?? 1);

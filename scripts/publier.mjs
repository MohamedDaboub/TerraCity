import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const version = process.argv[2];
if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version ?? ''))
  throw Error('Exemple : npm run publier -- 0.8.1');
const current = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
if (version.localeCompare(current, 'en', { numeric: true }) < 0)
  throw Error('Version antérieure à celle du projet.');
if (git('status', '--porcelain'))
  throw Error('Enregistrez les modifications du jeu dans un commit avant de publier.');
git('fetch', 'origin', 'main');
git('merge-base', '--is-ancestor', 'FETCH_HEAD', 'HEAD');
if (version !== current) {
  execFileSync(
    process.execPath,
    [process.env.npm_execpath, 'version', version, '--no-git-tag-version', '--ignore-scripts'],
    { stdio: 'inherit' },
  );
  git('add', '--', 'package.json', 'package-lock.json');
  git('commit', '-m', 'TerraCity Stable ' + version);
}
execFileSync('git', ['push', 'origin', 'HEAD:main'], { stdio: 'inherit' });

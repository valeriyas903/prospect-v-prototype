import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(root, 'dist');
const files = [
  'index.html',
  'projects.html',
  'team.html',
  'vacancies.html',
  'offices.html',
  'news.html',
  'styles.css',
  'shared-shell.css',
  'vacancies.css',
  'news-page.css',
  'site.js',
  'news-page.js',
];
const directories = ['assets', 'fonts'];

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
files.forEach(file => copyFileSync(resolve(root, file), resolve(output, file)));
directories.forEach(directory => cpSync(resolve(root, directory), resolve(output, directory), { recursive: true }));
console.log(`Static build ready: ${output}`);

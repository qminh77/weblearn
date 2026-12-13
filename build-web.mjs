import { copyFile } from 'node:fs/promises';

await Promise.all([
  ...['index.html', 'study.css', 'study-data.js'].map((name) => copyFile(name, 'dist/' + name)),
  copyFile('dist/study.js', 'study.js'),
]);

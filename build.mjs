import { annotate } from './trace.mjs';
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { files, lessons } from './curriculum.mjs';
import { specific, links } from './annotations.mjs';
import { seatWalkthrough } from './seat-walkthrough.mjs';
import { addGuides } from './logic.mjs';
import { explainDecisions } from './decisions.mjs';
import { includeSources, completeGuides } from './guides.mjs';
import { loadTeam } from './team.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = process.argv[2] ? resolve(process.argv[2]) : resolve(here, '../project');
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
const revision = git('rev-parse', '--verify', '53e19c1^{commit}').trim();
const read = (path) => git('show', revision + ':' + path).replace(/\n$/, '');
const members = loadTeam({ read, files, lessons });

const guides = { 'UC-DV-001': seatWalkthrough, ...addGuides(files, lessons, specific) };

function sourceRanges(scope, max) {
  if (!scope) return [[1, max]];
  return scope.split(',').map((part) => {
    const [first, last] = part.split('-').map(Number);
    return [first, last ?? first];
  });
}

includeSources(files);
const mappedFiles = Object.fromEntries(Object.entries(files).map(([id, file]) => {
  const source = read(file.path).split('\n');
  const ranges = sourceRanges(file.scope, source.length);
  if (!file.notes.every((note, index) => note.start > (file.notes[index - 1]?.start ?? 0) && note.start <= source.length && note.meaning)) {
    throw new Error('Mốc bài đọc không hợp lệ: ' + id + ' (' + source.length + ' dòng)');
  }
  const groups = ranges.map(([first, last]) => {
    if (first < 1 || last > source.length || last < first) throw new Error('Khoảng dòng không hợp lệ: ' + id);
    return Array.from({ length: last - first + 1 }, (_, index) => {
      const number = first + index;
      const text = source[number - 1];
      const block = file.notes.findLastIndex((note) => note.start <= number);
      if (block < 0) throw new Error('Thiếu đoạn giải thích: ' + id + ':' + number);
      const detail = specific[id]?.[number];
      const note = file.notes[block];
      return { number, text, block, explanation: detail ?? (number === note.start ? note.meaning : ''), detailed: Boolean(detail || number === note.start) };
    });
  });
  return [id, { ...file, groups, links: links[id] ?? {}, total: source.length }];
}));

completeGuides(lessons, mappedFiles, guides);
explainDecisions(mappedFiles, lessons, guides);
annotate(mappedFiles,read);
for (const lesson of lessons) {
  lesson.criteria = lesson.dossier?.criteria ?? [];
  for (const [, fileId, line] of lesson.steps) {
    if (!lesson.files.includes(fileId) || !mappedFiles[fileId]?.groups.flat().some((row) => row.number === line)) {
      throw new Error('Mốc luồng không tìm thấy: ' + lesson.id + ' ' + fileId + ':' + line);
    }
  }
  if (lesson.files.some((id) => !mappedFiles[id])) throw new Error('Thiếu file: ' + lesson.id);
}
for (const [id, lines] of Object.entries(specific)) {
  if (Object.keys(lines).some((line) => !mappedFiles[id]?.groups.flat().some((row) => row.number === Number(line)))) {
    throw new Error('Chú thích lẻ ngoài phạm vi: ' + id);
  }
}
for (const [fileId, file] of Object.entries(mappedFiles)) {
  const byLine = file.links;
  for (const row of file.groups.flat()) {
    const valid = text => typeof text === 'string' && text.trim().length > 0;
    const decisions = [row.decision,...row.parts ?? [],...row.more ?? []].filter(Boolean);
    if (!row.syntax?.length || !row.syntax.every(valid) ||
        decisions.some(d=>![d.question,d.yes,d.no].every(valid))) {
      throw Error('Thiếu hướng dẫn ở '+fileId+':'+row.number);
    }
  }
  const hasLine = (id, line) => mappedFiles[id]?.groups.flat().some((row) => row.number === Number(line));
  for (const [line, destinations] of Object.entries(byLine)) {
    if (!hasLine(fileId, line) || destinations.some(([, id, target]) => !hasLine(id, target))) {
      throw new Error('Liên kết giải thích thiếu dòng: ' + fileId + ':' + line);
    }
  }
}
for (const [uc, guide] of Object.entries(guides)) for (const step of guide) {
  const included = lessons.find(lesson => lesson.id === uc).files.includes(step.file);
  const lines = mappedFiles[step.file]?.groups.flat();
  if (!included || !step.context || !step.points.length ||
      new Set(step.points.map(([line]) => line)).size !== step.points.length ||
      step.points.some(([line, label, explanation]) => !label || !explanation ||
        !lines?.some((row) => row.number === line && row.text.trim()))) {
    throw new Error('Bước không hợp lệ: ' + uc + ' · ' + step.file + ' · ' + step.title);
  }
}
const payload = { revision: revision.slice(0, 7), files: mappedFiles, lessons, guides, members };
await writeFile(resolve(here, 'study-data.js'), 'window.TICKET_BUS_STUDY = ' + JSON.stringify(payload).replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029') + ';\n');
const rows = Object.values(mappedFiles).flatMap((file) => file.groups.flat());
console.log(lessons.length + ' bài, ' + Object.keys(mappedFiles).length + ' tệp, ' + rows.length + ' dòng, ' + rows.filter((row) => row.detailed).length + ' mốc chú thích cụ thể, ' + payload.revision);

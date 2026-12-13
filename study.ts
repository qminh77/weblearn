(() => {
  'use strict';

  const { files, lessons, revision, members, guides } = window.TICKET_BUS_STUDY;
  function byId<T extends HTMLElement = HTMLElement>(id: string): T {
    const node = document.getElementById(id);
    if (!node) throw new Error('Thiếu phần tử ' + id);
    return node as T;
  }
  const lessonList = byId('lessons');
  const fileList = byId('files');
  const code = byId('code');
  const flow = byId('flow');
  const dialog = byId<HTMLDialogElement>('learning-dialog');
  const searchDialog = byId<HTMLDialogElement>('search-dialog');
  const search = byId<HTMLInputElement>('search');
  const jump = byId<HTMLInputElement>('jump-line');
  const lessonFilter = byId<HTMLInputElement>('filter-lessons');
  const actorFilter = byId<HTMLSelectElement>('filter-actor');
  const inspector = byId('inspector');
  const rowsByFile = new Map(Object.entries(files).map(([id, file]) => [id, new Map(file.groups.flat().map((row) => [row.number, row]))]));
  const rowButtons = new Map<number, HTMLButtonElement>();
  const filename = (file: SourceFile) => file.path.split('/').at(-1) ?? file.path;
  let current: StudySelection;
  const trail: {lesson: Lesson; file: string; line: number; guide: number | null}[] = [];
  byId('trace-back').addEventListener('click', () => {
    const last = trail.pop();
    if (!last) return;
    openSelection(last.lesson,last.file,last.line,last.guide,true);
    moveInCode(last.line,true);
  });
  let cursor = 0;
  let cursorIndex = 0;
  let toastTimer: number | undefined;
  let searchTimer: number | undefined;
  let persistTimer: number | undefined;

  function element<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function button(className: string, label?: string, action?: () => void) {
    const item = element('button', className, label);
    item.type = 'button';
    if (action) item.addEventListener('click', action);
    return item;
  }

  function position() {
    const state = new URLSearchParams({ uc: current.lesson.id, file: current.fileId, line: String(cursor) });
    if (current.guide !== null) state.set('guide', String(current.guide + 1));
    return state.toString();
  }

  function savePosition(writeAddress: boolean) {
    if (!current) return;
    const fragment = position();
    if (writeAddress && location.hash.slice(1) !== fragment) {
      try { history.replaceState(null, '', '#' + fragment); }
      catch { location.replace('#' + fragment); }
    }
    try { localStorage.setItem('ticket-bus-study-position-' + revision, fragment); } catch { /* Optional on file URLs. */ }
  }

  function persist() {
    clearTimeout(persistTimer);
    persistTimer = setTimeout(() => savePosition(true), 100);
  }

  function defaultStep(lesson: Lesson) {
    return lesson.steps[0];
  }

  function showLesson(lesson: Lesson) {
    const step = defaultStep(lesson);
    openSelection(lesson, step[1], step[2]);
    document.querySelector('.reading')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function decisionsFor(lesson: Lesson) {
    return walkthrough(lesson).flatMap(({ file, points }, index) =>
      points.flatMap(([line]) => {
        const check = rowsByFile.get(file)?.get(line)?.decision;
        return check ? [{ file, line, index, question: check.question }] : [];
      })
    );
  }

  byId('choose-condition').addEventListener('click', () => {
    const { lesson } = current;
    byId('learning-title').textContent = lesson.id + ' · Đọc điều kiện';
    const body = byId('learning-body');
    body.replaceChildren(element('p', '', 'Chọn một câu hỏi để mở đúng dòng code và so sánh hai kết quả.'));
    for (const { file, line, index, question } of decisionsFor(lesson)) {
      const jump = button('text-button condition-link', question, () => {
        dialog.close();
        openWalkthrough(index, line, lesson);
        inspector.scrollTop = 0;
        inspector.scrollIntoView({block: matchMedia('(max-width: 880px)').matches ? 'start' : 'nearest'});
        byId('decision-question').focus({preventScroll:true});
      });
      jump.append(element('span','mono', filename(files[file]) + ' · dòng ' + line));
      body.append(jump);
    }
    const extra = element('details', 'other-checks');
    extra.append(element('summary', '', 'Điều kiện khác trong các tệp của bài'));
    extra.addEventListener('toggle', () => {
      if (!extra.open || extra.childElementCount > 1) return;
      const primary = new Set(decisionsFor(lesson).map(check => check.file + ':' + check.line));
      for (const id of lesson.files) {
        const group = element('details');
        for (const row of rowsByFile.get(id)?.values() ?? []) {
          if (!row.decision || primary.has(id + ':' + row.number)) continue;
          const jump = button('text-button condition-link', row.decision.question, () => {
            dialog.close();
            openSelection(lesson, id, row.number);
            inspector.scrollIntoView({ block: 'nearest' });
            byId('decision-question').focus({ preventScroll: true });
          });
          jump.append(element('span','mono','Dòng ' + row.number));
          group.append(jump);
        }
        if (group.childElementCount) {
          group.prepend(element('summary','',filename(files[id]) + ' · ' + group.childElementCount));
          extra.append(group);
        }
      }
    });
    body.append(extra);
    dialog.showModal();
  });

  function renderLesson() {
    const { lesson } = current;
    const count = decisionsFor(lesson).length;
    byId('choose-condition').hidden = !count;
    byId('choose-condition').textContent = 'Đọc điều kiện (' + count + ')';
    byId('lesson-code').textContent = lesson.id === 'Bổ sung' ? 'Ngoài checklist' : lesson.id;
    byId('lesson-title').textContent = lesson.title;
    byId('lesson-description').textContent = lesson.description;
    byId('file-count').textContent = lesson.files.length + ' tệp';
    document.title = lesson.title + ' · Ticket Bus';
    const member = members.find((item) => lesson.member === item.id);
    byId('member-name').textContent = (member?.name ?? '') + ' · ' + (member?.domain ?? 'Use case');
    byId('member-summary').textContent = member?.summary ?? '';
    byId('team').replaceChildren(...members.map((person) => {
      const entry = button('member-option', undefined, () => {
        const first = lessons.find((item) => item.member === person.id);
        if (first) showLesson(first);
      });
      entry.title = person.summary;
      entry.dataset.member = person.id;
      entry.setAttribute('aria-current', String(member === person));
      entry.append(element('strong', '', person.name), element('span', 'member-domain', person.domain), element('span','member-count', person.count + ' UC'));
      return entry;
    }));
    revealInList(byId('team'), byId('team').querySelector('[aria-current=true]'));
    renderLessonList();
    const dossier = lesson.dossier;
    byId('lesson-meta').hidden = !dossier;
    if (dossier) {
      byId('lesson-actor').textContent = dossier.actor;
      byId('lesson-status').textContent = dossier.status;
      byId('lesson-status').classList.toggle('scope', dossier.status.startsWith('Ngoài'));
    }
    flow.replaceChildren(...lesson.steps.map(([title, id, line, explanation]) => {
      const entry = button('flow-option', title, () => openSelection(lesson, id, line));
      entry.title = explanation;
      entry.dataset.file = id;
      entry.dataset.line = String(line);
      return entry;
    }));
  }

  function renderLessonList() {
    const term = normalize(lessonFilter.value.trim());
    const actor = actorFilter.value;
    const list = lessons.filter((item) => item.member === current.lesson.member
      && normalize(item.id + ' ' + item.title + ' ' + item.group + ' ' + item.description).includes(term)
      && (!actor || normalize(item.dossier?.actor ?? '').includes(actor)));
    const entries: HTMLElement[] = [];
    let group = '';
    for (const lesson of list) {
      if (lesson.group !== group) {
        group = lesson.group;
        entries.push(element('p', 'lesson-group', group));
      }
      const entry = button('lesson-option', undefined, () => showLesson(lesson));
      entry.dataset.uc = lesson.id;
      entry.setAttribute('aria-current', String(lesson === current.lesson));
      entry.append(element('span', 'mono', lesson.id === 'Bổ sung' ? 'Thêm' : lesson.id.slice(-3)), element('span', '', lesson.nav));
      entries.push(entry);
    }
    lessonList.replaceChildren(...(entries.length ? entries : [element('p','lesson-group','Không tìm thấy UC phù hợp.')]));
    const active = lessonList.querySelector('[aria-current=true]');
    revealInList(lessonList, active);
    if (active && lessonList.scrollHeight > lessonList.clientHeight) {
      const top = active.getBoundingClientRect().top - lessonList.getBoundingClientRect().top;
      if (top < 0 || top + active.clientHeight > lessonList.clientHeight) lessonList.scrollTop += top - 20;
    }
  }

  function walkthrough(lesson: Lesson = current.lesson): GuideStep[] {
    return guides[lesson.id] ?? [];
  }

  function openWalkthrough(step: number, requestedLine?: number, lesson: Lesson = current.lesson) {
    const guide = walkthrough(lesson)[step];
    if (!guide || !lesson) return;
    openSelection(lesson, guide.file, requestedLine ?? guide.points[0][0], step);
  }

  function advanceWalkthrough() {
    if (current.guide === null) return;
    const next = current.guide + 1;
    if (next >= walkthrough().length) {
      showLearning(false);
      return;
    }
    openWalkthrough(next);
    byId('walk-title').focus({ preventScroll: true });
    byId('walkthrough').scrollIntoView({ block: 'nearest' });
  }

  function renderWalkthrough() {
    const { lesson, guide } = current;
    const step = guide === null ? undefined : walkthrough()[guide];
    byId('start-walkthrough').textContent = 'Học theo từng bước (' + walkthrough(lesson).length + ') →';
    byId('start-walkthrough').hidden = !walkthrough(lesson).length || !!step;
    byId('free-flow').hidden = !!step;
    byId('walkthrough').hidden = !step;
    byId('walk-line-area').hidden = !step;
    document.querySelector('.reading')?.classList.toggle('is-guided', !!step);
    for (const row of code.querySelectorAll('.walk-target')) row.classList.remove('walk-target');
    if (!step || guide === null) return;
    const number = guide + 1;
    byId('walk-count').textContent = 'Bước ' + number + ' / ' + walkthrough().length;
    byId('walk-title').textContent = step.title;
    byId('walk-context').textContent = step.context;
    byId<HTMLButtonElement>('walk-previous').disabled = number === 1;
    byId('walk-next').textContent = number === walkthrough().length ? 'Tự kiểm tra ↗' : 'Bước tiếp →';
    byId('walk-lines').replaceChildren(...step.points.map(([line, title]) => {
      rowButtons.get(line)?.classList.add('walk-target');
      const point = button('walk-point', undefined, () => selectLine(line));
      point.dataset.line = String(line);
      point.append(element('span', 'mono', 'L' + line), element('span', '', title));
      if (current.rows.get(line)?.decision) point.append(element('span','branch-tag','Rẽ nhánh'));
      return point;
    }));
  }

  function revealInList(list: HTMLElement, entry: Element | null) {
    if (!entry || list.scrollWidth <= list.clientWidth) return;
    const area = list.getBoundingClientRect();
    const item = entry.getBoundingClientRect();
    if (item.left < area.left || item.right > area.right) list.scrollLeft += item.left - area.left - 6;
  }

  function renderFileList() {
    const { lesson, fileId } = current;
    fileList.replaceChildren(...lesson.files.map((id) => {
      const file = files[id];
      const entry = button('file-option', undefined, () => {
        const step = lesson.steps.find(([, stepId]) => stepId === id);
        openSelection(lesson, id, step?.[2] ?? file.groups[0][0].number);
      });
      entry.title = file.path;
      entry.setAttribute('aria-current', String(id === fileId));
      entry.append(element('span', 'file-name mono', filename(file).replace(/^\d{14}_/, '')), element('span', 'file-layer', file.layer));
      return entry;
    }));
    revealInList(fileList, fileList.querySelector('[aria-current=true]'));
  }

  const tokens = /(--.*$|\/\/.*$|\/\*.*?\*\/)|(\{\{.*?\}\})|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:async|await|export|import|function|const|let|return|if|else|try|catch|throw|new|class|from|for|of|SELECT|CREATE|FROM|WHERE|JOIN|AND|OR|CASE|WHEN|THEN|ELSE|UPDATE|INSERT|INTO|VALUES|RETURNING|BEGIN|END|GRANT|REVOKE|AS)\b)|(\b\d+[\d_]*(?:n|\.\d+)?\b)/g;

  function highlight(text: string, node: HTMLElement) {
    let offset = 0;
    for (const match of text.matchAll(tokens)) {
      node.append(document.createTextNode(text.slice(offset, match.index)));
      const type = ['comment', 'template', 'string', 'key', 'num'][match.slice(1).findIndex(Boolean)];
      node.append(element('span', 'token-' + type, match[0]));
      offset = match.index + match[0].length;
    }
    node.append(document.createTextNode(text.slice(offset)));
  }

  function renderCode() {
    const { file, rows } = current;
    byId('file-title').textContent = filename(file);
    byId('file-path').textContent = file.path;
    byId('file-title').title = file.summary;
    jump.max = String(file.total);
    rowButtons.clear();
    const content = document.createDocumentFragment();
    let previous = 0;
    for (const group of file.groups) {
      const first = group[0].number;
      if (first > previous + 1) {
        content.append(element('div', 'code-gap', '… dòng ' + (previous + 1) + '–' + (first - 1) + ' ngoài phần học'));
      }
      const groupNode = element('div', 'code-group');
      for (const row of group) {
        const entry = button('code-row', undefined, () => {
          selectLine(row.number);
          if (matchMedia('(max-width: 880px)').matches) inspector.scrollIntoView({ block: 'start' });
        });
        entry.dataset.line = String(row.number);
        if (row.decision) {
          entry.classList.add('has-decision');
          entry.title = row.decision.question;
        }
        entry.tabIndex = -1;
        entry.setAttribute('aria-label', 'Dòng ' + row.number + ' ' + row.text.trim());
        entry.setAttribute('aria-pressed', 'false');
        const number = element('span', 'line-number', String(row.number));
        number.setAttribute('aria-hidden', 'true');
        const source = element('code', 'source');
        highlight(row.text, source);
        entry.append(number, source);
        groupNode.append(entry);
        rowButtons.set(row.number, entry);
      }
      content.append(groupNode);
      previous = group.at(-1)?.number ?? previous;
    }
    if (previous < file.total) content.append(element('div', 'code-gap', '… dòng ' + (previous + 1) + '–' + file.total + ' ngoài phần học'));
    code.replaceChildren(content);
    byId('source-note').textContent = file.scope ? 'Trích đoạn · số dòng gốc' : rows.size + ' dòng · ' + file.layer;
  }

  function activeStep() {
    const matching = current.lesson.steps.map((step, index) => ({ id: step[1], line: step[2], index }))
      .filter((step) => step.id === current.fileId);
    const point = walkthrough().findIndex(step => step.file === current.fileId && step.points.some(([line]) => line === cursor));
    if (current.lesson.id !== 'UC-DV-001') {
      if (current.guide !== null && walkthrough()[current.guide].points.some(([line]) => line === cursor)) return current.guide;
      if (point >= 0) return point;
    }
    matching.sort((a, b) => a.line - b.line);
    return (matching.findLast(step => step.line <= cursor) ?? matching[0])?.index ?? -1;
  }

  function moveInCode(number: number, focus = false) {
    const entry = rowButtons.get(number);
    if (entry) {
      const box = code.getBoundingClientRect();
      const row = entry.getBoundingClientRect();
      if (row.top < box.top + 23 || row.bottom > box.bottom - 15) {
        code.scrollTop += row.top - box.top - Math.min(103, code.clientHeight / 4);
      }
      if (focus) entry.focus({ preventScroll: true });
    }
  }

  function selectLine(number: number, focus = false) {
    const { file, rows, numbers, lesson } = current;
    const row = rows.get(number);
    const selected = rowButtons.get(number);
    if (!row || !selected) return;
    const previous = rowButtons.get(cursor);
    if (previous) {
      previous.classList.remove('selected');
      previous.tabIndex = -1;
      previous.setAttribute('aria-pressed', 'false');
    }
    cursor = number;
    cursorIndex = numbers.indexOf(number);
    selected.classList.add('selected');
    selected.tabIndex = 0;
    selected.setAttribute('aria-pressed', 'true');
    byId('line-badge').textContent = 'Dòng ' + number;
    byId('line-position').textContent = 'L' + number + ' / ' + file.total;
    byId('excerpt').textContent = row.text.trim() || '(dòng trống)';
    const guidePoint = (current.guide === null ? undefined : walkthrough()[current.guide].points.find(([at]) => number === at))
      ?? walkthrough().find(item => item.file === current.fileId && item.points.some(([at]) => at === number))
        ?.points.find(([at]) => at === number);
    byId('decision').hidden = !row.decision;
    if (row.decision) {
      byId('decision-question').textContent = row.decision.question;
      byId('decision-yes').textContent = row.decision.yes;
      byId('decision-no').textContent = row.decision.no;
    }
    byId('line-note').textContent = guidePoint?.[2] ?? row.explanation;
    byId('line-note').hidden = !guidePoint && !row.detailed;
    byId('syntax-notes').replaceChildren(...row.syntax.map(note => element('li','',note)));
    const subchecks = byId('subchecks');
    subchecks.replaceChildren();
    for (const check of [...row.more ?? [], ...row.parts ?? []]) {
      const section = element('details','trace-check');
      section.append(element('summary','',check.question));
      for (const [label, result] of [['Nếu đúng',check.yes],['Nếu sai',check.no]]) {
        const p = element('p');
        p.append(element('strong','',label + ' · '),result);
        section.append(p);
      }
      subchecks.append(section);
    }
    byId('source-block').hidden = Boolean(row.decision);
    inspector.scrollTop = 0;
    for (const point of byId('walk-lines').querySelectorAll<HTMLButtonElement>('button')) {
      point.setAttribute('aria-current', String(point.dataset.line === String(number)));
    }
    const block = file.notes[row.block];
    byId('block-label').textContent = row.detailed ? 'Vai trò trong file' : 'Giải thích đoạn · từ dòng ' + block.start;
    byId('block-title').textContent = block.title;
    byId('block-note').textContent = block.meaning === row.explanation ? file.summary : block.meaning;
    byId<HTMLButtonElement>('previous-line').disabled = cursorIndex === 0;
    byId<HTMLButtonElement>('next-line').disabled = cursorIndex === numbers.length - 1;
    const stepIndex = activeStep();
    [...flow.children].forEach((item, index) => {
      if (index === stepIndex) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    revealInList(flow, flow.querySelector('[aria-current=step]'));
    const flowNote = lesson.steps[stepIndex]?.[3];
    byId('flow-note').hidden = !flowNote;
    byId('flow-note').textContent = flowNote ?? '';
    const next = lesson.steps[stepIndex + 1];
    byId('next-area').hidden = !next && current.guide === null;
    if (current.guide !== null) {
      const upcoming = walkthrough()[current.guide + 1];
      const button = byId('next-step');
      button.textContent = upcoming ? upcoming.title + ' →' : 'Tự kiểm tra và xem Checklist ↗';
      button.title = upcoming?.context ?? '';
      button.onclick = advanceWalkthrough;
    } else if (next) {
      byId('next-step').textContent = next[0] + ' ↗';
      byId('next-step').title = next[3];
      byId('next-step').onclick = () => openSelection(lesson, next[1], next[2]);
    }
    for (const link of byId('line-links').querySelectorAll('button')) link.remove();
    const back = byId('trace-back');
    const last = trail.at(-1);
    back.hidden = !last;
    if (last) back.textContent = '← Về ' + filename(files[last.file]) + ' · L' + last.line;
    const trace = byId('trace-links');
    trace.replaceChildren();
    const links = current.file.links?.[number] ?? [];

    for (const [label, target, targetLine] of links) {
      const group = / · L[0-9]+$/.test(label) ? trace : byId('line-links');
      group.append(button('text-button step-link', label + ' ↗', () => {
        const nextLesson = lesson.files.includes(target) ? lesson : lessons.find((item) => item.files.includes(target));
        if (!nextLesson) return;
        const step = walkthrough(nextLesson).findIndex(item => item.file === target && item.points.some(([n]) => n === targetLine));
        trail.push({ lesson, file: current.fileId, line: number, guide: current.guide });
        if (trail.length > 60) trail.shift();
        openSelection(nextLesson, target, targetLine, current.guide !== null && step >= 0 ? step : null, true);
        document.querySelector('.reading')?.scrollIntoView({ block: 'start' });
        moveInCode(cursor, true);
      }));
    }
    trace.hidden = !trace.childElementCount;
    byId('line-links').hidden = !byId('line-links').querySelector('button');
    jump.placeholder = String(number);
    moveInCode(number, focus);
    persist();
  }

  function openSelection(lesson: Lesson, fileId: string, line: number, guide: number | null = null, tracing = false) {
    const file = files[fileId];
    const rows = rowsByFile.get(fileId);
    if (!rows || !file) return;
    const fileChanged = current?.fileId !== fileId;
    const lessonChanged = current?.lesson !== lesson;
    const memberChanged = current?.lesson.member !== lesson.member;
    const numbers = [...rows.keys()];
    current = { lesson, fileId, file, rows, numbers, guide };
    if (!tracing) trail.length = 0;
    if (memberChanged) {
      lessonFilter.value = '';
      actorFilter.value = '';
    }
    if (lessonChanged) renderLesson();
    if (lessonChanged || fileChanged) renderFileList();
    if (fileChanged) {
      cursor = 0;
      code.scrollTop = 0;
      code.scrollLeft = 0;
      renderCode();
    }
    renderWalkthrough();
    selectLine(rows.has(line) ? line : numbers[0]);
  }

  function readPosition(params: URLSearchParams) {
    const lesson = lessons.find(({ id }) => params.get('uc') === id) ?? lessons[0];
    const fileId = params.get('file');
    const requestedStep = Number(params.get('guide')) - 1;
    const step = walkthrough(lesson)[requestedStep];
    if (step) {
      openWalkthrough(requestedStep, fileId === step.file && params.has('line') ? Number(params.get('line')) : undefined, lesson);
      return;
    }
    if (fileId && lesson.files.includes(fileId)) openSelection(lesson, fileId, Number(params.get('line')));
    else {
      const step = defaultStep(lesson);
      openSelection(lesson, step[1], step[2]);
    }
  }

  function notify(message: string) {
    const status = byId('status');
    status.hidden = false;
    status.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { status.hidden = true; }, 2400);
  }

  function goToLine() {
    const target = Number(jump.value);
    if (current.rows.has(target)) {
      selectLine(target, true);
      jump.value = '';
    } else if (target > 0 && target <= current.file.total) {
      notify('Dòng ' + target + ' nằm ngoài trích đoạn của bài học.');
    } else notify('Nhập số dòng từ 1 đến ' + current.file.total + '.');
  }

  const normalize = (text: string) => text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
  const index = Object.entries(files).map(([id, file]) => ({
    id, file, key: normalize(file.path + ' ' + file.summary),
    rows: [...(rowsByFile.get(id)?.values() ?? [])].filter((row) => row.text.trim()).map((row) => ({ row, key: normalize(row.text) })),
  }));
  function searchResults(): void {
    const query = search.value.trim();
    const results = byId('search-results');
    results.replaceChildren();
    const hint = byId('search-hint');
    const currentLine = query.match(/^(?:line|dòng|l)\s*(\d+)$/i);
    const memberFiles = new Set(lessons.filter((lesson) => lesson.member === current.lesson.member).flatMap((lesson) => lesson.files));
    let matching: { id: string; line?: number; label: string }[] = [];
    if (currentLine) {
      const row = current.rows.get(Number(currentLine[1]));
      if (row) matching.push({ id: current.fileId, line: row.number, label: row.text.trim() });
    } else if (!query) {
      matching = current.lesson.files.map((id) => ({ id, label: files[id].summary }));
    } else {
      const terms = normalize(query.replace(/^file:/i, '').trim()).split(/\s+/);
      for (const { id, file, key } of index) {
        if (memberFiles.has(id) && terms.every((term) => key.includes(term))) matching.push({ id, label: file.summary });
      }
      if (!/^file:/i.test(query)) {
        for (const { id, rows } of index) {
          if (!memberFiles.has(id)) continue;
          for (const { row, key } of rows) {
            if (terms.every((term) => key.includes(term))) matching.push({ id, line: row.number, label: row.text.trim() });
            if (matching.length >= 61) break;
          }
          if (matching.length >= 61) break;
        }
      }
    }
    hint.textContent = !query ? 'Các file trong bài hiện tại. Gõ ký hiệu hoặc câu lệnh để tìm trong phần của thành viên đang chọn.'
      : matching.length === 0 ? 'Không tìm thấy kết quả trong phạm vi học.'
        : matching.length > 60 ? 'Đang hiện 60 kết quả đầu. Thêm từ khóa để thu hẹp.'
          : matching.length + ' kết quả';
    for (const { id, line, label } of matching.slice(0, 60)) {
      const file = files[id];
      const item = element('li');
      const entry = button('', undefined, () => {
        const lesson = current.lesson.files.includes(id) ? current.lesson : lessons.find((candidate) => candidate.member === current.lesson.member && candidate.files.includes(id));
        if (!lesson) return;
        searchDialog.close();
        openSelection(lesson, id, line ?? file.groups[0][0].number);
        moveInCode(cursor, true);
      });
      entry.append(element('span', 'result-title mono', file.path + (line ? ':' + line : '')), element('span', 'result-excerpt', label));
      item.append(entry);
      results.append(item);
    }
  }

  function showSearch() {
    if (!searchDialog.open && !dialog.open) searchDialog.showModal();
    searchResults();
    search.focus();
    search.select();
  }

  function showLearning(guide: boolean) {
    const heading = byId('learning-title');
    const body = byId('learning-body');
    const { lesson } = current;
    body.replaceChildren();
    const list = (items: string[], ordered = false) => {
      const node = element(ordered ? 'ol' : 'ul');
      node.append(...items.map((item) => element('li', '', item)));
      return node;
    };
    if (guide) {
      heading.textContent = 'Cách đọc trong phòng học';
      body.append(element('h3', '', 'Học theo tình huống · ' + Object.keys(guides).length + ' UC'));
      for (const member of members) {
        const group = element('details', 'guide-group');
        group.open = member.id === lesson.member;
        const cases = lessons.filter(item => item.member === member.id && guides[item.id]);
        group.append(element('summary', '', member.name + ' · ' + member.domain + ' · ' + cases.length + ' UC'));
        for (const item of cases) {
          const jump = button('text-button', item.id + ' · ' + item.title, () => {
            dialog.close();
            openWalkthrough(0, undefined, item);
            byId('walk-title').focus();
          });
          jump.append(element('span', '', walkthrough(item).length + ' bước →'));
          if (item.id === lesson.id) jump.setAttribute('aria-current', 'true');
          group.append(jump);
        }
        body.append(group);
      }
      body.append(
        list(['Chọn một UC ở cột trái. Đọc các mốc trong Luồng đọc để biết thứ tự gọi qua các lớp.',
          'Chọn file, rồi bấm số dòng hoặc phần code. Cột giải thích có ý nghĩa của dòng và vai trò của đoạn bao quanh.',
          'Dùng ↑ và ↓ khi dòng code có focus. Ô Đến dòng dùng số dòng gốc. Tìm kiếm dùng Ctrl hoặc ⌘ + K.',
          'File dài của nhiều phân hệ được trích theo phần liên quan. Các khoảng lược bỏ được đánh dấu ngay trong vùng code.'], true),
        element('p', '', 'Bản học trích từ Git ' + revision + '. Mở mục Mục tiêu & bài tập trong từng UC để đối chiếu tiêu chí và tự trả lời câu hỏi.')
      );
    } else {
      heading.textContent = lesson.title;
      body.append(element('p', '', lesson.description));
      const dossier = lesson.dossier;
      if (dossier) {
        if (dossier.status.startsWith('Ngoài')) body.append(element('p', 'dossier-scope', dossier.status));
        for (const [label, value] of [
          ['Vai trò và quyền', dossier.actor], ['Tiền điều kiện', dossier.precondition],
          [dossier.status.startsWith('Ngoài') ? 'Thao tác đề xuất' : 'Bắt đầu khi', dossier.trigger], ['Dữ liệu vào và ra', dossier.input],
          [dossier.status.startsWith('Ngoài') ? 'Kết quả đề xuất' : 'Kết quả', dossier.outcome], ['Phạm vi', dossier.scope], ['Quy tắc liên quan', dossier.rule],
        ]) {
          if (value) body.append(element('h3', '', label), element('p', '', value));
        }
        if (dossier.normal.length) body.append(element('h3', '', dossier.status.startsWith('Ngoài') ? 'Luồng đề xuất trong hồ sơ' : 'Luồng nghiệp vụ'), list(dossier.normal, true));
        if (dossier.exceptions.length) body.append(element('h3', '', 'Ngoại lệ và cách xử lý'), list(dossier.exceptions));
      }
      body.append(element('h3', '', 'Sau bài này, bạn có thể'), list(lesson.check));
      if (lesson.criteria.length) body.append(element('h3', '', 'Tiêu chí trong hồ sơ'), list(lesson.criteria.map(({ id, label, checked }) => id + (checked ? ' · Đã đánh dấu trong hồ sơ — ' : ' · Phạm vi đề xuất — ') + label)));
      body.append(element('h3', '', 'Tự kiểm tra'), element('p', '', lesson.practice[0]));
      const solution = element('details');
      solution.append(element('summary', '', 'Xem đáp án'), element('p', '', lesson.practice[1]));
      body.append(solution);
    }
    dialog.showModal();
  }

  lessonFilter.addEventListener('input', renderLessonList);
  actorFilter.addEventListener('change', renderLessonList);
  byId('start-walkthrough').addEventListener('click', () => {
    openWalkthrough(0);
    byId('walk-title').focus({ preventScroll: true });
  });
  byId('walk-previous').addEventListener('click', () => {
    if (current.guide !== null && current.guide > 0) openWalkthrough(current.guide - 1);
  });
  byId('walk-next').addEventListener('click', advanceWalkthrough);
  byId('walk-exit').addEventListener('click', () => openSelection(current.lesson, current.fileId, cursor));
  byId('revision').textContent = revision;
  byId('search-shortcut').textContent = /Mac/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  byId('show-search').addEventListener('click', showSearch);
  byId('show-guide').addEventListener('click', () => showLearning(true));
  byId('show-lesson').addEventListener('click', () => showLearning(false));
  byId('jump-button').addEventListener('click', goToLine);
  jump.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') goToLine();
  });
  byId('previous-line').addEventListener('click', () => selectLine(current.numbers[cursorIndex - 1]));
  byId('next-line').addEventListener('click', () => selectLine(current.numbers[cursorIndex + 1]));
  byId('back-to-line').addEventListener('click', () => {
    byId('code-panel').scrollIntoView({ block: 'start' });
    moveInCode(cursor, true);
  });
  byId('copy-reference').addEventListener('click', async () => {
    const reference = current.file.path + ':' + cursor;
    try {
      await navigator.clipboard.writeText(reference);
      notify('Đã sao chép ' + reference);
    } catch {
      const temporary = element('textarea');
      temporary.value = reference;
      document.body.append(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      byId('copy-reference').focus();
      notify(copied ? 'Đã sao chép ' + reference : reference);
    }
  });
  code.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLElement) || !event.target.matches('.code-row')) return;
    const destinations: Record<string, number> = { ArrowUp: cursorIndex - 1, ArrowDown: cursorIndex + 1, Home: 0, End: current.numbers.length - 1 };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    selectLine(current.numbers[destinations[event.key]], true);
  });
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(searchResults, 70);
  });
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      event.preventDefault();
      clearTimeout(searchTimer);
      searchResults();
      const first = byId('search-results').querySelector('button');
      if (event.key === 'Enter') first?.click();
      else first?.focus();
    }
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      showSearch();
    }
  });
  window.addEventListener('hashchange', () => {
    const hash = location.hash.slice(1);
    if (!current || hash !== position()) readPosition(new URLSearchParams(hash));
  });
  window.addEventListener('pagehide', () => savePosition(false));
  let saved = '';
  try { saved = localStorage.getItem('ticket-bus-study-position-' + revision) ?? ''; } catch { /* Optional. */ }
  readPosition(new URLSearchParams(location.hash.slice(1) || saved));
})();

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

function lineNote(source, block) {
  const line = source.trim();
  if (!line) return 'Dòng trống ngắt phần đọc ở đây. Đoạn hiện tại đang xử lý “' + block.title.toLowerCase() + '”.';
  if (/^import\s/.test(line)) {
    const path = line.match(/from ['"]([^'"]+)['"]/);
    return path ? 'Nạp phụ thuộc từ ' + path[1] + ' để dùng trong ' + block.title.toLowerCase() + '.' : 'Bắt đầu danh sách các phụ thuộc được dùng trong đoạn này.';
  }
  if (/^(?:[{}\])]+[,;]?(?:\s*)|END IF;|END;|\$\$;)$/i.test(line)) return 'Đóng khối hoặc danh sách của đoạn “' + block.title.toLowerCase() + '”. Dữ liệu và nhánh xử lý của khối đã được xác định ở các dòng phía trên.';
  if (/^(\/\/|--|\{\{!)/.test(line)) return 'Chú thích của tác giả cho đoạn “' + block.title.toLowerCase() + '”. Dùng nó để đọc ý định của nhánh kế tiếp.';
  if (/\{\{\//.test(line) && /^\{\{\//.test(line)) return 'Kết thúc khối điều kiện hoặc khối lặp của Handlebars. Những dòng phía trên được render theo dữ liệu của khối đó.';
  if (/^\{\{#each\s/.test(line)) return 'Lặp dữ liệu được truyền vào view. Trong thân mỗi lượt, các thuộc tính được đọc từ phần tử đang lặp.';
  if (/^\{\{#(?:if|unless)\s/.test(line)) return 'Handlebars dùng điều kiện hoặc phủ định điều kiện trên dòng này để quyết định đoạn HTML nào xuất hiện.';
  if (/^\{\{>\s/.test(line)) return 'Nhúng partial dùng chung vào view đang render. Những tham số sau tên partial được truyền vào cho đoạn giao diện đó.';
  const field = line.match(/(?:name|data-\w+)="([^"]+)"/);
  if (field) return 'Dòng HTML đưa giá trị “' + field[1] + '” vào biểu mẫu hoặc DOM. Khi theo request, đối chiếu tên trường hoặc thuộc tính này với controller và script của bài.';
  const templateFields = [...line.matchAll(/\{\{(?:[#/]\w+\s+)?([\w][\w.]*)\}\}/g)].map((match) => match[1]);
  const htmlTag = line.match(/^<([a-z][\w-]*)\b/i);
  if (htmlTag) {
    const tag = htmlTag[1];
    const visible = line.match(/>([^<{}]{3,})</)?.[1]?.trim();
    const words = visible ? ' với nội dung “' + visible + '”' : '';
    const data = templateFields.length ? ' View điền dữ liệu từ ' + [...new Set(templateFields)].join(', ') + '.' : '';
    const purpose = ({
      form: 'Khai báo biểu mẫu và đích gửi.', input: 'Khai báo trường đầu vào của form.',
      a: 'Tạo liên kết điều hướng.', button: 'Dựng nút thao tác của màn hình.',
      img: 'Dựng ảnh từ nguồn được chỉ định.', time: 'Biểu diễn thời điểm với giá trị máy có thể đọc.',
      label: 'Gắn nhãn với phần tử nhập liệu.', span: 'Hiển thị một đoạn chữ hoặc giá trị nhỏ.',
      option: 'Khai báo một giá trị lựa chọn.', select: 'Dựng danh sách lựa chọn trong form.',
    })[tag] ?? 'Tạo phần tử ' + tag + words + ' trong bố cục.';
    return purpose + data;
  }
  const style = line.match(/^([.#][\w.:#[\]()="' -]+)\s*\{/);
  if (style) return 'Áp dụng khối CSS cho selector “' + style[1].trim() + '”. Chỉ những phần tử đúng tên lớp, trạng thái hoặc thuộc tính selector mới nhận kiểu bên trong.';
  const cssProperty = line.match(/^([a-z-]+):\s*([^;]+);$/);
  if (cssProperty) return 'Đặt thuộc tính CSS “' + cssProperty[1] + '” thành “' + cssProperty[2] + '” cho selector đang đọc.';
  const unpack = line.match(/^(?:const|let)\s+(\{[^}]+\}|\[[^\]]+\])\s*=\s*(.+?);?$/);
  if (unpack) return 'Tách “' + unpack[1] + '” từ ' + unpack[2].replace(/;$/, '') + '. Các trường hoặc phần tử được đưa thành biến cục bộ để xử lý tiếp trong đoạn “' + block.title.toLowerCase() + '”.';
  if (/^try\s*\{/.test(line)) return 'Bắt đầu thử thao tác có thể lỗi. Nếu một lệnh bên trong throw, luồng tiếp tục ở catch của cùng đoạn.';
  if (/^\}\s*else|^ELSE\b/i.test(line)) return 'Thực thi nhánh còn lại khi điều kiện phía trước không thỏa. Đọc câu lệnh này cùng kết quả của nhánh chính ở trên.';
  if (/^for\s*\(/.test(line)) return 'Lặp qua tập dữ liệu được nêu trong ngoặc. Mỗi lượt cập nhật hoặc kiểm tra đúng mục hiện tại.';
  if (/^delete\s/.test(line)) return 'Xóa thuộc tính theo dõi tạm thời trên đối tượng. Các lần chạy sau sẽ thấy thuộc tính này là chưa được đặt.';
  if (/^(?:continue|break);$/.test(line)) return line.startsWith('continue')
    ? 'Bỏ qua mục hiện tại và chuyển sang lượt tiếp theo của vòng lặp.'
    : 'Dừng vòng lặp hiện tại ngay khi đạt điều kiện phía trước.';
  const assignment = line.match(/^([\w$.]+)\s*(\?\?=|\|\|=|&&=|:=|\+=|=)\s*(.+?);?$/);
  if (assignment && !assignment[3].startsWith('=')) {
    const action = ({ '??=': 'chỉ gán nếu đang null/undefined', '||=': 'chỉ gán khi giá trị cũ được coi là sai', '&&=': 'chỉ gán khi giá trị cũ được coi là đúng', '+=': 'cộng vào giá trị cũ', ':=': 'gán trong hàm PL/pgSQL', '=': 'gán' })[assignment[2]];
    return 'Cập nhật “' + assignment[1] + '”, ' + action + ' từ biểu thức “' + assignment[3].replace(/;$/, '') + '”. Đây là dữ liệu mà các dòng sau đọc lại.';
  }
  const sqlDeclaration = line.match(/^(p_\w+|v_\w+|\w+)\s+(uuid|smallint|bigint|integer|text|timestamptz|boolean|jsonb|bus\.\w+)(?:[;, ]|$)/i);
  if (sqlDeclaration) {
    const purpose = sqlDeclaration[1].startsWith('v_') ? 'Biến cục bộ' : sqlDeclaration[1].startsWith('p_') ? 'Tham số của hàm' : 'Cột hoặc biến';
    return purpose + ' “' + sqlDeclaration[1] + '” có kiểu “' + sqlDeclaration[2] + '”. Kiểu này ràng buộc dạng dữ liệu trong phép tính hoặc truy vấn kế tiếp.';
  }
  if (/^CREATE (?:OR REPLACE )?(?:FUNCTION|VIEW|TABLE|UNIQUE INDEX|INDEX)\b/i.test(line)) {
    const header = line.match(/^CREATE (?:OR REPLACE )?(FUNCTION|VIEW|TABLE|UNIQUE INDEX|INDEX)\s+([^\s(]+)/i);
    return 'Định nghĩa ' + header[1].toLowerCase() + ' “' + header[2] + '” trong PostgreSQL. Đọc phần thân để xem quy tắc của “' + block.title.toLowerCase() + '”.';
  }
  if (/^LANGUAGE\s/i.test(line)) return 'Khai báo ngôn ngữ và thiết lập thực thi của hàm. search_path cố định giúp việc tra tên đối tượng PostgreSQL không phụ thuộc phiên gọi.';
  if (/^RETURNS\b/i.test(line)) return 'Khai báo kiểu giá trị mà caller nhận được từ hàm SQL. Nếu là RETURNS TABLE, các trường sau đó mô tả hình dạng từng hàng.';
  if (/^(?:DECLARE|BEGIN)\b/i.test(line)) return 'Mở phần khai báo biến hoặc phần lệnh của hàm PL/pgSQL. Khối này kết thúc tại END ở dưới.';
  if (/^PERFORM\b/i.test(line)) return 'Thực thi phép kiểm tra hoặc hàm SQL mà không lấy dữ liệu ra biến. Các dòng sau có thể dùng FOUND để xem có hàng phù hợp hay không.';
  if (/^(?:GRANT|REVOKE)\b/i.test(line)) return 'Điều chỉnh vai trò PostgreSQL được phép thực hiện hành động trên đối tượng ghi ở dòng này.';
  if (/^RETURNING\b/i.test(line)) return 'Đọc lại cột từ chính hàng vừa ghi/thay đổi. Phần còn lại của transaction dùng kết quả này.';
  if (/AS\s+\w+(?:,|;|$)/i.test(line)) {
    const alias = [...line.matchAll(/\bAS\s+(\w+)/gi)].map((match) => match[1]);
    return 'Đặt tên kết quả “' + alias.join(', ') + '” để truy vấn kế tiếp hoặc model đọc được theo trường rõ ràng.';
  }
  if (/^<\//.test(line)) return 'Đóng phần tử HTML. Các thuộc tính và nội dung nằm giữa thẻ mở và thẻ này thuộc cùng vùng của giao diện.';
  const declaration = line.match(/^(?:export )?(?:async )?function\s+([\w]+)|^(?:export )?(?:const|let)\s+(\w+)/);
  if (declaration) {
    const name = declaration[1] ?? declaration[2];
    const call = line.match(/(?:=|=>|await)\s*(?:await )?([\w.]+)\(/);
    return '“' + name + '” được khai báo ở đây' + (call ? ' bằng kết quả của “' + call[1] + '”' : '') + '. Theo dõi tên này ở những dòng sau để xem dữ liệu đi tiếp trong đoạn “' + block.title.toLowerCase() + '”.';
  }
  if (/^(?:else\s+)?if\s*\(|^IF\s/i.test(line)) return 'Đây là chỗ quyết định nhánh. Đọc điều kiện trên dòng này trước rồi xem câu lệnh trả về hoặc thao tác nằm trong nhánh của “' + block.title.toLowerCase() + '”.';
  if (/^\} catch|^catch|^\} finally|^finally/.test(line)) return 'Đọc cách đoạn này xử lý lỗi hoặc làm việc cuối cùng sau thành công/thất bại. Kết quả phải theo quy tắc của “' + block.title.toLowerCase() + '”.';
  if (/^return\b/i.test(line)) return 'Trả kết quả cho lớp đã gọi đoạn này. Với controller, để ý kiểu phản hồi render, redirect hay JSON trên dòng đang chọn.';
  if (/\b(?:throw|RAISE EXCEPTION)\b/i.test(line)) return 'Khi điều kiện phía trước bị vi phạm, dòng này dừng thao tác bằng lỗi. Nếu đang ở transaction, lỗi đi ra ngoài sẽ khiến các thay đổi của giao dịch bị hoàn tác.';
  if (/^(?:(?:left|inner|right) )?JOIN\b|^\.\w*[jJ]oin\(/i.test(line)) return 'Nối dữ liệu qua điều kiện khóa được viết ở dòng này. Với LEFT JOIN, hàng bên trái vẫn xuất hiện khi không tìm thấy hàng bên phải.';
  if (/^(?:WHERE|AND|OR)\b|^\.(?:where|andWhere|orWhere)/i.test(line)) return 'Giới hạn những dòng database được chọn ở bước này. Đọc cùng các mệnh đề trước/sau để biết đủ điều kiện của “' + block.title.toLowerCase() + '”.';
  if (/^(?:SELECT|FROM|GROUP BY|ORDER BY|LIMIT)\b|^\.(?:select|first|orderBy)/i.test(line)) return 'Đọc các trường, nguồn hoặc thứ tự kết quả được chỉ định. Đây là một phần của query cho “' + block.title.toLowerCase() + '”.';
  if (/^(?:INSERT INTO|UPDATE|DELETE FROM|VALUES)\b/i.test(line)) return 'Đây là thao tác ghi hoặc giá trị ghép vào thao tác ghi. Đọc tên bảng và cột để thấy dữ liệu nghiệp vụ nào thay đổi.';
  if (/^assert\.(\w+)/.test(line)) {
    const method = line.match(/^assert\.(\w+)/)[1];
    return 'Assertion “' + method + '” đối chiếu kết quả thực tế với điều kiện mong đợi. Đọc tham số đầu như dữ liệu từ bước phía trước và tham số sau như tiêu chí kiểm thử.';
  }
  const call = line.match(/^(?:await\s+)?([\w$.]+)\(/);
  if (call) return 'Gọi “' + call[1] + '” với tham số trên dòng. Theo dõi giá trị được truyền đi để nối hoạt động này với mục “' + block.title.toLowerCase() + '”.';
  const property = line.match(/^([\w.]+):/);
  if (property) return 'Thuộc tính “' + property[1] + '” được truyền trong object. Kiểm tra nơi nhận object ở hàm hoặc view để biết trường này được dùng tiếp thế nào.';
  const names = [...new Set(line.match(/(?:[a-z]+_[a-z_]+|[a-z]+[A-Z][\w]*|[a-z]+\.[a-z_][\w.]*)/g) ?? [])].slice(0, 3);
  if (names.length) return 'Dòng này tiếp tục xử lý “' + names.join('”, “') + '” trong đoạn “' + block.title.toLowerCase() + '”. ' + block.meaning;
  return block.meaning;
}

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
      return { number, text, block, explanation: detail ?? (number === note.start ? note.meaning : lineNote(text, note)), detailed: Boolean(detail || number === note.start) };
    });
  });
  return [id, { ...file, groups, links: links[id] ?? {}, total: source.length }];
}));

completeGuides(lessons, mappedFiles, guides);
explainDecisions(mappedFiles, lessons, guides);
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
for (const [fileId, byLine] of Object.entries(links)) {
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

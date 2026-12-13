import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./study-data.js',import.meta.url),'utf8')
  .replace(/^window\.TICKET_BUS_STUDY = /,'').trim().slice(0,-1));
const {files, guides, lessons} = data;
const row = (id,n) => files[id].groups.flat().find(r=>r.number===n);
const target = (id,n,file,line) => files[id].links[n]?.some(([,f,l])=>f===file && l===line);

test('Mọi dòng có nội dung và mọi liên kết trỏ tới phần được phép đọc',()=>{
  assert.equal(Object.keys(guides).length,129);
  const included = new Set(lessons.flatMap(l=>l.files));
  for(const [id,file] of Object.entries(files)) {
    assert.ok(included.has(id));
    assert.doesNotMatch(file.path,/migrations?\//i);
    for(const r of file.groups.flat()) {
      assert.ok(r.syntax.length && r.syntax.every(s=>typeof s==='string' && s.trim()),id+':'+r.number);
      for(const d of [r.decision,...r.parts??[],...r.more??[]].filter(Boolean))
        assert.ok(d.question && d.yes && d.no,id+':'+r.number);
      if(file.path.endsWith('.js') && /^\s*if\s*\(/.test(r.text)) assert.ok(r.decision,id+':'+r.number);
      for(const [,dest,line] of file.links[r.number]??[]) assert.ok(row(dest,line),dest+':'+line);
    }
  }
});

test('Đọc chặng, dừng sớm và chuyển sang controller',()=>{
  assert.equal(row('validate',12).parts.length,3);
  assert.ok(target('routes',24,'booking',52));
  assert.ok(target('booking',54,'validate',9));
  assert.match(row('seat-js',48).decision.yes,/lượt kế tiếp/);
  assert.ok(target('seat-js',48,'seat-js',49));
  assert.match(row('seat-js',51).decision.question,/lostSelection/);
  assert.match(row('seat-js',51).parts[0].question,/input.checked/);
  assert.match(row('trip-view',52).decision.question,/seatHref/);
});

test('Phân biệt lời gọi hàm và nhánh thanh toán',()=>{
  assert.ok(target('booking',160,'book-service',72));
  assert.ok(target('book-service',75,'book-model',41));
  assert.ok(target('pay-service',62,'pay-service',64));
  assert.ok(target('pay-service',62,'pay-service',66));
  assert.ok(target('pay-service',63,'pay-service',62));
  assert.ok(target('account-route',9,'account-http',40));
});

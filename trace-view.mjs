const tags = {
  form:'Gom các trường để gửi khi người dùng xác nhận',input:'Nhận giá trị của một trường',button:'Tạo nút thao tác',
  select:'Cho chọn từ danh sách',option:'Khai báo một lựa chọn',label:'Gắn nhãn cho trường nhập',
  a:'Tạo liên kết',img:'Tải ảnh',tr:'Tạo một hàng',td:'Đặt dữ liệu vào một ô',th:'Đặt tiêu đề cột hoặc hàng',
  div:'Nhóm các phần tử để bố trí giao diện',span:'Đánh dấu phần chữ nằm trong cùng dòng',p:'Tạo đoạn văn',
  section:'Nhóm nội dung theo chủ đề',li:'Thêm một mục vào danh sách',script:'Nạp mã chạy trong trình duyệt',
  dt:'Hiện tên thuộc tính',dd:'Hiện giá trị của thuộc tính',time:'Đánh dấu thời gian',strong:'Nhấn mạnh nội dung',
};
const styles={display:'chọn cách bố trí',gap:'khoảng cách giữa phần tử',color:'màu chữ',background:'nền',padding:'khoảng đệm bên trong',margin:'khoảng cách ngoài',border:'đường viền',width:'chiều rộng',height:'chiều cao','border-radius':'độ bo góc','font-size':'cỡ chữ','flex-wrap':'cách xuống hàng','align-items':'căn theo trục phụ','justify-content':'căn theo trục chính'};
export function explainMarkup(file,map,source,branch,link) {
  const stack=[];
  const lines=source.split('\n');
  for(const [i,s] of lines.entries()) {
    const row=map.get(i+1);
    if(file.path.endsWith('.css')) {
      if(!row) continue;
      const [selector,body]=s.split('{');
      const rules=(body??s).split(';').filter(x=>x.includes(':')).map(x=>{
        const [k,v]=x.trim().split(':');
        return (styles[k]??k)+' bằng '+v.replace('}','').trim();
      });
      row.syntax=[body?'Áp dụng cho '+selector.trim()+'.':'Tiếp tục khai báo kiểu hiển thị.',...rules];
      continue;
    }
    const notes=[];
    for(const match of s.matchAll(/{{{?\s*([#/>]?)([^{}]+?)\s*}}}?/g)){
      const [,kind,value]=match;
      const [op,...args]=value.trim().split(/\s+/);
      if(kind==='#') {
        stack.push({op,arg:args.join(' '),n:i+1,start:match.index+match[0].length});
        notes.push('Mở khối '+op+' dùng '+args.join(' ')+'.');
      } else if(op==='else'&&stack.length) {
        const item=stack.at(-1);
        item.other=i+1;
        item.offset=match.index;
        notes.push('Nhánh thay thế cho '+item.op+' ở dòng '+item.n+'.');
      } else if(kind==='/'&&stack.length) {
        const item=stack.pop();
        const opener=map.get(item.n);
        notes.push('Kết thúc khối '+op+' bắt đầu ở dòng '+item.n+'.');
        if(!opener||!['if','unless','each'].includes(item.op)) continue;
        const inline=item.n===i+1;
        const when=s.slice(item.start,item.offset??match.index).trim();
        const q=item.op==='each'?'Có phần tử nào trong '+item.arg+'?':'Handlebars coi '+item.arg+' là có giá trị?';
        const show=item.op==='each'?'Dựng phần bên trong cho từng phần tử của '+item.arg+'.':inline?'Chèn '+(when||'nội dung của khối').slice(0,90)+' vào vị trí này.':'Dựng phần giao diện bên trong khối từ dòng '+item.n+' đến trước '+(item.other?'else':'dấu đóng')+' ở dòng '+(item.other??(i+1))+'.';
        const skip=item.other?'Dùng phần sau else ở dòng '+item.other+'.':'Bỏ qua phần bên trong và đọc tiếp sau dấu đóng ở dòng '+(i+1)+'.';
        if(!opener.decision || opener.templateCheck) branch(opener,q,item.op==='unless'?skip:show,item.op==='unless'?show:skip);
        opener.templateCheck=true;
        link(opener,item.other?'Đến else':'Cuối khối','/'+file.path,item.other??i+1);
      } else if(kind==='>') {
        notes.push('Chèn mẫu dùng chung '+op+(args.length?' với dữ liệu '+args.join(' '):' với dữ liệu hiện tại')+'.');
        if(row) link(row,'Mở mẫu '+op,'/views/partials/'+op+'.hbs',1);
      } else if(!kind && !op.startsWith('!')) notes.push('Điền '+value.trim()+(match[0].startsWith('{{{')?' trực tiếp dưới dạng HTML.':' vào trang sau khi mã hóa các ký tự HTML đặc biệt.'));
    }
    if(!row) continue;
    for(const [,tag,attributes] of s.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)){
      const fields=[...attributes.matchAll(/\b(name|action|method|href|src|value|type|for)="([^"]+)"/g)].map(([,key,value])=>key+' = '+value);
      notes.push((tags[tag]??'Mở thẻ '+tag)+(fields.length?' với '+fields.join(', '):'')+'.');
    }
    if(/^\s*<\//.test(s))notes.push('Kết thúc vùng '+s.trim().split('>')[0].slice(2)+'. Phần sau nằm ngoài thẻ này.');
    if(!notes.length && s.trim()) {
      if(s.includes('<img')) notes.push('Mở thẻ ảnh. src cung cấp ảnh mặc định cho trình duyệt.');
      if(s.includes('srcset=')) notes.push('Liệt kê các bản ảnh để trình duyệt chọn theo độ phân giải.');
      if(s.includes('sizes=')) notes.push('Cho biết chiều rộng dự kiến của ảnh theo kích thước màn hình.');
      if(s.includes('alt=')) notes.push('Mô tả ảnh bằng văn bản cho trình đọc màn hình hoặc khi ảnh không tải được.');
    }
    row.syntax=notes.length?[...new Set(notes)]:[s.trim()?'Phần nội dung hoặc thuộc tính bổ sung trong '+(stack.at(-1)?.arg??file.notes[row.block].title)+'.':'Dòng trống phân cách các phần trong mẫu.'];
  }
  for(const row of map.values()) delete row.templateCheck;
}

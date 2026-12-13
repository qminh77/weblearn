import { step } from './guide-steps.mjs';
import { accounts } from './account-guides.mjs';
import { catalog } from './catalog-guides.mjs';
import { bookings } from './booking-guides.mjs';
import { operations } from './operation-guides.mjs';
import { trips } from './trip-guides.mjs';

export function includeSources(files) {
  files['tests-pay'].scope = '1-353,386-432';
  files['tests-refund'].scope = '73-308';
  files['tests-refund'].notes.unshift(
    {start:73,title:'Đặt chỗ hộ',meaning:'Kiểm tra giữ chỗ hộ và hủy một lần.'},
    {start:126,title:'Tra đơn quản trị',meaning:'Kiểm tra bộ lọc và chi tiết ghế, thanh toán, soát vé.'});
  for (const [id,path,layer,summary] of [
    ['account-guard','src/middlewares/accounts.js','Middleware','Đọc phiên đăng nhập rồi kiểm tra quyền truy cập trước khi gọi controller.'],
    ['catalog-input','src/validation/catalog.js','Validation','Chuyển từng trường của form danh mục sang kiểu dữ liệu cần lưu và gom lỗi nhập.'],
    ['public-cards','views/partials/catalog/cards.hbs','View','Dựng danh sách nội dung công khai từ các bản ghi đã qua bộ lọc xuất bản.']
  ]) files[id] = {path,layer,summary,scope:'',notes:[{start:1,title:layer,meaning:summary}]};
}

function entry(lesson) {
  const [,file,line] = lesson.steps[0];
  const guard = {'user-route':8,'trip-route':10,'admin-book-route':15,'operations-route':10,'reports-route':11,'ticket-route':8}[file];
  return step(file,'Bắt đầu từ yêu cầu HTTP',
    ...(guard?[guard,'Quyền truy cập|'+(file==='operations-route'?'Nhân viên và quản trị viên được phép vào nhóm chức năng này.':'Vai trò admin là điều kiện để vào chức năng này.')]:[]),
    ...(file==='trip-route' && line>=15?[14,'Chuyến đích|Middleware selected đọc tripId và nạp chuyến trước khi xử lý.']:[]),
    line,'Điểm vào|'+(lesson.dossier.status.startsWith('Ngoài')
      ? 'Router chỉ nạp đơn theo bookingId tại đây. Đọc các route tiếp theo để biết những thao tác đã triển khai.'
      : 'Đối chiếu phương thức, đường dẫn và hàm nhận yêu cầu với thao tác “'+lesson.title+'”.'));
}

function template(lesson,n) {
  const file = lesson.files.find(f=>f.startsWith('template-'));
  if (!file) return [];
  const form = [20,'Đích gửi|actionUrl thay đổi theo thao tác hiện tại.',22,'Nội dung|Partial nhận danh sách fields đã được controller chuẩn bị.'];
  const confirm = [7,'Điều kiện|Chỉ hiện nút khi canConfirm đúng. Máy chủ vẫn kiểm tra khi POST.',8,'Yêu cầu|Gửi tới URL của đối tượng đã chọn.'];
  const filter = [3,'Tìm kiếm|Partial hiển thị lại tham số đã chọn.',5,'Kết quả|Danh sách chuyến và điều hướng được dựng trong partial results.'];
  const report = [3,'Bộ lọc|Dùng cùng form chọn kỳ với dashboard.',6,'Tổng|Đọc các chỉ số tổng trước bảng chi tiết.',18,'Giá trị|Các ô trong một hàng ứng với thứ tự nhãn cột.'];
  const fields = [2,'Gửi dữ liệu|Form gửi POST đến endpoint của thao tác.',4,'Email|Dùng chung trường nhập email với các bước xác thực.'];
  const cancel = [1,'Dùng chung|Trang quản trị dùng lại biểu mẫu hủy. Kiểm tra action và canConfirm trong controller.'];
  const points = {
    khoi:{1:[4,'Hồ sơ|Nhúng trường tên và điện thoại.',5,'Định danh|Thu email để xác thực.',6,'Mật khẩu|Dùng partial chung cho nhập mật khẩu.'],
      2:[4,'Loại yêu cầu|setup quyết định nhánh thiết lập mật khẩu.',13,'Mã xác thực|Nhánh xác minh đọc OTP từ partial.'],
      3:fields,4:[4,'Email|Định danh tài khoản đăng nhập.',7,'Mật khẩu|name quyết định khóa trong body.'],6:fields,
      7:[4,'Email|Chỉ ra tài khoản cần khôi phục.',5,'OTP|Gửi mã khôi phục cùng email.',6,'Mật khẩu mới|Nhập giá trị thay thế cho tài khoản đã xác minh.'],
      8:[2,'Lịch sử|Liên kết dẫn tới đơn thuộc tài khoản.',3,'Email|Email chỉ được trình bày bằng văn bản.'],
      9:[4,'Lưu|POST về hồ sơ hiện tại.',6,'Trường sửa|Dùng partial cho thông tin cá nhân.'],
      10:[9,'Duyệt đơn|Mỗi hàng thuộc tập đơn của khách.',21,'Trang sau|Chỉ cho đi tiếp khi còn dữ liệu.'],
      11:[2,'Nguồn truy cập|historyOnly xác định ngữ cảnh xem từ lịch sử.',15,'Ghế|Duyệt từng hành khách trong một đơn.'],
      12:[14,'Vai trò|Chọn nhóm cần lọc.',26,'Kết quả|Mỗi người trong users tạo một hàng.'],
      13:[11,'Xác thực|Đọc trạng thái xác thực từ thời điểm xác minh.',27,'Đơn liên quan|Duyệt các đơn của tài khoản đang xem.'],
      15:[3,'Lưu|Đối chiếu action với ID người dùng.',5,'Thông tin|Dùng lại trường hồ sơ cho người được quản lý.'],
      16:[3,'Ràng buộc|Kiểm tra lịch sử trước khi hiển thị lựa chọn.',12,'Xác nhận|Theo dõi khi nào form xóa được phép hiện.'],
      17:[8,'Lựa chọn|Duyệt các vai trò có thể chọn.',10,'Giá trị hiện tại|selected giúp nhận biết vai trò đang gán.']},
    duy:{1:[8,'Bộ lọc|Hiển thị trạng thái đã chọn.',16,'Danh sách|Kiểm tra có chuyến trước khi dựng bảng.'],
      2:[5,'Thông tin|Tái sử dụng phần tóm tắt chuyến.',9,'Điều kiện|Duyệt các bước kiểm tra sẵn sàng mở bán.'],
      3:form,4:form,5:confirm,6:form,7:[7,'Đồng bộ|Chỉ hiện thao tác nếu đủ điều kiện.',22,'Danh sách|Partial nhận danh sách điểm theo hành trình.'],
      8:[10,'Nháp|Thao tác chỉnh sửa phụ thuộc trạng thái chuyến.',15,'Liên quan|Hiển thị các quan hệ của lần dừng.'],
      9:form,10:form,11:confirm,12:confirm,13:confirm,14:[5,'Ảnh hưởng|Xem tác động hủy trước khi gửi.',13,'Xác nhận|Form gửi yêu cầu hủy chuyến đang bán.'],15:confirm,16:confirm,
      17:[11,'Khả dụng|Kiểm tra nguồn điểm trước khi tìm.',38,'Sắp đi|Duyệt các chuyến được chọn cho trang chủ.'],
      18:filter,19:filter,20:filter,21:[27,'Chặng lỗi|Hiện phản hồi nếu khách chọn sai cặp điểm.',52,'Chọn ghế|Chỉ hiện liên kết khi controller cấp seatHref.']},
    khoa:{1:[30,'Bộ lọc|Phân biệt đầu vào sai với kết quả rỗng.',38,'Đơn|Mỗi phần tử rows là một đặt chỗ.'],
      2:[37,'Khách|Duyệt từng người trên đơn.',49,'Thanh toán|Theo dõi từng lần thanh toán và nhãn trạng thái.'],
      3:[10,'Điểm đón|Duyệt các điểm có thể đón.',17,'Điểm trả|Tập lựa chọn trả khách được chuẩn bị riêng.'],
      6:[6,'Hành trình|Hiển thị thông tin tuyến của vé.',14,'Hiệu lực|Kiểm tra nhánh valid trước khi hiển thị QR.'],
      7:[16,'Lịch sử|Duyệt các bản ghi gửi thư.',25,'Trang sau|Dùng nextCursor để lấy thư cũ hơn.'],
      8:[14,'Lần trước|Hiển thị thời gian đã xử lý nếu có.',17,'Quyền gửi|Chỉ hiện form khi canResend cho phép.'],
      9:cancel,10:cancel,11:[55,'Khoản hoàn|Kiểm tra có dữ liệu trước khi hiển thị.',56,'Kết quả|Dùng partial hoàn tiền chung.',67,'Ghi nhận|Chỉ hiện thao tác khi khoản hoàn cho phép.'],
      12:[10,'Danh sách|Mỗi hàng tương ứng một hành khách.',16,'Vé|Phân biệt vé hợp lệ trước khi thao tác.'],
      13:[16,'Đã soát|Hiện thời điểm kiểm tra nếu đã có.',20,'Chưa soát|Gửi POST gắn với đúng chuyến.'],
      14:[6,'Các nhóm|Duyệt từng phần của dashboard.',12,'Chỉ số|Tái sử dụng cách dựng chỉ số của báo cáo chi tiết.'],15:report,16:report,17:report}
  }[lesson.member][n];
  return [step(file,'Đọc giao diện Handlebars',...points)];
}

// A shared integration test can cover several UCs. Pin each exercise to its own evidence.
const evidence = {
  minh:[0,0,122,396,140,149,232,96],
  khoi:[0,127,152,139,157,179,193,219,164,174,193,201,295,308,0,314,328,365],
  duy:[0,69,72,82,89,95,108,120,122,116,128,131,153,160,287,168,188,180,195,204,214,226],
  khoa:[0,133,147,93,0,0,217,236,258,102,183,259,94,128,189,151,167,179],
  khang:[0,
    65,69,77,80,85, 93,95,98,101,105, 110,115,120,123,128, 171,186,175,183,189,
    197,198,206,210,219, 217,218,216,224,225, 68,76,74,105,117, 291,293,290,421,419,
    129,135,125,159,168, 236,237,249,273,274, 178,182,185,197,209, 269,83,88,297,298,254,258,142,191]
};

function testBlock(member,n) {
  if(member==='khang' && (n===39 || n===40)) return ['catalog-test',393];
  if(member==='minh') return [n===3?'tests-pay':n===6?'tests-refund':'tests-book',[0,0,107,386,134,134,211,76][n]];
  if(member==='khoi') return [n===10||n===11?'tests-pay':'accounts-test',[0,116,116,116,116,162,188,188,162,162,186,186,253,253,0,253,253,353][n]];
  if(member==='duy') return [n===14?'tests-refund':n===15||n===16?'operations-test':'trips-test',n<=5?66:n<=11?102:n<=13?146:n===14?265:n<=16?133:n<=20?179:220];
  if(member==='khoa') return [n>=14?'reports-test':n>=12?'operations-test':n>=6&&n<=8?'tests-pay':'tests-refund',[0,126,126,73,0,0,209,224,224,73,152,239,77,99,183,148,165,174][n]];
  const index = n>55?[234,54,54,283,283,234,234,124,173][n-56]:[59,90,109,168,196,196,n<34?54:96,283,n<44?124:153,234,173][Math.floor((n-1)/5)];
  return [[54,96,124,153,173].includes(index)?'content-test':'catalog-test',index];
}

export function completeGuides(lessons,files,guides) {
  for(const l of lessons) {
    if(!l.dossier || guides[l.id]) continue;
    const n = Number(l.id.slice(-3));
    const excluded = l.dossier.status.startsWith('Ngoài');
    if (excluded) {
      l.description = 'Q-16 chưa triển khai thao tác này. '+l.dossier.scope;
      l.practice = ['Vì sao cần giữ ID đơn khi khách hủy?', 'Để tra lại ghế, thanh toán và khoản hoàn theo đơn gốc. Router hỗ trợ hủy theo trạng thái, không cho sửa hoặc xóa trực tiếp.'];
      l.check = ['Phân biệt yêu cầu đề xuất với các route đang có.', 'Chọn đúng luồng hủy theo trạng thái của đơn.'];
    }
    const steps = l.member==='khang'? catalog(l,n) : l.member==='minh'? bookings(n)
      : [entry(l),...({duy:trips,khoi:accounts,khoa:operations}[l.member](n)),...template(l,n)];
    const [file,start] = testBlock(l.member,n);
    if(start) {
      const rows = files[file].groups.flat();
      const first = rows.findIndex(r=>r.number===start);
      if(first<0 || !rows[first].text.includes('t.test(')) throw Error(l.id+' test '+start);
      const end = rows.findIndex((r,i)=>i>first && /await t\.test\(/.test(r.text));
      const line = evidence[l.member][n];
      const point = rows.slice(first+1,end<0?undefined:end).find(row=>row.number===line);
      if (!point) throw Error(l.id+' · dòng kiểm thử ngoài nhóm '+line);
      const code = point.text.trim();
      const status = code.match(/, (200|303|404|409|422)\)/)?.[1];
      const expected = {
        200:'200 cho biết máy chủ đã trả nội dung thành công.',
        303:'303 chuyển hướng sau khi xử lý form. Xem địa chỉ đích ở phản hồi.',
        404:'404 cho biết tài nguyên không tồn tại hoặc không được hiển thị cho người gọi.',
        409:'409 báo xung đột với dữ liệu hiện có. Kiểm tra quan hệ phụ thuộc hoặc phiên bản cũ.',
        422:'422 trả lại lỗi dữ liệu. Tìm trường bị từ chối trong yêu cầu.'
      }[status];
      const hint = expected ?? (code.includes('doesNotMatch') ? 'Biểu thức chính quy phải vắng mặt trong nội dung trả về.' :
        code.includes('assert.match') ? 'Biểu thức chính quy trong đối số sau phải khớp nội dung trả về.' :
        code.includes('assert.equal') || code.includes('assert.deepEqual') ? 'So giá trị thực ở đối số đầu với kết quả mong đợi ở đối số sau.' :
        'Lần theo dữ liệu mẫu và kiểm tra kết quả ngay sau thao tác này.');
      steps.push(step(file,'Đối chiếu với kiểm thử',start,'Tình huống|Đọc các bước chuẩn bị trong nhóm test. Tìm thao tác tương ứng với “'+l.title+'”.',
        line,'Kiểm chứng|'+hint+' Đối chiếu với kết quả nghiệp vụ của UC này. '+l.dossier.outcome));
    }
    for (const [i,item] of steps.entries()) {
      item.context = i===0 ? (excluded ? l.description : l.dossier.trigger) : item.file===file ? l.practice[0] :
        item.points.map(p=>p[1]).join(' → ') + ' · ' + files[item.file].summary;
    }
    guides[l.id]=steps;
    l.steps=steps.map(item=>[item.title,item.file,item.points[0][0],item.context]);
    l.files=[...new Set([...steps.map(item=>item.file),...l.files])];
  }
  if(Object.keys(guides).length!==129 || lessons.some(l=>l.dossier && !(guides[l.id]?.length>=3))) throw Error('Thiếu hướng dẫn UC');
}

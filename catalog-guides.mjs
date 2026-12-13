import { step as s } from './guide-steps.mjs';

// Resource-specific anchors in the endpoint list, form definition and query definition.
const resources = [
  ['stations',9,27,15,'Tên, mã và địa chỉ giúp phân biệt các bến trùng tên.',29,'with_point chỉ xuất hiện khi tạo. Bật cờ này để tạo thêm điểm đón trả cùng bến.'],
  ['points',10,34,18,'Nối bến để có tên bến thay vì chỉ thấy station_id.',36,'pickup và dropoff độc lập. Một điểm có thể đón, trả hoặc làm cả hai.'],
  ['routes',11,42,23,'Hành trình lấy từ chuỗi điểm theo thứ tự. Tên tuyến không đủ để suy ra thứ tự này.',46,'with_return yêu cầu thêm một tuyến độc lập theo chiều ngược khi tạo.'],
  ['stops',12,51,26,'Định danh tại đây là position trong một tuyến. Hai tuyến đều có thể có điểm số 1.',52,'Phân biệt vị trí trên hành trình với mã của địa điểm thực tế.'],
  ['layouts',13,56,32,'Sơ đồ ghép các ghế theo tầng, hàng và cột. Số lượng ghế không cho biết bố cục.',57,'Trường seats mang danh sách ghế. Thử theo dõi một ghế đổi vị trí nhưng giữ mã.'],
  ['vehicles',14,63,35,'Mỗi xe tham chiếu sơ đồ riêng qua layout_id. Tên sơ đồ được lấy từ bảng nối.',65,'Người dùng thấy tên sơ đồ nhưng form gửi ID để gán đúng bản ghi.'],
  ['news',15,70,38,'Phần xem trước lấy tiêu đề, slug và trích nội dung để giới hạn dữ liệu danh sách.',71,'published quyết định thời điểm xuất bản, slug là khóa đọc trên đường dẫn công khai.'],
  ['promos',19,93,47,'Phần nội dung nối với điều kiện giảm giá. Một bài giới thiệu có thể chưa có mức giảm.',100,'route_ids rỗng áp dụng mọi tuyến. Danh sách có ID thì giới hạn theo tuyến đã chọn.'],
  ['faqs',16,75,39,'Dùng question làm tiêu đề và answer làm nội dung trả lời.',77,'Câu trả lời đi kèm trạng thái công bố nên khách có thể thấy ít câu hơn admin.'],
  ['policies',18,86,42,'Mỗi hàng là một phiên bản. Tách mã chính sách chung và ID phiên bản gắn với chuyến.',88,'Thời điểm có hiệu lực và thời điểm đăng là hai điều kiện riêng.'],
  ['pages',17,81,40,'Trang có slug để mở bằng URL và có body để trình bày nội dung đầy đủ.',82,'Cùng bộ trường với tin tức nhưng dùng đường dẫn và bố cục trang thông tin.'],
];
const core = (...args) => s('catalog-core',...args);
const http = (...args) => s('catalog-http',...args);
const db = (...args) => s('catalog-db',...args);
function write(key,action) {
  const edit = action === 3, remove = action === 4;
  if (key === 'stops') return core('Sắp lại hành trình',
    99,'Khóa tuyến|Mọi thay đổi thứ tự đều dùng tuyến cha làm điểm đồng bộ.',
    101,'So phiên bản|Nếu thứ tự đã đổi sau lúc mở form, từ chối dùng lại vị trí cũ.',
    ...(edit || remove ? [108,'Kiểm tra chuyến|Khi thay địa điểm hoặc xóa, chặn nếu chuyến còn dùng điểm này.',110,'Rút vị trí cũ|Bỏ phần tử theo chỉ số trước khi tính lại danh sách.'] : []),
    ...(remove ? [125,'Dọn phần dư|Loại các hàng cuối không còn tương ứng sau khi thu ngắn hành trình.'] : [113,'Chèn đúng chỗ|Vị trí trên form bắt đầu từ 1 nên chỉ số mảng bằng position trừ 1.']),
    115,'Kiểm tra toàn tuyến|Đầu và cuối phải phù hợp với vai trò điểm đón trả sau thay đổi.',
    122,'Ghi thứ tự|Trùng cặp tuyến và vị trí thì cập nhật point_id thay vì tạo thêm một vị trí trùng.');
  if (['news','pages','faqs'].includes(key)) return action===2
    ? core('Tạo nội dung',198,'Chọn bộ xử lý|Tin, FAQ và trang tĩnh dùng changeEditorial. Chúng khác nhau ở bảng và trường dữ liệu.',148,'Tạo mới|Truyền ID rỗng cho saveRow vì chưa có bản ghi trước đó.',38,'Lấy mã|INSERT trả ID để controller dựng đường dẫn chi tiết.')
    : core('Chống ghi đè phiên bản mới',149,'Chọn phiên bản|ID chọn bản ghi, xmin phải khớp revision từ lúc mở biểu mẫu.',150,remove?'Xóa có điều kiện|Chỉ xóa khi phiên bản người dùng xác nhận vẫn còn hiện hành.':'Sửa có điều kiện|Chỉ cập nhật phiên bản người dùng đã xem khi mở form.',152,'Đã bị xóa?|Không tác động hàng nào thì kiểm tra ID còn tồn tại hay không.',153,'Có người sửa trước|Nếu bản ghi vẫn còn thì phiên bản đã thay đổi. Yêu cầu mở lại để tránh mất nội dung.');
  if (key==='policies') {
    if (action===2) return core('Tạo mã và phiên bản',232,'Kiểm tra nội dung|Kiểm tra tiêu đề và nội dung trước khi ghi.',233,'Mã chung|Tạo chính sách cha trước để lấy khóa.',234,'Bản đầu|Gắn policy_id vào phiên bản trong cùng giao dịch. Nếu bước này lỗi thì hàng cha cũng không được giữ lại.');
    return core('Bảo vệ phiên bản đã dùng',239,'Khóa bản cha|Đồng bộ các thay đổi cùng một chính sách trước khi khóa phiên bản.',243,'Chặn khi đã dùng|Nếu phiên bản đã gắn với chuyến có sự kiện thì dừng để giữ điều kiện đã công bố.',
      ...(remove ? [245,'Xóa phiên bản|Chỉ xóa ID đã chọn.',247,'Dọn mã chung|Chỉ xóa chính sách cha khi không còn phiên bản khác.'] :
        edit ? [256,'So quy tắc|Kiểm tra nội dung mới với tỷ lệ hoàn đang có.',257,'Lưu phiên bản|Chỉ sửa hàng có ID tương ứng sau khi các điều kiện đều đạt.'] :
        [251,'Kiểm tra tỷ lệ|Kiểm tra tỷ lệ mới có phù hợp với nội dung đã lưu không.',253,'Một mức cho một phiên bản|Nếu đã có quy tắc thì thay refund_bps cho cùng version_id.']));
  }
  if (key==='promos') return remove ? core('Xóa ưu đãi',264,'Khóa mã|Đọc và khóa đúng ưu đãi trước khi dọn điều kiện.',265,'Dọn điều kiện|Xóa điều kiện theo promo_id trong giao dịch.',266,'Xóa nội dung|Nếu ràng buộc dữ liệu chặn xóa, cả phần điều kiện cũng được khôi phục.')
    : core('Đồng bộ ưu đãi',269,'So mô tả|Dừng khi mô tả và điều kiện giảm không hợp lệ.',272,edit?'Cập nhật bài|Dùng ID hiện tại để giữ liên kết của chương trình.':'Tạo bài|Lấy promoId vừa sinh làm khóa cho mức giảm và tuyến.',274,'Chỉ đăng tin|Khi thiếu loại giảm, dọn điều kiện cũ nếu có rồi trả về.',280,'Lưu mức giảm|Khi có điều kiện, cập nhật loại và giá trị theo promo_id.',284,'So phạm vi|Tính tuyến thêm và tuyến bỏ để chỉ ghi phần thay đổi.');
  if (remove) return core('Xóa đúng bản ghi',200,'Chọn nhánh xóa|Đi vào remove trước các nhánh tạo hay sửa.',201,'Khóa theo ID|Giữ ổn định bản ghi trong lúc xử lý yêu cầu.',202,'Thực hiện xóa|Nếu có liên kết ngăn xóa, lỗi ràng buộc đi ra khỏi giao dịch.',{stations:157,points:158,routes:159,layouts:160,vehicles:161}[key],'Lý do có thể bị chặn|Đây là nhóm liên kết dùng để giải thích xung đột cho admin. Đối chiếu với màn hình xác nhận.');
  if (key==='stations'&&!edit) return core('Bến và điểm đi kèm',70,'Tạo bến|Lấy ID bến vừa tạo trước khi tạo điểm.',71,'Tùy chọn|Nếu không bật with_point thì hàm trả luôn ID bến.',72,'Thêm điểm|Lưu thêm điểm trong cùng giao dịch. Lỗi ở đây cũng hủy việc tạo bến.');
  if (key==='routes'&&!edit) return core('Hai đầu của tuyến',81,'Khác nhau|Không cho chọn cùng một điểm đầu và cuối.',84,'Lưu thứ tự|Lưu các điểm theo thứ tự trên tuyến vừa tạo.',86,'Đảo chiều|Đảo bản sao danh sách để giữ nguyên chiều đi.',87,'Kiểm tra lần nữa|Điểm chỉ cho trả ở chiều đi có thể không cho đón ở chiều về.');
  if (key==='layouts') return core('Đối chiếu từng ghế',135,'Mã sơ đồ|Lưu tên trước để biết layoutId dùng cho ghế.',137,'Tra theo mã|Lập bảng tra ghế cũ bằng code. Sơ đồ mới bắt đầu với tập rỗng.',139,'Tìm ghế cần bỏ|Ghế biến mất hoặc đổi vị trí không còn khớp với bản cũ.',142,'Chỉ ghi phần mới|Chỉ chèn ghế thêm hoặc thay đổi, nhờ vậy ghế giữ nguyên vẫn giữ ID.');
  if (key==='points'&&edit) return core('Điểm đang làm đầu tuyến',210,'Kiểm tra tác động|Gọi checkPointChange trước khi sửa cờ đón trả.',57,'Đủ hai vai trò|Nếu cả hai cờ đều bật thì không có vai trò bị mất.',66,'Ngăn mất điểm đầu hoặc cuối|Nếu tắt vai trò đang cần ở đầu hoặc cuối tuyến, báo xung đột trước khi ghi.',211,'Cập nhật|Chỉ ghi sau khi qua kiểm tra.');
  if (key==='vehicles') return core('Xe cần có ghế',215,'Đọc sơ đồ|Dùng layout_id đã chọn để tìm sơ đồ.',216,'Sơ đồ đã mất|Nếu sơ đồ bị xóa sau khi mở form, dừng tại đây.',218,'Kiểm tra ghế|Một sơ đồ có tên nhưng rỗng chưa thể dùng cho xe.',220,edit?'Ghi thay đổi|Truyền ID xe tới saveRow để sửa đúng xe.':'Thêm xe|Truyền dữ liệu đã chuẩn hóa tới saveRow để lấy ID mới.');
  return edit ? core('Ghi thay đổi',220,'Đường ghi chung|Không kích hoạt nhánh tạo kèm điểm hoặc chiều về khi đã có ID.',34,'Khóa hàng|Đọc lại đúng bản ghi trước khi sửa.',35,'Cập nhật|Điều kiện ID giới hạn phạm vi thay đổi, không tạo lại đối tượng.')
    : core('Thêm điểm',220,'Đường ghi chung|Điểm mới không có ID nên không qua nhánh kiểm tra thay đổi của điểm cũ.',38,'Ghi một hàng|CSDL trả mã định danh mới.',39,'Trả mã|Controller dùng ID này để mở đúng điểm vừa thêm.');
}

export function catalog(l,n) {
  const publicPage = n>56;
  const index = publicPage ? [6,6,7,7,9,9,8,10][n-57] : n===56 ? 9 : Math.floor((n-1)/5);
  const a = publicPage ? Number([58,60,62,64].includes(n)) : n===56 ? 5 : (n-1)%5;
  const [key,endpoint,path,table,definition,field,meaning] = resources[index];
  const name = l.group.toLowerCase();
  const view = l.files.find(id=>id.startsWith('template-'));
  const routeLine = publicPage ? (a ? 60 : 59) : [40,43,41,44,45,46][a];
  const route = s('catalog-route',l.title,
    publicPage ? endpoint+8 : endpoint,'Quyền thao tác|Danh sách của '+key+' cho biết thao tác nào được đăng ký trong router '+(publicPage?'công khai.':'quản trị.'),
    ...(publicPage ? [55,'URL công khai|Lấy đường dẫn dành cho khách từ cấu hình '+key+'.'] : [32,'Quyền quản trị|Middleware chặn người không có vai trò admin trước khi chạy action.',37,'Ghép URL|Riêng điểm dừng cần thêm routeId vì vị trí chỉ duy nhất trong từng tuyến.']),
    routeLine,'Theo đúng phương thức|'+['GET nhận bộ lọc trên query string.','GET theo itemId mở đúng bản ghi.','GET dựng form trống, POST gửi dữ liệu mới.','GET điền dữ liệu hiện tại, POST cập nhật đúng ID.','GET chỉ xem trước. Cần POST để xóa.','Đường dẫn hoàn tiền gắn với phiên bản chính sách được chọn.'][a],
    ...(n===64?[58,'Đường dẫn tắt|/gioi-thieu đi cùng action detail nhưng dùng slug mặc định.']:[]));
  const setup = s('catalog-fields','Đọc cấu hình '+name,path,'Định tuyến|Đối chiếu path của '+key+' với URL vừa ghép. '+(publicPage?'Nếu có publicPath thì đường dẫn công khai ưu tiên giá trị đó.':'Tên hiển thị và đường dẫn được khai báo riêng.'),field,'Dữ liệu riêng|'+meaning,
    [111,112,113,114,115,116,117,121,118,120,119][index],'Cột dữ liệu|Đây là các khóa hiển thị trong bảng quản trị. Đối chiếu chúng với các thuộc tính mà model trả về.');
  const query = db('Chọn dữ liệu '+name,table,'Nguồn bản ghi|'+definition,77,'Tạo truy vấn|def.table được chọn từ cấu hình của '+key+'. Knex mới dựng câu truy vấn tại đây.',78,'Bổ sung dữ liệu|Mỗi phép nối được cấu hình sẽ thêm dữ liệu liên quan và vẫn giữ hàng gốc nếu bên phải rỗng.',
    ...(key==='stops'?[98,'Khoanh vùng|Giới hạn trong tuyến cha trước khi xét vị trí.']:[]),
    ...(a===1 ? [99,'Tìm theo khóa|Nếu có id thì dùng khóa riêng của tài nguyên, mặc định là id. Với slug, controller bổ sung điều kiện sau.'] :
      [101,'Thoát ký tự đặc biệt|Dấu % và _ do người dùng nhập phải mang nghĩa ký tự khi tìm kiếm.',103,'Ghép điều kiện|Mỗi cột tìm kiếm của '+key+' là một lựa chọn trong cùng nhóm OR.']));
  const list = http('Đọc bộ lọc và trang',29,'Đọc query|Lấy từ khóa, số trang và hàm tạo URL để giữ bộ lọc khi chuyển trang.',34,'Chọn truy vấn|FAQ công khai đi qua publishedFaqs. Các danh sách khác dùng catalogQuery.',36,'Đọc thêm một hàng|Nếu trang có 10 chỗ, đọc tối đa 11 hàng. Hàng thứ 11 chỉ để báo còn trang sau.');
  const selected = http('Xác định bản ghi',124,'Đọc khóa|'+(key==='stops'?'Chuyển itemId thành vị trí của điểm trên tuyến hiện tại.':'Kiểm tra định dạng ID trước khi truy vấn.'),128,'Đọc lại dữ liệu|Gắn kết quả tra cứu vào res.locals.record để các action dùng cùng bản ghi.',129,'Dừng khi thiếu|Không tìm thấy ID thì trả 404 thay vì tiếp tục dùng dữ liệu rỗng.');
  if (publicPage) {
    const visible = db('Được phép công khai?',118,'Áp dụng bộ lọc|publicOnly kích hoạt visibleContent trước khi chạy truy vấn.',57,'Ngày xuất bản|Chỉ nhận bản ghi có published_at không muộn hơn hiện tại. Bản nháp có giá trị null cũng bị loại.',
      ...(key==='promos'?[59,'Khoảng áp dụng|Đã công bố vẫn phải thỏa mốc bắt đầu và kết thúc khuyến mãi.']:key==='policies'?[62,'Hiệu lực|Phiên bản phải bắt đầu có hiệu lực.',63,'Loại bản cũ|Loại phiên bản nếu đã có bản mới hơn của cùng chính sách thỏa điều kiện công bố và hiệu lực.']:key==='news'?[119,'Ưu tiên tin mới|Xếp thời điểm đăng giảm dần trước khi giới hạn trang.']:[123,'Thứ tự ổn định|Với tài nguyên này, ID giảm dần giúp phân định thứ tự.']));
    const presentation = a ? s(view,'Đọc nội dung',key==='pages'?4:6,'Thông tin đầu trang|Lấy dữ liệu do controller đã định dạng cho trang chi tiết.',key==='pages'?5:7,'Nội dung|card.body dùng cú pháp Handlebars có escape. Kiểm tra kết quả với văn bản có ký tự HTML.')
      : key==='faqs' ? s(view,'Mở câu hỏi',3,'Đích cụ thể|focusedFaq phân biệt liên kết tới một câu hỏi với màn hình tìm kiếm.',14,'Duyệt kết quả|Mỗi phần tử cards chứa một cặp câu hỏi và trả lời được phép hiển thị.')
      : s('public-cards','Mở từng kết quả',3,'Duyệt danh sách|Mỗi card tương ứng một kết quả đã qua điều kiện công bố.',7,'Đi sang chi tiết|href đã chứa định danh phù hợp. label là phần văn bản khách bấm.');
    return [route,setup,a?http('Đọc đường dẫn',301,'Ưu tiên tham số|Dùng itemId trên URL, nếu thiếu mới lấy aliasSlug.',306,'Yêu cầu dữ liệu công khai|Chỉ tra trong phạm vi khách được xem.',307,'Khóa công khai|Tin, trang tĩnh và ưu đãi dùng slug. Chính sách dùng ID.'):list,query,visible,
      a?http('Giải quyết kết quả',308,'Lấy một bản ghi|Đây là lúc truy vấn đã ghép bộ lọc được thực thi.',309,'Không công khai|ID sai và tài liệu chưa công khai cùng dẫn đến 404.',311,'Chọn mẫu|Trang tĩnh dùng pages/detail. Các mục khác dùng site/catalog/detail.'):
      http('Phân trang',37,'Kiểm tra câu hỏi|Nếu đang truy cập trực tiếp một FAQ không khả dụng thì trả 404.',51,'Chỉ hiện đủ trang|Bỏ hàng dự phòng rồi chuyển từng dòng thành dữ liệu hiển thị.',53,'Đi tiếp|Chỉ có link trang tiếp theo khi tìm thấy hàng dư.'),presentation];
  }
  if (!a) return [route,setup,s(view,'Nhập điều kiện',11,'Gửi GET|Thay đổi bộ lọc sẽ tải lại danh sách, không ghi dữ liệu.',15,'Từ khóa|name=q là khóa mà pagination đọc trên URL.'),list,query,
    http('Đóng gói kết quả',51,'Đổi hàng thành card|Cắt đúng số dòng trước khi dựng nhãn và dữ liệu từng ô.',53,'Trang sau|Liên kết chỉ xuất hiện nếu có hàng dư.'),
    s(view,'Đối chiếu bảng',39,'Đầu cột|Thứ tự cột theo cấu hình của '+key+'.',44,'Mỗi bản ghi một hàng|Nếu cards rỗng thì vòng lặp không tạo hàng dữ liệu.',47,'Giá trị|So thứ tự cells với tiêu đề để hiểu cách dùng một view cho nhiều tài nguyên.')];
  if (a===1) return [route,setup,selected,query,db('Đọc quan hệ',88,'Chế độ chi tiết|Bật detail để bổ sung dữ liệu mà bảng danh sách không cần.',89,'Nạp liên kết|catalogRelations bổ sung số liệu tham chiếu theo tài nguyên đang xem.'),
    http('Chuyển sang view',279,'Dựng card|Từ record tạo nhãn, thông tin và liên kết theo cấu hình.',281,'Thao tác tiếp theo|shortcuts được tính dựa trên tài nguyên và bản ghi.'),
    s(view,'Đọc chi tiết',6,'Thông tin chính|Partial facts nhận các cặp nhãn và giá trị.',12,'Kiểm tra phụ thuộc|Khối liên quan chỉ xuất hiện khi có dữ liệu quan hệ.',22,'Điều hướng|Mỗi shortcut dẫn sang thao tác liên quan tới bản ghi.')];
  const remove=a===4;
  const form = remove ? s(view,'Xác nhận xóa',7,'Đọc lại thông tin|Kiểm tra đúng đối tượng trước khi gửi.',14,'POST|Form gửi tới URL xóa đã gắn ID.',17,'Xác nhận chủ động|Chỉ nút xóa gửi confirm bằng 1.')
    :s(view,'Dựng biểu mẫu',7,'Địa chỉ nhận|actionUrl phân biệt thêm mới, sửa và cập nhật tỷ lệ.',8,'Chống gửi giả|Token CSRF được gửi kèm yêu cầu ghi.',11,'Trường dữ liệu|Các trường cơ bản lấy từ fields. Trường nâng cao được tách xuống dưới.');
  const submit = remove ? http('Chặn xóa thiếu xác nhận',186,'Nhánh remove|Không lấy lại dữ liệu sửa từ body khi xóa.',187,'Kiểm tra xác nhận|Thiếu confirm bằng 1 thì trả lại trang xác nhận với 422.',198,'Chuyển tới service|Truyền ID và người thực hiện cùng dữ liệu kiểm tra phiên bản.')
    :http('Xử lý biểu mẫu',189,'Chọn trường|Dựa vào action để phân biệt trường tạo mới, tỷ lệ hoàn và chỉnh sửa.',190,'Đọc đầu vào|Chỉ chuyển các trường được cấu hình qua catalogInput.',192,'Kiểm tra dữ liệu|Nếu errors có bất kỳ khóa nào thì dừng trước khi ghi.',193,'Báo lỗi|Nếu có lỗi, dựng lại form với 422 trước khi ghi dữ liệu.');
  const validation = s('catalog-input','Chuẩn hóa giá trị',117,'Đọc từng trường|readField chuyển dữ liệu từ form thành kiểu đã cấu hình và gom lỗi theo tên trường.',
    ...(key==='promos'?[126,'Thời hạn|Mốc kết thúc phải sau mốc bắt đầu.',131,'Phần trăm|Đổi tỷ lệ sang điểm cơ bản, ví dụ 5% thành 500.']:key==='layouts'?[40,'Tách tọa độ|Đọc tầng, hàng và cột từ từng dòng khai báo ghế.',45,'Tránh trùng|Chặn cả mã trùng lẫn hai ghế cùng tọa độ.']:key==='points'?[123,'Cờ phục vụ|Phải chọn ít nhất đón hoặc trả.']:key==='vehicles'?[124,'Chuẩn hóa biển|Đổi chữ trên biển số thành chữ hoa trước khi lưu.']:a===5?[56,'Tỷ lệ hoàn|Nhân phần nguyên với 100 và ghép phần lẻ để tránh lưu tỷ lệ bằng số thực.']:[]),
    139,'Trả kết quả|Controller chỉ chuyển values tới service sau khi errors rỗng.');
  return [route,setup,...(a!==2?[selected]:[]),form,submit,...(remove?[]:[validation]),
    core('Giao dịch ghi',192,'Cùng giao dịch|Nếu bất kỳ bước ghi nào ném lỗi, các thay đổi trong transaction được hoàn tác.',194,'Kiểm tra lại quyền|Dùng danh tính người đang thao tác để kiểm tra quyền admin ở thời điểm ghi.'),
    write(key,a),http('Sau khi ghi',199,'Chuyển trang|'+(remove?'Sau khi xóa, trả 303 về danh sách.':'Trả 303 tới bản ghi sau khi service hoàn tất.'),201,'Phân loại lỗi|catalogProblem chuyển xung đột nghiệp vụ thành thông báo. Lỗi chưa biết được ném tiếp.',remove?204:207,'Giữ ngữ cảnh|Lỗi hợp lệ được trả về đúng màn hình để người dùng xem và xử lý.')];
}

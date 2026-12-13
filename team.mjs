export const members = [
  { id: 'minh', name: 'Minh', domain: 'Đặt vé', summary: 'Ghế theo chặng, giữ chỗ, ưu đãi, SePay, tra cứu và hủy vé.', count: 7 },
  { id: 'khoi', name: 'Khôi', domain: 'Tài khoản', summary: 'Đăng ký, OTP, phiên đăng nhập, hồ sơ, lịch sử và phân quyền người dùng.', count: 17 },
  { id: 'khang', name: 'Khang', domain: 'Danh mục', summary: 'Danh mục chuyến xe và nội dung công khai, từ bến/điểm dừng đến chính sách và ưu đãi.', count: 64 },
  { id: 'duy', name: 'Duy', domain: 'Chuyến xe', summary: 'Lập lịch, quản lý điểm dừng, mở bán, vận hành chuyến và tìm chuyến công khai.', count: 21 },
  { id: 'khoa', name: 'Khoa', domain: 'Vận hành', summary: 'Quản trị đơn, vé điện tử, email, hoàn tiền, soát vé, báo cáo và trợ lý AI NVIDIA.', count: 20 },
];

const fileDefs = {
  'account-route': ['src/routes/accounts/accounts.routes.js','Route','Gắn các URL đăng ký, OTP, đăng nhập và hồ sơ, kèm chính sách vai trò và giới hạn tần suất.'],
  'user-route': ['src/routes/accounts/users.routes.js','Route','Các URL quản trị tài khoản có lớp yêu cầu vai trò admin.'],
  'account-http': ['src/controllers/accounts/accounts.controller.js','Controller','Đọc form tài khoản, chuyển yêu cầu sang service và điều hướng sau khi đăng nhập/đăng xuất.'],
  'user-http': ['src/controllers/accounts/users.controller.js','Controller','Hiển thị danh sách và xử lý thay đổi tài khoản trong khu quản trị.'],
  'account-core': ['src/services/accounts/accounts.service.js','Service','Điều phối tài khoản, mã OTP, gửi thư và phiên đăng nhập.'],
  'user-core': ['src/services/accounts/users.service.js','Service','Chặn thao tác quản trị nguy hiểm, áp dụng quyền và lưu cập nhật hồ sơ.'],
  'user-db': ['src/models/accounts/users.model.js','Model','Truy vấn hồ sơ, credentials, danh sách và cập nhật vai trò.'],
  'otp-db': ['src/models/accounts/tokens.model.js','Model','Phát hành, xác minh, tiêu thụ và vô hiệu hóa mã OTP.'],
  'session-db': ['src/models/accounts/sessions.model.js','Model','Tạo, tra cứu và thu hồi phiên trên PostgreSQL.'],
  'accounts-test': ['test/accounts.test.js','Kiểm thử','Kiểm thử HTTP của tài khoản, phiên, OTP và quyền quản trị trên dữ liệu thử.'],
  'catalog-route': ['src/routes/catalog/catalog.routes.js','Route','Dựng route dùng chung từ tài nguyên và thao tác, tách quản trị khỏi nội dung công khai.'],
  'catalog-fields': ['src/controllers/catalog/catalog-fields.js','Cấu hình','Định nghĩa URL, cột, trường form và cách chuyển từng bản ghi danh mục thành dữ liệu hiển thị.'],
  'catalog-http': ['src/controllers/catalog/catalog.controller.js','Controller','Đọc bộ lọc, nạp quan hệ cha, kiểm tra form và dựng view danh mục dùng chung.'],
  'catalog-core': ['src/services/catalog/catalog.service.js','Service','Ghi danh mục trong giao dịch và bảo vệ dữ liệu được chuyến hoặc booking sử dụng.'],
  'catalog-db': ['src/models/catalog/catalog.model.js','Model','Dựng truy vấn theo tài nguyên, ID, tuyến, bộ lọc hoặc phạm vi công khai.'],
  'catalog-review': ['src/models/catalog/catalog-relations.model.js','Model','Dữ liệu quan hệ và phụ thuộc của bản ghi danh mục.'],
  'catalog-test': ['test/catalog.test.js','Kiểm thử','Kiểm thử HTTP các tài nguyên danh mục và ràng buộc của tuyến, điểm, xe, ghế.'],
  'content-test': ['test/content.test.js','Kiểm thử','Kiểm thử việc soạn thảo, công khai và chỉnh sửa nội dung theo các trạng thái.'],
  'faq-core': ['src/services/catalog/faqs.service.js','Service','Tìm câu trả lời từ FAQ công khai với dữ liệu nhập đã chuẩn hóa.'],
  'trip-route': ['src/routes/trips/trips.routes.js','Route','Root quản trị chuyến, các route điểm dừng, xe, mở bán và chuyển trạng thái.'],
  'trip-http': ['src/controllers/trips/trips.controller.js','Controller','Nhận lệnh quản trị chuyến, giải mã form và điều phối các action.'],
  'trip-core': ['src/services/trips/trips.service.js','Service','Bảo vệ lịch xe, thứ tự điểm dừng, giá chặng và quy tắc mở bán trong transaction.'],
  'trip-db': ['src/models/trips/trips.model.js','Model','Đọc và ghi chuyến, chặng, thông tin xe và điểm dừng qua PostgreSQL.'],
  'site-route': ['src/routes/site/site.routes.js','Route','Điểm vào trang chủ, tìm chuyến, kết quả AJAX, gợi ý và chi tiết chuyến.'],
  'site-search': ['src/controllers/trips/trip-search.controller.js','Controller','Chuẩn hóa tìm kiếm, chuyển dữ liệu sang trang chủ, kết quả hoặc chi tiết chuyến.'],
  'site-search-db': ['src/models/trips/trip-search.model.js','Model','Tìm các chặng mở bán, lọc độ khả dụng, chọn thứ tự và phân trang kết quả.'],
  'site-search-js': ['public/trip-search.js','Trình duyệt','Cập nhật nội dung tìm chuyến khi thay đổi form, sắp xếp hoặc bộ lọc.'],
  'trips-test': ['test/trips.test.js','Kiểm thử','Kiểm tra luồng quản trị chuyến và tìm chuyến công khai qua HTTP.'],
  'admin-book-route': ['src/routes/bookings/admin-bookings.routes.js','Route','Đặt hộ, duyệt đơn, hủy thay và ghi nhận hoàn bằng các route có quyền admin.'],
  'admin-book-http': ['src/controllers/bookings/admin-bookings.controller.js','Controller','Đọc bộ lọc đơn, chọn chuyến để đặt hộ, hiển thị chi tiết và nhận thao tác hoàn.'],
  'ticket-route': ['src/routes/tickets/tickets.routes.js','Route','URL quản trị thư vé, chi tiết kết quả gửi và thao tác gửi lại.'],
  'ticket-http': ['src/controllers/tickets/tickets.controller.js','Controller','Kiểm tra vé thuộc đơn, render vé và quản lý tình trạng gửi email.'],
  'ticket-db': ['src/models/tickets/tickets.model.js','Model','Đọc vé theo booking, danh sách email và hàng chờ gửi vé.'],
  'mail-core': ['src/services/tickets/ticket-mail.js','Worker','Chuẩn bị QR, gửi email, theo dõi kết quả và xử lý yêu cầu gửi lại.'],
  'operations-route': ['src/routes/trips/operations.routes.js','Route','Đường dẫn vận hành cho staff và admin, gồm hành khách và xác nhận soát vé.'],
  'operations-http': ['src/controllers/trips/operations.controller.js','Controller','Đọc chuyến trong phạm vi vai trò, trình bày hành khách, xem trước và xác nhận soát vé.'],
  'operations-db': ['src/models/trips/operations.model.js','Model','Truy vấn người đi theo chuyến và gọi hàm ghi lượt check-in.'],
  'operations-core': ['src/services/trips/operations.service.js','Service','Chuyển lỗi check-in từ PostgreSQL thành lỗi nghiệp vụ dùng cho giao diện.'],
  'reports-route': ['src/routes/reports/reports.routes.js','Route','Các URL dashboard, doanh thu, vé bán và tỷ lệ lấp đầy, giới hạn admin.'],
  'reports-http': ['src/controllers/reports/reports.controller.js','Controller','Áp dụng bộ lọc, chọn loại báo cáo và chuẩn bị số liệu cho view.'],
  'report-core': ['src/services/reports/reports.service.js','Service','Lấy các tập số liệu tổng quan dùng cho dashboard.'],
  'report-db': ['src/models/reports/reports.model.js','Model','Đọc theo cửa sổ ngày, tuyến và loại báo cáo với công thức theo nguồn dữ liệu.'],
  'report-shape': ['src/controllers/reports/report-display.js','Giao diện','Nhãn và định dạng giá, vé, tỷ lệ để báo cáo có thể đọc thống nhất.'],
  'assistant-route': ['src/routes/assistant/assistant.routes.js','Route','URL trang trò chuyện và endpoint nhận tin nhắn.'],
  'assistant-http': ['src/controllers/assistant/assistant.controller.js','Controller','Kiểm tra input hội thoại và điều phối phản hồi có giới hạn.'],
  'assistant-core': ['src/services/assistant/assistant.service.js','Service','Định tuyến ý định sang tìm chuyến, tra cứu vé hoặc truy xuất nội dung chính sách.'],
  'assistant-knowledge': ['src/services/assistant/knowledge.js','Service','Phân tích cụm từ và truy xuất nội dung từ FAQ/chính sách đang công khai.'],
  'assistant-language': ['src/services/assistant/language.js','Validation','Chuẩn hóa ngôn ngữ nhập, mốc thời gian và định danh tra cứu.'],
  'assistant-test': ['test/assistant.test.js','Kiểm thử','Kiểm tra quyền tra cứu, phản hồi có nguồn và các luồng hỏi chuyến thực sự.'],
  'reports-test': ['test/reports.test.js','Kiểm thử','Đối chiếu số tổng hợp và mẫu số tỷ lệ lấp đầy trên dữ liệu thử.'],
  'operations-test': ['test/operations.test.js','Kiểm thử','Đối chiếu danh sách hành khách và các điều kiện check-in thử nghiệm.'],
};

const ref = (file, line, title, description) => [title, file, line, description];
const html = (path, read) => {
  const id = 'template-' + path.replace(/[/.]/g, '-');
  if (!fileDefs[id]) {
    read(path);
    fileDefs[id] = [path, 'Giao diện', 'Mẫu Handlebars nhận dữ liệu đã chuẩn bị từ controller và dựng giao diện của thao tác này.'];
  }
  return id;
};

function flowFactory(read) {
  const view = (path, description) => ref(html(path, read), 1, 'Xem giao diện', description ?? 'Tìm các trường được render và URL mà trang sử dụng để gửi bước kế tiếp.');
  const route = (id, line, description) => ref(id, line, 'Điểm vào HTTP', description);
  const controller = (id, line, description) => ref(id, line, 'Theo action của controller', description);
  const data = (id, line, description) => ref(id, line, 'Theo dữ liệu và quy tắc', description);

  const account = [
    [9,40,'register','account-core',48,'Tạo user với vai trò do server chọn. Tài khoản cần xác thực trước khi dùng luồng khách.','otp-db'],
    [10,86,'verify','account-core',96,'Xác nhận OTP gắn với email rồi đánh dấu xác thực và cài mật khẩu khi luồng yêu cầu.','otp-db'],
    [11,106,'resend','account-core',77,'Dùng cùng quy tắc giới hạn tần suất và thời gian chờ để gửi lại OTP.','otp-db'],
    [12,59,'login','account-core',126,'Kiểm mật khẩu và trạng thái xác thực trước khi tạo phiên; điều hướng theo vai trò.','session-db'],
    [13,80,null,'session-db',20,'Thu hồi phiên hiện tại và dọn cookie khỏi trình duyệt.','session-db'],
    [14,106,'forgot','account-core',163,'Khởi tạo yêu cầu khôi phục với phản hồi phù hợp để kiểm soát lộ thông tin tài khoản.','otp-db'],
    [15,128,'reset','account-core',145,'Dùng OTP còn hiệu lực, lưu mật khẩu mới và thu hồi các phiên của tài khoản.','otp-db'],
    [16,151,'profile','user-db',7,'Tải hồ sơ dùng danh tính gắn trên phiên hiện hành.','user-db'],
    [16,162,'profile','user-core',5,'Chỉ cập nhật các trường hồ sơ mà server cho phép và giữ định danh người đang đăng nhập.','user-db'],
  ];
  const userAdmin = [
    [9,43,'index','user-db',53,'Giới hạn quyền admin, lọc theo role và tìm kiếm rồi áp dụng phân trang.'],
    [11,59,'detail','user-db',90,'Lấy đúng tài khoản đã chọn cùng phần lịch sử liên quan cho màn hình quản trị.'],
    [10,76,'create','account-core',48,'Admin nhập mật khẩu ban đầu. Service xác minh quyền và đánh dấu email đã xác thực.'],
    [12,94,'edit','user-core',13,'Đổi các trường hồ sơ qua transaction và kiểm tra lại quyền actor.'],
    [14,133,'delete','user-core',13,'Kiểm tra các liên kết và bảo vệ admin cuối trước thao tác xóa.'],
    [13,108,'role','user-core',13,'Kiểm tra role hợp lệ, bảo vệ admin cuối và thu hồi phiên khi đổi quyền.'],
  ];

  function khoi(number) {
    if (number === 10 || number === 11) {
      return { group: 'Hồ sơ và lịch sử', steps: [
        route('routes', number === 10 ? 39 : 40, 'Middleware customer và historyOnly giới hạn dữ liệu vào đúng chủ tài khoản.'),
        controller('booking', number === 10 ? 222 : 188, 'Đọc từ phiên hiện tại và truy vấn phạm vi của chủ trước khi render.'),
        data('book-model', number === 10 ? 98 : 69, 'Model ràng buộc kết quả theo userId để không trả đơn của tài khoản khác.'),
        view(number === 10 ? 'views/site/bookings/history.hbs' : 'views/site/bookings/detail.hbs'),
      ], extras: ['accounts-test','access'] };
    }
    if (number < 10) {
      const [r, c, template, service, line, notes, support] = account[number - 1];
      return { group: number <= 3 ? 'Đăng ký và xác thực' : number <= 5 ? 'Phiên đăng nhập' : number <= 7 ? 'Khôi phục mật khẩu' : 'Hồ sơ và lịch sử',
        steps: [route('account-route',r,'GET mở trang khi có form; POST chuyển thao tác đến action và áp dụng middleware ghi trong route.'),controller('account-http',c,notes),data(service,line,notes),...(template ? [view('views/accounts/' + template + '.hbs')] : [])],
        extras: [support,'accounts-test'] };
    }
    const [r,c,template,service,line,notes] = userAdmin[number - 12];
    return { group: 'Quản trị người dùng', steps: [route('user-route',r,'Router quản trị yêu cầu admin và lấy userId với thao tác theo bản ghi.'),controller('user-http',c,notes),data(service,line,notes),view('views/admin/users/' + template + '.hbs')], extras: ['user-db','accounts-test'] };
  }

  const resources = [
    ['Bến xe','stations','Tạo bến có thể kèm điểm đón/trả khi form bật lựa chọn.',69],
    ['Điểm đón và trả','points','Cờ pickup/dropoff và bến tham chiếu ảnh hưởng tuyến và chuyến.',56],
    ['Tuyến xe','routes','Tuyến mới lấy điểm đầu/cuối và có thể dựng tuyến chiều ngược.',79],
    ['Điểm dừng tuyến','stops','Mỗi bản ghi thuộc một tuyến; thay đổi thứ tự cần kiểm tra revision và điểm phụ thuộc.',98],
    ['Sơ đồ ghế','layouts','Ghi sơ đồ kiểm tra mã và vị trí, đồng thời bảo vệ sơ đồ đã được sử dụng.',134],
    ['Xe','vehicles','Bản ghi xe gắn biển số với một layout; thay đổi phải hợp lệ với dữ liệu tham chiếu.',191],
    ['Tin tức','news','Bản nháp và thời gian công khai được xét khi đọc nội dung; sửa dùng revision.',147],
    ['Khuyến mãi','promos','Mã, thời điểm, mức giảm, điều kiện và phạm vi tuyến đi cùng bản ghi.',262],
    ['FAQ','faqs','Câu hỏi và trả lời dựa trên trạng thái xuất bản và mốc thời gian.',147],
    ['Chính sách','policies','Khi đổi chính sách cần bảo vệ những phiên bản đã được chuyến tham chiếu.',229],
    ['Trang tĩnh','pages','Trang dùng slug và chỉ được đọc ở phía khách khi đã công khai.',147],
  ];
  const catalogOps = [
    [40,272,'index','Đọc danh sách với điều kiện tìm kiếm và phân trang, rồi dựng các hàng có link chi tiết.'],
    [43,282,'detail','Nạp đúng bản ghi và các liên kết liên quan trước khi dựng trang chi tiết.'],
    [41,181,'form','GET dựng form; POST kiểm tra và ghi dữ liệu dựa trên cấu hình tài nguyên.'],
    [44,181,'form','Action edit đọc bản ghi cũ và áp dụng kiểm tra kiểu dữ liệu, quy tắc nghiệp vụ và revision khi có.'],
    [45,168,'delete','Admin xem trước thông tin rồi gửi xác nhận; service và database kiểm tra phụ thuộc trước khi xóa.'],
  ];
  const publicContent = [
    ['Tin tức công khai', 'news','index',59], ['Tin tức công khai','news','detail',60],
    ['Ưu đãi công khai','promos','index',59], ['Ưu đãi công khai','promos','detail',60],
    ['Chính sách công khai','policies','index',59], ['Chính sách công khai','policies','detail',60],
    ['FAQ công khai','faqs','faqs',59], ['Trang tĩnh công khai','pages','detail',58],
  ];
  function khang(number) {
    if (number <= 55) {
      const [group, key, rule, service] = resources[Math.floor((number - 1) / 5)];
      const action = (number - 1) % 5;
      const [r,c,template,logic] = catalogOps[action];
      return { group, steps: [
        route('catalog-route',r,logic),
        ref('catalog-fields','  ' + key + ': {','Cấu hình riêng của ' + group.toLowerCase(),rule),
        controller('catalog-http',c,logic),
        action <= 1 ? data('catalog-db',71,'Query ghép dữ liệu của tài nguyên và giới hạn bởi phạm vi tìm kiếm hoặc ID.') : data('catalog-core',action === 4 ? 191 : service,rule),
        view('views/admin/catalog/' + template + '.hbs'),
      ], extras: [key === 'news' || key === 'faqs' || key === 'pages' ? 'content-test' : 'catalog-test', ...(action === 4 ? ['catalog-review'] : []), ...(key === 'layouts' ? ['seat-plan'] : [])] };
    }
    if (number === 56) return { group: 'Chính sách', steps: [
      route('catalog-route',46,'Route hoàn tiền thuộc tài nguyên chính sách, có kiểm tra bản ghi trước khi nhận form.'),
      controller('catalog-http',181,'Đọc tỷ lệ và chuyển action refund qua service.'),
      data('catalog-core',229,'Lưu tỷ lệ vào phiên bản chính sách phù hợp và bảo vệ dữ liệu chuyến đang tham chiếu.'),
      view('views/admin/catalog/form.hbs'),
    ], extras: ['catalog-test','refund-model'] };
    const [group,key,kind,r] = publicContent[number - 57];
    const listing = kind !== 'detail';
    return { group, steps: [
      route('catalog-route',number === 64 ? 57 : r,'Route công khai được đăng ký riêng từ tài nguyên và dạng URL tương ứng.'),
      ref('catalog-fields','  ' + key + ': {','Định dạng dữ liệu','Đọc cấu hình tên đường dẫn và trường slug/ID của loại nội dung này.'),
      controller('catalog-http',listing ? 298 : 300,listing ? 'Danh sách chỉ trả dữ liệu công khai.' : 'Action detail kiểm tra định danh, tìm dữ liệu publicOnly và chọn view thích hợp.'),
      data('catalog-db',117,'Truy vấn chỉ cho thấy những bản ghi có thể phát hành cho người xem công khai.'),
      view(key === 'pages' ? 'views/pages/detail.hbs' : 'views/site/catalog/' + kind + '.hbs'),
    ], extras: ['content-test',...(key === 'faqs' ? ['faq-core'] : [])] };
  }

  const trips = [
    [11,144,'index','trip-db','export function tripList','Đọc chuyến quản trị theo phạm vi bộ lọc.'],
    [15,162,'detail','trip-db','export function tripQuery','Sau middleware selected, trang chi tiết hiển thị xe, điểm dừng và trạng thái thực tế.'],
    [12,368,'form','trip-core',291,'Tạo chuyến nháp, kiểm tra tuyến, thời gian và dữ liệu chương trình trước khi ghi.'],
    [16,368,'form','trip-core',334,'Chỉ chỉnh được phần hợp lệ của chuyến nháp; kiểm tra xung đột thời gian và xe.'],
    [19,316,'confirm','trip-core',347,'Thao tác xóa đi qua form xác nhận và ràng buộc trạng thái chuyến.'],
    [20,193,'form','trip-core',335,'Xe được kiểm tra sơ đồ, lịch trùng và điều kiện khi gắn vào chuyến.'],
    [27,422,'stops','trip-db','export function tripStops','Liệt kê điểm dừng của đúng chuyến theo thứ tự.'],
    [31,443,'stop','trip-http',74,'Kiểm tra điểm thuộc chuyến từ middleware trước khi render riêng.'],
    [29,368,'form','trip-core',230,'Thêm điểm với thời gian, thứ tự và loại đón/trả hợp lệ đối với chuyến.'],
    [32,368,'form','trip-core',230,'Sửa điểm dừng và kiểm tra ảnh hưởng đến giá theo chặng.'],
    [33,316,'confirm','trip-core',230,'Xóa điểm chưa bị giá chặng tham chiếu, rồi kiểm tra bố cục giờ của các điểm còn lại.'],
    [21,316,'confirm','trip-core',277,'Service đối chiếu các điều kiện mở bán trước khi SQL chuyển trạng thái.'],
    [22,316,'confirm','trip-core',343,'Hủy chuyến nháp theo action riêng và cập nhật trạng thái theo quyền admin.'],
    [23,340,'cancel','trip-core',322,'cancel-active yêu cầu trạng thái active. Sau khi kiểm tra trạng thái hiện tại, transitionTrip chuyển chuyến sang cancelled.'],
    [24,316,'confirm','trip-core',322,'Dùng action vận hành, chuyển trạng thái có kiểm tra mốc và điều kiện chuyến.'],
    [25,316,'confirm','trip-core',322,'Xác nhận hoàn thành theo quy tắc chuyển trạng thái của chuyến.'],
  ];
  function duy(number) {
    if (number <= 16) {
      const [r,c,template,layer,line,purpose] = trips[number - 1];
      return { group: number <= 6 ? 'Lịch chuyến và xe' : number <= 11 ? 'Điểm dừng chuyến' : 'Mở bán và vận hành',
        steps: [route('trip-route',r,purpose),controller('trip-http',c,'Action chọn dữ liệu hoặc form theo thao tác trong route.'),data(layer,line,purpose),view('views/admin/trips/' + template + '.hbs')], extras: ['trips-test'] };
    }
    const c = number === 17 ? 44 : number === 21 ? 122 : 72;
    const r = number === 17 ? 7 : number === 21 ? 11 : 8;
    const model = number === 21 ? 66 : number === 17 ? 56 : 26;
    const purpose = ['Trang chủ lấy nội dung gợi ý và chuyến sắp chạy.','Tìm theo điểm đón/trả và ngày, đọc chặng có thể đặt.','Dùng số ghế, khung giờ và các điều kiện hợp lệ để thu hẹp kết quả.','Dùng tiêu chí sắp xếp đã cho phép, áp dụng trước phân trang kết quả.','Đọc điểm dừng, giá, trạng thái và số ghế còn của chặng được chọn.'][number - 17];
    return { group: 'Trang công khai và tìm chuyến',
      steps: [route('site-route',r,purpose),controller('site-search',c,purpose),data('site-search-db',model,purpose),
        view('views/site/' + (number === 17 ? 'home/index' : number === 21 ? 'trips/detail' : 'trips/search') + '.hbs')],
      extras: ['trips-test',...(number === 19 || number === 20 ? ['site-search-js'] : [])] };
  }

  function khoa(number) {
    const dataFlow = (group, steps, extras = []) => ({ group, steps, extras });
    if (number === 4 || number === 5) return dataFlow('Quản trị đặt chỗ', [
      ref('admin-book-route',24,'Đọc ranh giới router','Đọc danh sách các route thao tác theo mã booking. Theo phạm vi Q-16, bản đầu có đọc, giữ hộ, hủy và hoàn.'),
      controller('admin-book-http',70,'Chi tiết đơn là điểm kiểm tra các thao tác thực tế được hỗ trợ trong giao diện quản trị.'),
    ]);
    if (number < 4) {
      const steps = [
        [16,19,'index','book-model','adminBookings(db','Quản trị lọc và phân trang các đơn.'],
        [25,70,'detail','book-model',69,'Đọc ghế, khách, thanh toán, vé và hoàn của đơn được chọn.'],
        [17,39,'create','book-service',72,'Chọn chuyến và dùng chung luồng giữ ghế, mở thêm ngữ cảnh đặt hộ của admin.'],
      ];
      const [r,c,name,layer,line,desc] = steps[number-1];
      return dataFlow('Quản trị đặt chỗ',[route('admin-book-route',r,desc),controller('admin-book-http',c,desc),data(layer,line,desc),view('views/admin/bookings/' + name + '.hbs')],['tests-refund']);
    }
    if (number === 6) return dataFlow('Vé và email', [route('routes',37,'Quyền xem vé đi qua booking.owned.'),controller('ticket-http',20,'Lấy vé trong đúng đơn và dựng thông tin QR.'),data('ticket-db',1,'Truy vấn gắn ticket ID với booking đã được cấp quyền.'),view('views/site/tickets/detail.hbs')],['tests-pay']);
    if (number === 7 || number === 8) {
      const resend = number === 8;
      return dataFlow('Vé và email',[
        route('ticket-route',resend ? 12 : 10,resend ? 'POST gửi lại dùng giới hạn tần suất ticket_resend.' : 'Đọc hàng chờ và kết quả gửi email theo quyền admin.'),
        controller('ticket-http',resend ? 68 : 41,'Controller chuẩn bị dữ liệu tình trạng thư của đúng booking.'),
        data(resend ? 'mail-core' : 'ticket-db',resend ? 47 : 23,resend ? 'Service kiểm tra có vé, giới hạn gửi lại và lưu lần xử lý.' : 'Model đọc hàng chờ email và giới hạn số dòng.'),
        view('views/admin/tickets/' + (resend ? 'mail-detail' : 'mail') + '.hbs'),
      ],['tests-pay']);
    }
    if (number <= 11) return dataFlow('Hủy và hoàn',[
      route('admin-book-route',number === 9 ? 26 : number === 10 ? 27 : 25,'Đi theo nhánh hủy pending, hủy paid hoặc chi tiết kết quả hoàn.'),
      controller(number === 11 ? 'admin-book-http' : 'cancel-controller',number === 11 ? 70 : 33,'Đọc điều kiện, trạng thái và phản hồi khi yêu cầu hủy hoặc xem hoàn.'),
      data(number === 11 ? 'refund-model' : 'cancel-service',number === 11 ? 16 : 18,'Đối chiếu trạng thái booking với hàng hủy và hoàn được ghi trong PostgreSQL.'),
      view('views/admin/bookings/' + (number === 11 ? 'detail' : 'cancel') + '.hbs'),
    ],['tests-refund','refund-service']);
    if (number <= 13) return dataFlow('Hành khách và soát vé',[
      route('operations-route',number === 12 ? 14 : 15,'Các thao tác thuộc staff/admin, có middleware chọn đúng chuyến.'),
      controller('operations-http',number === 12 ? 'function passengers' : 81,'Chỉ đọc hoặc soát vé thuộc chuyến đang được chọn.'),
      data('operations-db',number === 12 ? 46 : 55,'Model giới hạn theo chuyến và dùng hàm SQL để ghi lượt soát vé.'),
      view('views/staff/trips/' + (number === 12 ? 'passengers' : 'check-in') + '.hbs'),
    ],['operations-test','operations-core']);
    if (number <= 17) {
      const term = ['Tổng hợp số liệu từ nhiều báo cáo.','Tổng hợp doanh thu theo điều kiện ngày và tuyến.','Đếm vé bán dựa trên trạng thái và thời điểm đúng của dữ liệu vé.','Đọc số ghế bán và sức chứa theo đoạn phục vụ mẫu số lấp đầy.'][number - 14];
      return dataFlow('Dashboard và báo cáo',[
        route('reports-route',number - 2,term),controller('reports-http',number === 14 ? 56 : 38,'Controller phân tích bộ lọc và chọn báo cáo theo loại của route.'),
        data(number === 14 ? 'report-core' : 'report-db',number === 14 ? 3 : 27,term),
        view('views/admin/reports/' + (number === 14 ? 'dashboard' : 'detail') + '.hbs'),
      ],['reports-test','report-shape']);
    }
    const line = number === 18 ? 157 : number === 19 ? 264 : 297;
    const purpose = ['Trợ lý hiểu yêu cầu tìm chuyến rồi truy vấn lịch trong database.','Chỉ tra cứu sau khi có cặp mã/email hợp lệ và cấp quyền xem đúng booking.','Đọc nguồn chính sách/FAQ đã công khai và gắn nội dung phản hồi với nguồn tìm được.'][number - 18];
    return dataFlow('Trợ lý ảo',[
      route('assistant-route',11,'Tin nhắn gửi đến action message dưới dạng yêu cầu JSON.'),
      controller('assistant-http',39,'API kiểm tra thông tin đầu vào và xây phản hồi với ngữ cảnh người dùng.'),
      data('assistant-core',line,purpose),view('views/site/assistant/index.hbs'),
    ],['assistant-test',number === 20 ? 'assistant-knowledge' : 'assistant-language']);
  }

  return { khoi, khang, duy, khoa };
}

function text(line) {
  return line?.trim().replaceAll('**','').replaceAll('`','') ?? '';
}

function cases(markdown) {
  const status = new Map([...markdown.matchAll(/^\| \[(UC-[A-Z]{2}-\d+)\]\([^\n]+\| ([^|]+) \|$/gm)].map(([, id, label]) => [id, label.trim()]));
  return [...markdown.matchAll(/^### (UC-[A-Z]{2}-\d+) — (.+)\n([\s\S]*?)(?=^### UC-|$(?![\s\S]))/gm)].map(([, id, title, body]) => {
    const field = (label) => text(body.split('\n').find((row) => row.includes('**' + label + ':**'))?.split('**' + label + ':**')[1]);
    const section = (heading) => body.split('**' + heading + '**\n')[1]?.split(/\n\*\*|\n<a /)[0] ?? '';
    return {
      id, title, status: status.get(id) ?? 'Có trong hồ sơ', goal: field('Mục tiêu'), actor: field('Tác nhân chính/quyền'),
      trigger: field('Kích hoạt'), precondition: field('Tiền điều kiện'), input: field('Dữ liệu vào/ra'), outcome: field('Hậu điều kiện'),
      scope: field('Phạm vi') || field('Tình trạng phạm vi'), rule: field('Điều kiện nghiệp vụ/liên kết'),
      normal: [...section('Luồng thành công chính').matchAll(/^\d+\. (.+)$/gm)].map(([, row]) => text(row)),
      exceptions: [...section('Luồng thay thế và ngoại lệ').matchAll(/^- (.+)$/gm)].map(([, row]) => text(row)),
      criteria: [...body.matchAll(/^- \[([x ])\] `([^`]+)` (.+)$/gm)].map(([, state, id, label]) => ({ id, label: text(label), checked: state === 'x' })),
    };
  });
}

export function loadTeam({ read, files, lessons }) {
  const choose = flowFactory(read);
  const discovered = new Map();
  const introductions = new Map();
  function source(fileId) {
    if (!discovered.has(fileId)) {
      const definition = fileDefs[fileId] ?? [files[fileId].path, files[fileId].layer, files[fileId].summary];
      discovered.set(fileId, read(definition[0]).split('\n'));
    }
    return discovered.get(fileId);
  }
  for (const member of members) {
    const list = cases(read('docs/use-cases/' + member.id + '.md'));
    if (list.length !== member.count) throw new Error('Sai số lượng UC: ' + member.id + ' · ' + list.length);
    for (const [index, entry] of list.entries()) {
      if (member.id === 'minh') {
        Object.assign(lessons.find(({ id }) => id === entry.id), { member: member.id, group: 'Vòng đời đặt vé', dossier: entry });
        continue;
      }
      const flow = choose[member.id](index + 1);
      const steps = flow.steps.map(([title, file, marker, meaning]) => {
        const lines = source(file);
        const number = typeof marker === 'number' ? marker : lines.findIndex((item) => item.includes(marker)) + 1;
        if (number < 1 || number > lines.length) throw new Error('Không tìm thấy mốc ' + file + ' · ' + marker + ' · ' + entry.id);
        if (!introductions.has(file)) introductions.set(file, new Map());
        if (!introductions.get(file).has(number)) introductions.get(file).set(number, { start: number, title, meaning });
        return [title, file, number, meaning];
      });
      const relevant = [...new Set([...steps.map(([, file]) => file), ...flow.extras])];
      relevant.forEach(source);
      const checks = [entry.trigger && 'Xác định thao tác mở UC và action nhận yêu cầu.', entry.precondition && 'Theo dõi quyền và điều kiện trước khi xử lý dữ liệu.', entry.outcome && 'Đối chiếu kết quả với điều kiện kết thúc.'].filter(Boolean);
      lessons.push({ id: entry.id, title: entry.title, nav: entry.title, member: member.id, group: flow.group,
        description: entry.goal || entry.title, dossier: entry, steps, files: relevant, check: checks,
        practice: ['Kết quả hoặc dữ liệu thay đổi sau khi hoàn thành UC này là gì?', entry.outcome || entry.scope || entry.goal || entry.status] });
    }
  }
  Object.assign(lessons.find(({ id }) => id === 'Bổ sung'), { member: 'minh', group: 'Bài bổ sung' });
  for (const [id, lines] of discovered) {
    if (files[id]) continue;
    const [path, layer, summary] = fileDefs[id];
    const notes = new Map([[1, { start: 1, title: layer, meaning: summary }]]);
    for (const [index, line] of lines.entries()) {
      const matched = line.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)|^\s*(?:await\s+t\.test|test)\(['"`]([^'"`]+)/);
      if (index > 0 && matched) {
        const title = matched[1] ?? 'Ca kiểm thử · ' + matched[2];
        const purpose = matched[2] ? 'Dựng dữ liệu hoặc request theo tình huống của bài, rồi đối chiếu bằng assert.' : 'Đọc hàm ' + matched[1] + ' trong lớp ' + layer.toLowerCase() + '. ' + summary;
        notes.set(index + 1, { start: index + 1, title, meaning: purpose });
      }
    }
    for (const [number, note] of introductions.get(id) ?? []) notes.set(number, note);
    files[id] = { path, layer, summary, notes: [...notes.values()].sort((a,b) => a.start-b.start), scope: '' };
  }
  return members;
}

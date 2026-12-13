// Each stop follows one function or one decision in the source snapshot.
const step = (file, title, context, ...points) => ({ file, title, context, points });
const post = step('chat-js','Gửi câu hỏi','Thử gõ một câu rồi đọc những gì trình duyệt thực sự gửi.',
  [74,'Đích gửi','Widget lấy URL từ data-endpoint trong chat.hbs. Mỗi lượt gửi một POST đến ứng dụng Ticket Bus.'],
  [76,'Xác nhận nguồn gửi','Token CSRF từ trang đi cùng yêu cầu. Trình duyệt không cần biết khóa NVIDIA.'],
  [77,'Chuyển ngữ cảnh','message là câu vừa gõ. pending là dữ liệu có cấu trúc của lượt trước, ví dụ điểm đến còn thiếu ngày.']);
const route = step('assistant-route','Tìm hàm nhận POST','Đối chiếu đường dẫn API với hàm mà Express sẽ gọi.',
  [5,'Địa chỉ API','Đây là chuỗi mà trình duyệt vừa đọc từ widget.'],
  [11,'Chuyển đến controller','POST chạy assistant.message. GET ở dòng trên chỉ dựng trang trò chuyện.']);
const http = step('assistant-http','Kiểm tra đầu vào','Thử dự đoán kết quả nếu người dùng gửi tin trống hoặc gửi quá nhanh.',
  [41,'Dừng sớm','Chuỗi rỗng sau khi làm sạch nhận 422 trước khi gọi mô hình.'],
  [47,'Giới hạn tra cứu','Khi tách được mã, thêm giới hạn theo IP và theo mã vào danh sách cần kiểm tra.'],
  [50,'Kiểm tra hạn mức','Nếu retry lớn hơn 0, controller trả 429 kèm thời gian thử lại.'],
  [55,'Gọi service','draft lọc lại ngữ cảnh từ trình duyệt. req và res giúp service đọc phiên và đặt cookie khi cần.']);
const config = step('env','Chọn chế độ AI','Tách cấu hình máy chủ khỏi nội dung câu hỏi. Web học chỉ hiển thị mã nguồn.',
  [148,'Đọc khóa','Máy chủ lấy khóa từ biến môi trường. Chuỗi trống sẽ dẫn tới nhánh dùng quy tắc.'],
  [153,'Chọn mô hình','NVIDIA_MODEL được ưu tiên. Khi để trống, mã chọn Nemotron 3.5 Lightning.'],
  [157,'Có khóa mới tạo cấu hình','llm bằng null khiến createNvidiaClient trả null. Luồng tra cứu dữ liệu vẫn chạy.'],
  [158,'Giới hạn thời gian','Mặc định 15.000 ms cho mỗi lần gọi. Một lượt hỏi chính sách có thể gọi hai lần.']);
const classify = step('assistant-core','Hiểu câu hỏi','Theo một câu từ quy tắc tiếng Việt tới phần mô hình được phép bổ sung.',
  [111,'Nhận diện trước','detectIntent xét nội dung, địa điểm và câu hỏi đang chờ để đoán ý định.'],
  [120,'Dựng kết quả ban đầu','Đã có sẵn kết quả rules trước khi gọi mạng. Nếu gọi thất bại, service dùng kết quả này.'],
  [122,'Quyết định gọi AI','Cần có model. Nếu quy tắc đã nhận ra tra cứu vé thì bỏ qua lời gọi phân loại.'],
  [124,'Đề nghị phân loại','System prompt mô tả dạng dữ liệu cần trả. Tin khách được bọc trong tin_nhan. Ngân sách cho bước này là 160 token.']);
const ai = step('nvidia','Gọi NVIDIA','Đọc thứ tự tạo request, giới hạn thời gian và lấy văn bản trả về.',
  [7,'Gọi từ máy chủ','Đường dẫn chat/completions nối với baseUrl. fetchImpl cho phép thay mạng thật bằng hàm giả trong kiểm thử.'],
  [11,'Giới hạn phản hồi','maxTokens do nơi gọi truyền vào. stream bằng false nên client đợi trọn phản hồi JSON.'],
  [13,'Dành token cho kết quả','Chỉ Nemotron Lightning nhận enable_thinking bằng false. Mục đích là để kết quả JSON còn đủ chỗ trong giới hạn ngắn.'],
  [15,'Hủy khi quá hạn','AbortSignal dừng yêu cầu khi quá timeoutMs. Hàm gọi phía ngoài bắt lỗi để trả lời bằng quy tắc.'],
  [20,'Đọc văn bản','Lấy content của lựa chọn đầu tiên. Khi thiếu hoặc toàn khoảng trắng, dòng sau báo lỗi thay vì coi là đáp án.']);
const result = step('chat-js','Hiển thị kết quả','Xem dữ liệu nào sẽ đi tiếp sang lượt hỏi sau.',
  [82,'Phản hồi lỗi','Nếu HTTP thất bại thì hiện thông báo và thoát trước khi thay ngữ cảnh.'],
  [86,'Ghi nhớ câu đang hỏi','Không có pending thì xóa ngữ cảnh cũ. Đây là dữ liệu sẽ quay lại trong POST tiếp theo.'],
  [88,'Dựng câu trả lời','reply là lời nhắn, items là các liên kết mà máy chủ chuẩn bị.'],
  [90,'Giới hạn lưu lịch sử','Phản hồi được nhận diện là riêng tư chỉ xuất hiện trong phiên hiển thị, không thêm vào lịch sử chat lưu lại.']);
const start = [
  step('chat-view','Mở khung chat','Tìm dữ liệu được truyền từ HTML sang JavaScript trước khi nhấn gửi.',
    [1,'Đọc thuộc tính data','data-endpoint cho biết URL nhận câu hỏi. data-csrf được server điền khi dựng trang.'],
    [12,'Ô nhập','Tên trường message nối thao tác của người dùng với hàm gửi tin.']),
  post, route, http,
  step('assistant-http','Lọc ngữ cảnh','Dữ liệu pending từ client có thể đã thay đổi.',
    [26,'Nhớ câu đã hỏi','Chỉ chấp nhận ba tên trường from, to và date.'],
    [28,'Đã có kết quả chưa?','done đánh dấu lượt tìm đã trả kết quả. Nếu còn thiếu thì giữ asked hợp lệ.'],
    [33,'Nối các thành phần','Controller tạo trợ lý với kết nối dữ liệu, client NVIDIA và bộ xử lý quyền xem đơn. Dòng này chạy khi khởi tạo controller.']),
];
const search = [...start,
  step('assistant-core','Bỏ bộ lọc cũ','Sau khi xem kết quả buổi sáng, khách đổi sang một điểm đến mới.',
    [104,'Bắt đầu lượt tìm mới','Khi lượt trước đã xong và câu mới có đủ hai đầu, bỏ cả bản nháp cũ.'],
    [106,'Hiểu thời điểm','parseWhen đổi từ như “mai” thành ngày dựa trên thời điểm hiện tại. parseTimeWindow xử lý riêng khung giờ.'],
    [116,'Xóa ngày giờ cũ','Đã có kết quả và câu mới nêu điểm đến nhưng thiếu cả ngày và giờ thì xóa bộ lọc thời gian. Điều kiện này không tự xóa số ghế.']),
  step('language-test','Kiểm tra cách viết tắt','Nhận ra địa danh và tìm được bến phục vụ là hai bước riêng.',
    [112,'Thử câu viết tắt','Tách “hà nội về hcm” mà không cần nhận kết quả từ AI.'],
    [114,'Chuẩn hóa đích','Test mong đợi hcm trở thành TP. Hồ Chí Minh. Còn phải tra điểm đón và trả ở bước sau.']),
  config, classify, ai,
  step('assistant-core','Ghép kết quả','AI có thể điền thông tin thiếu. Hãy xem trường nào có quyền ưu tiên.',
    [128,'Đọc JSON','Tách phần nằm giữa hai dấu ngoặc nhọn. JSON sai sẽ đi vào catch.'],
    [133,'Chọn ý định','Nếu rules đã xác định được ý định thì giữ lại. Khi chưa rõ mới xét giá trị hợp lệ từ model.'],
    [137,'Chọn ngày','Ưu tiên ngày do quy tắc đọc được. Ngày từ AI phải đúng định dạng và qua dayBounds.'],
    [148,'Giới hạn tra cứu','AI tự gán lookup_booking không đủ để kích hoạt quyền tra cứu.']),
  step('assistant-core','Xử lý điểm lạ','Nếu khách gõ một thành phố hệ thống biết tên nhưng chưa có bến thì sao?',
    [172,'Tìm từ nhiều nơi','Đã có nơi đến và ngày nhưng thiếu nơi đi thì có thể tìm từ mọi điểm đón phù hợp.'],
    [177,'Chọn đầu bị thiếu','Có tên mà danh sách điểm tương ứng rỗng thì side ghi nhận đầu đón hoặc trả cần sửa.'],
    [180,'Gợi ý đúng loại','Lấy các thành phố có điểm phù hợp, loại nơi trùng với đầu còn lại.'],
    [185,'Giữ phần đã đúng','Xóa riêng đầu sai trong pending. asked ghi nhớ câu đã hỏi để có thể đổi cách hướng dẫn.']),
  step('places','Tạo gợi ý','Đọc từ danh sách điểm thực tế của nhà xe.',
    [42,'Lọc theo chức năng','kind là pickup hoặc dropoff. Thành phố chỉ có điểm trả sẽ không được gợi ý làm điểm đón.'],
    [44,'Gộp tên trùng','Set giữ mỗi tên một lần, slice giới hạn danh sách ở tám tên.']),
  step('assistant-core','Tìm lịch còn chỗ','Phân biệt thiếu thông tin, không còn chỗ trong khung giờ và không thấy chuyến nào trong khoảng dò.',
    [191,'Tìm chuyến thay thế','nextTrip lấy tối đa một chuyến sớm nhất còn đủ chỗ trong khoảng MAX_RANGE_DAYS kể từ mốc được phép đặt.'],
    [202,'Tránh lặp câu','Nếu khách chưa tiến thêm và vẫn thiếu cùng một địa điểm thì nhánh phía dưới đưa ví dụ cụ thể.'],
    [222,'Gọi model dữ liệu','Dùng ID điểm, khoảng thời gian và số ghế đã chuẩn hóa để tìm từng ngày.'],
    [230,'Khi kết quả rỗng','Thử tìm rộng hơn. Không có kết quả trong khoảng này chưa chứng minh tuyến vĩnh viễn ngừng chạy.']),
  step('site-search-db','Lọc theo chặng','Theo điều kiện thực tế quyết định chuyến có được đưa ra hay không.',
    [26,'Đầu vào truy vấn','matchingTrips nhận bộ lọc, thứ tự và kích thước trang do service cấp.'],
    [39,'Kiểm tra số ghế','Nếu cần 3 ghế mà chặng chỉ còn 2 thì chuyến bị loại. AI không tự đặt số ghế còn lại.']),
  result,
  step('assistant-test','Chứng minh bằng test','So đáp án với dữ liệu trong môi trường thử.',
    [92,'Địa điểm chưa phục vụ','Test kiểm tra phản hồi chỉ rõ đầu đón chưa có trong bộ dữ liệu thử.'],
    [102,'Gợi ý lần hai','Câu trả lời kế tiếp phải có ví dụ khi người dùng chưa bổ sung thông tin.'],
    [135,'Đổi hướng','Kết quả không được ghép địa điểm mới với đầu cũ thành hành trình có hai đầu giống nhau.'])];
const lookup = [...start,
  step('assistant-language','Tách định danh','Một lượt có thể chứa mã, email hoặc cả hai.',
    [31,'Đọc mã','uuidPattern lấy mã trực tiếp từ câu khách nhập rồi chuyển thành chữ thường.'],
    [32,'Làm sạch email','Bỏ dấu câu ở cuối và chuẩn hóa chữ thường để đối chiếu.'],
    [207,'Chọn tra cứu','Khi nhận ra mã hoặc cụm từ tra cứu, trả lookup_booking trước các nhánh hỏi chính sách và tìm chuyến.']),
  step('assistant-core','Nhận ra lượt tiếp theo','Thử gửi mã đặt chỗ trước rồi mới gửi email.',
    [342,'Đọc câu khách nhập','extractIdentity chỉ lấy mã và email từ tin nhắn khách gửi.'],
    [343,'Tiếp nối tra cứu','Nếu tin chỉ có email và còn cookie mã, chuyển sang lookup_booking.'],
    [344,'Đi vào nhánh tra cứu','lookupAnswer nhận cả request và response để đọc phiên và trả cookie.']),
  step('assistant-core','Phân quyền','So sánh khách vãng lai, khách có tài khoản và nhân viên.',
    [267,'Ưu tiên mã mới','Dùng mã vừa nhập. Chỉ tìm mã cũ khi có email đi kèm.'],
    [270,'Chặn sai vai trò','Nhân viên và admin không được dùng trợ lý để xem vé khách.'],
    [271,'Đọc lịch sử của mình','Khi không có mã mà có phiên khách, historyAnswer dùng ID từ tài khoản đăng nhập.'],
    [277,'Kiểm tra chủ đơn','Tra theo ID đặt chỗ và ID tài khoản. Chỉ khi tìm thấy đơn thuộc người đó mới bỏ qua nhánh đối chiếu email.'],
    [281,'Hỏi tiếp email','Chưa chứng minh được quyền và chưa có email thì ghi nhớ mã, dừng ở câu hỏi bổ sung.']),
  step('access','Nhớ mã trong 10 phút','Phân biệt cookie nối hai câu hỏi và cookie cấp quyền xem vé.',
    [32,'Phạm vi cookie','Trình duyệt chỉ gửi cookie này theo đường dẫn API trợ lý. HttpOnly ngăn JS của trang đọc cookie.'],
    [33,'Thời hạn','10 × 60 × 1000 mili giây. Giá trị lưu là mã tra cứu, chưa cấp quyền xem.'],
    [37,'Kiểm tra dạng mã','Chấp nhận chuỗi đúng mẫu UUID. Đúng định dạng vẫn phải đối chiếu với dữ liệu của đơn.']),
  step('assistant-core','Nếu đã đăng nhập','Lần theo nhánh khách hỏi “vé sắp đi của tôi” mà không gửi mã.',
    [249,'Giới hạn theo chủ','accountId được lấy từ phiên. Đọc trang đầu tối đa 20 đơn của người đó.'],
    [252,'Chuyến sắp tới','Nếu khách hỏi chuyến sắp tới, chỉ giữ đơn paid có giờ đón sau thời điểm hiện tại.'],
    [259,'Không có vé sắp đi','Phân biệt giữa chưa đặt lần nào ở dòng trên với có lịch sử nhưng chưa có chuyến sắp khởi hành.']),
  step('assistant-core','Đối chiếu email','Đến đây mới có đủ thông tin cho khách vãng lai.',
    [284,'Hai điều kiện cùng đúng','Truy vấn chỉ chọn id nếu cả mã và contact_email trùng một bản ghi.'],
    [287,'Xóa mã tạm','Sau lần đối chiếu, dọn cookie cả khi khách nhập sai email.'],
    [288,'Không tiết lộ đơn','Nếu không tìm thấy, trả một thông báo chung để tránh cho biết riêng mã hay email nào đúng.'],
    [289,'Cấp quyền chi tiết','Khi đã đối chiếu thành công, khách chưa đăng nhập nhận quyền cho đúng booking.id.']),
  result,
  step('assistant-test','So ba trường hợp','Thử đoán kết quả khi nhập sai email, nhập tách hai lượt và mở lịch sử cá nhân.',
    [179,'Email sai','Kỳ vọng phản hồi báo không khớp.'],
    [188,'Hai tin liên tiếp','Lượt thứ hai trả trạng thái Chờ thanh toán của đơn thử.'],
    [220,'Lịch sử','Người đã đăng nhập có thể hỏi các đơn gần nhất của chính mình.'])];
const policy = [...start, config, classify, ai,
  step('assistant-core','Chọn nhánh chính sách','Khách hỏi “Có voucher nào đang dùng được không?”',
    [346,'Gọi policyAnswer','Ý định policy đi vào hàm tìm nguồn liên quan. Hàm nhận câu gốc để tra từ khóa.'],
    [298,'Lấy nguồn','Mỗi lượt hỏi nạp lại nội dung công khai để thấy thay đổi của danh mục.'],
    [300,'Nhận diện ưu đãi','Khớp cả cụm “mã giảm” và các cách viết voucher, sale, km sau chuẩn hóa.'],
    [302,'Không có chương trình','Khi không có ưu đãi khả dụng, dừng ở thông báo kèm liên kết trang khuyến mãi.']),
  step('assistant-knowledge','Xếp hạng nguồn','Giả sử từ “hủy” xuất hiện một lần trong tiêu đề bài A và ba lần ở thân bài B.',
    [12,'Đọc song song','Promise.all gom FAQ, chính sách và ưu đãi sau khi các truy vấn hoàn tất.'],
    [15,'Chỉ lấy nội dung công khai','publicOnly giới hạn dữ liệu đầu vào. Nhánh ưu đãi lấy tối đa 20 bản ghi.'],
    [28,'Khử từ lặp','Set chỉ giữ mỗi từ một lần. Lặp “hủy” trong cùng một phần không làm tăng thêm điểm.'],
    [34,'Tính điểm','Một từ khớp tiêu đề cộng 3, khớp thân cộng 1. Nếu chỉ có từ này thì A được 3 và B được 1.'],
    [36,'Chọn nguồn','Loại điểm dưới 2, sắp giảm dần và mặc định giữ 3 kết quả. Trong ví dụ chỉ A qua ngưỡng.']),
  step('assistant-core','Chuẩn bị câu trả lời','Khách có thể hỏi chung về ưu đãi mà chưa biết tên chương trình.',
    [306,'Dự phòng cho ưu đãi','Nếu hỏi ưu đãi và không kết quả nào thuộc loại này, lấy tối đa ba ưu đãi đã nạp.'],
    [307,'Không có nguồn','Không có nguồn phù hợp thì báo chưa đủ thông tin, dừng trước lần gọi AI để viết câu trả lời.'],
    [312,'Đóng gói bằng chứng','Mỗi nguồn có số thứ tự, tiêu đề và thân bài. Các liên kết ở dòng trên do ứng dụng tự tạo.'],
    [314,'Không cấu hình AI','Dùng nguyên văn nguồn đầu tiên, tối đa 700 ký tự.']),
  step('assistant-core','Kiểm tra con số','Giả sử AI trả “hoàn 99%” nhưng số 99 không nằm trong nguồn hoặc câu hỏi.',
    [316,'Lần gọi thứ hai','Lần đầu hiểu ý định. Lần này yêu cầu diễn đạt lại theo nguồn, giới hạn 350 token.'],
    [323,'Kiểm tra từng chuỗi số','Tìm số trong văn bản rồi kiểm tra chuỗi con trong nguồn và câu hỏi đã chuẩn hóa. Đây là bộ lọc đơn giản, chưa kiểm chứng ý nghĩa của từng số.'],
    [324,'Chọn câu hiển thị','Nếu thấy số lạ, bỏ câu AI và trả trích dẫn gốc với engine rules. Nếu qua bộ lọc, giữ tối đa 900 ký tự.'],
    [327,'Xử lý lỗi API','Lỗi mạng hoặc phản hồi trống cũng trả trích dẫn. Chỉ nhìn engine rules sẽ chưa biết nguyên nhân cụ thể.'],
    [348,'Chọn nhãn cuối','...answer đứng sau engine nên có thể ghi đè kết quả phân loại ban đầu. HTTP 200 chỉ cho biết yêu cầu đã được xử lý.']),
  result,
  step('assistant-test','Kiểm chứng AI','Các kiểm thử dùng mô hình giả để kết quả có thể lặp lại.',
    [23,'Tương thích model khác','Tùy chọn dành riêng cho Lightning phải vắng mặt khi dùng model khác.'],
    [27,'Chế độ trả lời','Kiểm tra yêu cầu gửi đi thực sự tắt thinking cho Lightning.'],
    [236,'Không bịa tỷ lệ','Test bác câu chứa tỷ lệ 99% do model giả tạo ra.'],
    [239,'Tìm khuyến mãi','So tên ưu đãi trả về với dữ liệu mẫu.'])];
const account = [
  step('template-views-admin-users-create-hbs','Bấm Tạo người dùng','Ví dụ admin tạo một nhân viên để đăng nhập ngay.',
    [2,'Địa chỉ nhận form','Trình duyệt gửi POST đến /quan-tri/nguoi-dung/them. Dòng tiếp theo gắn token CSRF.'],
    [8,'Vai trò được cấp','role là vai trò người mới. Người đang thao tác được nhận diện qua phiên phía máy chủ.'],
    [14,'Nhúng trường mật khẩu','adminForm thay nhãn và cách tự điền. Mật khẩu ban đầu là bắt buộc.']),
  step('password-fields','Nhập hai lần','Đối chiếu thuộc tính name với passwordInput trong validation.',
    [3,'Mật khẩu','Trình duyệt áp dụng min và giới hạn 128 ký tự. Máy chủ vẫn phải tự kiểm tra.'],
    [9,'Xác nhận','confirmPassword được gửi riêng để phát hiện lỗi gõ lại.']),
  step('user-route','Bảo vệ route','Cùng URL nhưng hai phương thức làm hai việc khác nhau.',
    [8,'Xác nhận admin','Middleware áp dụng cho mọi route khai báo sau nó trong router này.'],
    [10,'Tách GET và POST','GET dựng biểu mẫu, POST chạy actions.create.']),
  step('user-http','Đọc dữ liệu gửi lên','Theo dõi hai ID khác nhau là người tạo và người mới.',
    [77,'Chọn chế độ admin','Tham số true bảo validator kiểm tra role. Quyền đã được middleware kiểm tra riêng.'],
    [78,'Lỗi nhập liệu','Có lỗi thì trả lại form với mã 422. Chưa gọi service và chưa ghi tài khoản.'],
    [80,'Lấy người tạo từ phiên','actorId đến từ req.account.id. Dữ liệu người mới nằm trong values và password.'],
    [81,'Tạo thành công','303 chuyển sang trang chi tiết theo user.id mới. Lỗi email trùng đi vào catch và trả 409.']),
  step('account-input','Kiểm tra form','Thử nghĩ xem nếu chỉ xác nhận mật khẩu sai thì phần nào sẽ báo lỗi.',
    [63,'Kiểm tra thông tin chung','accountProfileInput kiểm tra họ tên, điện thoại và email. Hàm này cũng dùng được cho dòng lệnh tạo admin đầu tiên.'],
    [66,'Kiểm tra role','Chỉ chấp nhận vai trò có trong danh sách phía máy chủ.'],
    [68,'Đối chiếu mật khẩu','passwordInput kiểm tra độ dài và đối chiếu confirmPassword. Dòng tiếp theo gộp lỗi cho controller.']),
  step('account-core','Tạo trong giao dịch','Từ đây phân biệt admin tạo hộ, khách tự đăng ký và khởi tạo lần đầu.',
    [49,'Bảo vệ đầu vào','Khi có người tạo mà thiếu mật khẩu thì dừng kể cả nếu một nơi khác gọi thẳng service.'],
    [50,'Băm trước khi ghi','Thực hiện phép băm trước khi mở transaction để giảm thời gian giữ khóa.'],
    [54,'Kiểm tra quyền lần nữa','Sau khi khóa thao tác quản trị, kiểm tra người tạo vẫn là admin.'],
    [55,'Khởi tạo duy nhất','Nếu bootstrap và đã có admin dùng được, từ chối tạo thêm qua dòng lệnh.'],
    [59,'Chọn quyền phía server','bootstrap tạo admin. Người quản trị có thể cấp vai trò hợp lệ. Khách tự đăng ký luôn nhận customer.']),
  step('user-db','Tách hồ sơ và mật khẩu','Một bản ghi trong users chưa đủ để đăng nhập.',
    [19,'Tạo hồ sơ','createUser nhận các trường hồ sơ và vai trò. ID trả về liên kết tới thông tin đăng nhập.'],
    [48,'Lưu thông tin đăng nhập','saveCredential nhận user ID và giá trị đã băm. Mật khẩu gốc không được lưu trong hồ sơ.'],
    [31,'Xác nhận email','setVerified cập nhật thời điểm xác thực của đúng ID được truyền vào.']),
  step('account-core','Vì sao không cần OTP?','Đọc theo thứ tự các lệnh return để biết nhánh nào sẽ gửi thư.',
    [62,'Lưu mật khẩu','Nếu có hash, lưu thông tin đăng nhập trong cùng giao dịch tạo hồ sơ.'],
    [65,'Admin tạo hộ','Khi có actorId hợp lệ, đánh dấu xác thực rồi trả về ngay. Dòng tạo OTP phía dưới không chạy.'],
    [68,'Luồng cần OTP','Tự đăng ký và bootstrap đi tới đây vì không có actorId. Kết quả chứa record phục vụ gửi thư.'],
    [71,'Không có thư cần gửi','sent bằng false ở nhánh này là chủ đích. Người dùng vừa tạo đã đăng nhập được.']),
  step('bootstrap','So với admin đầu tiên','Đây là lối vào khác để học đối chiếu. Không cần chạy lệnh khi học.',
    [11,'Chỉ nhận hồ sơ','Lệnh nhận email và tên, gọi accountProfileInput để tránh đòi mật khẩu khi chưa đến bước kích hoạt.'],
    [18,'Thử SMTP','Kiểm tra kết nối vì người nhận cần lấy OTP để đặt mật khẩu lần đầu.'],
    [20,'Gọi cùng service','bootstrap bằng true, không có actorId. Quay lại dòng 55 và 68 của addAccount để thấy lý do phải xác thực.']),
  step('account-core','Kích hoạt lần đầu','Sau bước xác nhận OTP, bootstrap vẫn phải có mật khẩu để đăng nhập.',
    [118,'Thiếu mật khẩu','Nếu tài khoản chưa có thông tin đăng nhập và chưa gửi mật khẩu mới, trả need_password trước khi tiêu thụ OTP.'],
    [119,'Dùng OTP một lần','Nếu không tiêu thụ được mã, dừng giao dịch với invalid_otp.'],
    [120,'Ghi mật khẩu đầu tiên','Chỉ ghi khi chưa có credential, rồi đánh dấu email đã xác thực.']),
  step('tests-ui','So sánh hai tài khoản','Đọc bài nghiệm thu trong đó admin đầu tiên tạo nhân viên.',
    [185,'Kích hoạt admin','verify xác nhận OTP và đặt mật khẩu, sau đó admin vào trang quản lý người dùng.'],
    [187,'Tạo nhân viên','Form gửi role staff, email, tên và cặp mật khẩu ban đầu.'],
    [189,'Đăng nhập ngay','Nhân viên đăng nhập ở bước kế tiếp mà không qua bước xác nhận email.']),
  step('accounts-test','Thử làm nhân viên','Từ kết quả tạo mới, dự đoán trang nào nhân viên được vào.',
    [270,'Lần đầu thành công','POST dữ liệu hợp lệ trả 303. Gửi lại đúng email ở dòng sau trả 409.'],
    [274,'Đã xác thực','Kiểm tra email_verified_at đã có giá trị.'],
    [275,'Không tạo OTP','Truy vấn token của nhân viên vừa tạo phải không có kết quả.'],
    [277,'Đăng nhập ngay','Mật khẩu ban đầu phải đưa đến /nhan-vien.'],
    [279,'Vẫn giới hạn vai trò','Nhân viên đăng nhập thành công nhưng vào khu quản trị người dùng sẽ nhận 403.'])];

export function addGuides(files, lessons, specific) {
  const add = (id, path, layer, summary) => {
    files[id] = { path, layer, summary, scope: '', notes: [{ start: 1, title: layer, meaning: summary }] };
  };
  add('chat-js','public/assistant.js','Trình duyệt','Gửi tin, cập nhật ngữ cảnh và vẽ câu trả lời.');
  add('chat-view','views/partials/assistant/chat.hbs','Giao diện','Khai báo địa chỉ API, CSRF và các nút gợi ý.');
  add('nvidia','src/services/assistant/nvidia-client.js','Service','Chuyển tin nhắn thành yêu cầu đến NVIDIA và đọc câu trả lời.');
  add('places','src/services/assistant/places.js','Service','Đối chiếu địa danh với các điểm đón và trả.');
  add('language-test','test/assistant-language.test.js','Kiểm thử','Kiểm tra địa danh viết tắt, ngày và khung giờ.');
  add('account-input','src/validation/accounts.js','Validation','Kiểm tra hồ sơ, email, vai trò, mật khẩu và OTP.');
  add('bootstrap','scripts/create-admin.js','CLI','Tạo admin đầu tiên và gửi OTP kích hoạt.');
  add('password-fields','views/partials/accounts/password-fields.hbs','Giao diện','Hai ô mật khẩu dùng chung cho các luồng tài khoản.');
  const guides = {};
  function attach(id, steps, question, answer, extra = []) {
    const lesson = lessons.find(item => item.id === id);
    guides[id] = steps;
    lesson.steps = steps.map(s => [s.title, s.file, s.points[0][0], s.context]);
    lesson.files = [...new Set([...steps.map(s => s.file), ...lesson.files, ...extra])];
    lesson.practice = [question, answer];
    lesson.description = question;
    lesson.check = steps.map(s => s.title + ' · ' + s.context);
    if (lesson.member === 'khoa') lesson.group = 'Trợ lý AI · NVIDIA';
    for (const s of steps) {
      const notes = specific[s.file] ??= {};
      for (const [line, , description] of s.points) notes[line] = description;
    }
  }
  attach('UC-TK-014',account,'Vì sao có tài khoản đăng nhập ngay, còn admin đầu tiên cần OTP?', 'Admin tạo hộ có actorId nên service xác nhận email trong giao dịch. Lệnh bootstrap không có actorId, tạo OTP để chủ email đặt mật khẩu.', ['account-http','otp-db']);
  attach('UC-VH-018',search,'Khách đổi điểm đến sau khi xem chuyến buổi sáng. Bộ lọc nào còn lại?', 'Nếu đã có kết quả và khách chỉ nêu nơi đến mới, dòng 116 bỏ ngày và khung giờ cũ. Nếu nêu đủ hai đầu, dòng 104 bỏ cả bản nháp.', ['chat-view','language-test','env']);
  attach('UC-VH-019',lookup,'Khách gửi mã rồi mới gửi email. Điều gì nối hai lượt hỏi?', 'Cookie tạm nhớ mã trong 10 phút. Khi nhận email, máy chủ đối chiếu cả hai trường rồi mới cấp quyền cho khách vãng lai.', ['chat-view','book-model']);
  attach('UC-VH-020',policy,'Vì sao bật NVIDIA nhưng vẫn nhận engine rules?', 'Nếu thiếu mô hình, gọi API lỗi hoặc phát hiện số ngoài nguồn và câu hỏi, service có thể dùng nguyên văn. engine của câu trả lời ghi đè engine phân loại.', ['chat-view']);
  return guides;
}

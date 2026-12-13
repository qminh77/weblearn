export const files = {};
function file(id, path, layer, summary, notes, scope = '') {
  files[id] = { path, layer, summary, scope, notes: notes.trim().split('\n').map((row) => {
    const [start, title, meaning] = row.trim().split('|');
    return { start: Number(start), title, meaning };
  }) };
}

file('routes', 'src/routes/bookings/bookings.routes.js', 'Route', 'Khai báo các URL đặt chỗ của khách và thứ tự middleware.', `
1|Lắp router|Router khởi tạo các controller bằng cùng bộ phụ thuộc config, db và middleware. Mỗi action nhận req/res từ Express.
14|Phạm vi truy cập|Lịch sử chỉ dành cho customer. Các trang đặt vé công khai mở cho khách vãng lai và customer; staff và admin dùng luồng nghiệp vụ riêng.
19|Gốc URL và vai trò|Route dùng chung /chuyen-xe/:tripId/ghe. publicBooking kiểm tra vai trò trước khi đọc chặng.
24|Tải sơ đồ HTML|booking.segment kiểm tra vị trí đón/trả rồi mới gọi action dựng trang.
25|Tải trạng thái JSON|Trình duyệt gọi URL này định kỳ với đúng chặng hiện tại.
26|Bước nhập thông tin|Form gửi các ID ghế khách chọn để server kiểm tra và dựng trang thông tin.
27|Bước xem lại|Server tính và ký giá, gom thông tin khách và hành khách để chuẩn bị xác nhận.
28|Xác nhận giữ ghế|Giới hạn tần suất và gọi confirm. Đây là request ghi đơn.
29|Tra cứu mã và email|GET mở form, POST xác minh dữ liệu tra cứu kèm giới hạn tần suất.
30|Trang chi tiết|Middleware owned cấp phép theo tài khoản hoặc quyền tra cứu trước khi trả chi tiết.
31|Hủy đơn đang chờ|show(false) dựng form dành cho trạng thái pending; submit(false) gọi nhánh hủy pending.
32|Hủy vé đã trả|Giá trị true chuyển controller sang luồng kiểm tra điều kiện và tính khoản hoàn.
33|Trang thanh toán|GET xem; POST khởi tạo giao dịch với booking đã được kiểm tra quyền.
35|Thanh toán demo|Route có kiểm tra quyền và giới hạn tần suất; controller còn kiểm tra chế độ giả lập.
36|Trạng thái thanh toán|JS gọi GET này để nhận trạng thái booking và mốc hết hạn do server cung cấp.
37|Vé và ảnh QR|Hai endpoint cùng kiểm tra quyền trên booking gốc trước khi controller vé đọc hoặc tạo ảnh.
39|Lịch sử customer|Chỉ customer đi qua; historyOnly buộc nhánh chi tiết chỉ dựa vào quyền chủ tài khoản.
`);
file('booking', 'src/controllers/bookings/bookings.controller.js', 'Controller', 'Nối dữ liệu Express với màn hình chọn ghế, báo giá, giữ chỗ, tra cứu và chi tiết.', `
1|Các lớp được sử dụng|Controller nhập model để đọc, service để điều phối, validation để kiểm tra HTTP và helper để dựng view.
15|Nhãn trạng thái ghế|Map giữ tên nội bộ tiếng Anh ổn định trong DB/JSON và dùng tiếng Việt trên giao diện.
18|Đường dẫn theo ngữ cảnh|Ghép đường dẫn trang ghế và giữ các tham số vị trí hoặc liên kết khứ hồi.
30|Dữ liệu cho biểu mẫu|Định dạng giờ và số tiền cho view; map tên hành khách theo ID ghế để điền lại form.
38|Tạo controller|Khởi tạo bộ cấp quyền booking và lấy bí mật dùng cho chữ ký báo giá.
42|Kiểm tra input|Validation dùng danh sách ghế đã phân tích để kiểm tra các trường riêng của từng hành khách.
52|Phân tích chặng|Đọc GET từ query, POST từ body. Dữ liệu chặng hợp lệ được lưu vào res.locals cho các action kế tiếp.
59|Đọc chuyến và ghế|Tìm đúng chặng còn mở bán rồi nạp các ghế của xe. Chặng lỗi được trả trang thông báo 409.
66|Dựng sơ đồ HTML|Thêm nhãn và cờ open vào mỗi ghế, ghép tầng và truyền URL cập nhật, giá và chu kỳ cho Handlebars.
76|Trả trạng thái JSON|Đọc lại chính chặng đó. Khi chuyến dừng bán trả bookable false; khi còn bán trả giá và cặp ID/trạng thái của từng ghế.
85|Dựng form hành khách|Dùng kết quả quote để gắn thông tin chuyến, ghế, lỗi từng dòng và tổng tạm tính vào trang.
95|Bước nhập thông tin|Lấy ID ghế được gửi, yêu cầu server báo giá và kiểm tra lại độ khả dụng. Chuyển lỗi nghiệp vụ về trang chọn ghế.
107|Bước xem lại|Kiểm tra thông tin form và đường quay lại chỉnh sửa trước khi chuẩn bị bản xem lại.
116|Báo giá và ký|Lấy giá từ database, chuẩn bị thông tin hành khách và ký phần dữ liệu sẽ gửi lại khi xác nhận.
145|Đọc yêu cầu xác nhận|Tách danh sách ghế, dữ liệu hành khách, mã request và các số tiền đã ký từ body.
154|Từ chối xác nhận sai|Chặn lỗi form, mã yêu cầu sai hoặc chữ ký báo giá không hợp lệ trước khi gọi thao tác ghi.
158|Xác định chủ booking|Tài khoản khách lấy từ phiên; khách vãng lai được cấp quyền theo cookie sau khi thành công.
164|Chuyển trang sau khi ghi|Redirect 303 dẫn tới GET chi tiết. URL có thể mang ngày về để tiếp tục luồng khứ hồi.
173|Dựng form tra cứu|Giữ các giá trị đã nhập và thông báo lỗi phù hợp khi hiển thị lại.
177|Tra cứu khách vãng lai|Kiểm tra mã và email. Chỉ cấp quyền xem booking khi email gửi lên khớp email của booking tìm được.
188|Bảo vệ chi tiết|Cho phép tài khoản sở hữu qua truy vấn theo user hoặc dùng quyền tra cứu có chữ ký, riêng lịch sử chỉ theo chủ tài khoản.
200|Tiếp tục chiều về|Chuẩn bị tìm chiều về nếu đủ dữ kiện; đảo nơi đi/đến và chuyển mã liên kết.
210|Trang chi tiết|Đọc hành khách, vé và thông tin hoàn khi thích hợp rồi render trang booking.
222|Lịch sử trong tài khoản|Đọc và giới hạn kết quả theo tài khoản hiện tại. Đây là điểm dùng chung với phần Khôi.
`);
file('validate', 'src/validation/bookings.js', 'Validation', 'Chuẩn hóa vị trí, ID ghế và thông tin hành khách ở biên HTTP.', `
1|Ràng buộc dùng chung|Tái sử dụng bộ phân tích vị trí và validation tài khoản. Regex UUID dùng cho mã booking và mã yêu cầu.
9|Chặng đón và trả|Giải mã vị trí thành số hợp lệ rồi yêu cầu vị trí đón đứng trước vị trí trả.
14|Tham số khứ hồi|pair phải là UUID; ngày về theo dạng ngày ISO tại bước này. Kiểm tra nghiệp vụ liên kết thực hiện ở database.
27|Danh sách ghế|Đưa giá trị đơn và giá trị nhiều của form về mảng. Từ chối ID sai hoặc lặp.
32|Liên hệ và hành khách|Chuẩn hóa email, kiểm tra tên hành khách cho từng ID ghế và giới hạn độ dài, ký tự điều khiển.
`);
file('book-model', 'src/models/bookings/bookings.model.js', 'Model', 'Đọc đúng chặng, sơ đồ ghế, booking và gọi các hàm ghi PostgreSQL.', `
1|Chuyến và chặng|Đọc bus.trip_options, ghép xe hiện tại, cặp điểm đón/trả và giá chặng; lọc thời điểm đón còn ở tương lai.
14|Trạng thái ghế theo chặng|Ghép toàn bộ ghế của layout với bus.seat_claims theo ID ghế. Ô không khớp có trạng thái available.
22|Lọc ghế đã gửi|Khi báo giá, lọc thêm theo danh sách ID để service so số hàng đọc được với số lượng yêu cầu.
26|Đọc ưu đãi|Tìm theo mã đang công bố, có hiệu lực theo giờ DB và cho phép tuyến đang đặt.
36|Chính sách chuyến|Đọc phiên bản và quy tắc mà chuyến đã gắn để hiển thị khi đặt.
41|Gọi hàm giữ ghế|Bind thông tin chặng, khách, danh sách hành khách JSON, request ID và ưu đãi vào bus.hold_booking.
50|Liên kết đặt chỗ chiều về|Gọi SQL với mã chiều đi và mã vừa tạo. Service truyền cùng transaction.
54|Dữ liệu nền của booking|Ghép trạng thái theo thời điểm, tổng tiền, chuyến, tuyến và điểm dừng để dùng lại giữa các truy vấn.
69|Chi tiết theo quyền|Có accountId thì giới hạn theo chủ. Đọc thêm trạng thái chuyến, thời hạn thanh toán và dữ liệu cho UI.
81|Hành khách và vé|Luôn đọc thông tin ghế; có yêu cầu thì ghép vé liên kết, tránh đọc thừa khi chưa cần.
88|Hủy pending và dọn đơn|SQL kiểm tra hủy đúng trạng thái. Lệnh hết hạn nhận giới hạn batch cho worker.
98|Lịch sử customer|Giới hạn theo userId, sắp xếp theo mốc tạo và áp dụng phân trang.
110|Gọi hủy vé đã trả|Chuyển booking ID vào SQL hủy theo chính sách; SQL là nơi ghi trạng thái cuối.
115|Danh sách đặt chỗ quản trị|Đọc đơn qua truy vấn nền rồi áp bộ lọc ID, email, chuyến, trạng thái và giới hạn của trang.
135|Giao dịch của đơn|Đọc các dòng payment của đúng booking để quản trị đối chiếu cùng chi tiết đặt chỗ.
`);
file('book-service', 'src/services/bookings/bookings.service.js', 'Service', 'Báo giá, xác thực bản xem lại và ghi booking trong một transaction.', `
1|Phụ thuộc và lỗi nghiệp vụ|Các model đọc chuyến, ghế, ưu đãi, chính sách. BookingIssue mang thông báo, mã HTTP và trường lỗi cho controller.
15|Dịch lỗi SQL|Chuyển mã lý do từ tầng PostgreSQL thành câu tiếng Việt để người dùng biết cách xử lý.
31|Chuẩn hóa ngoại lệ|Giữ nguyên lỗi nghiệp vụ đã biết; khớp lỗi SQL được định nghĩa và để lỗi lạ đi tới bộ xử lý chung.
38|Kiểm tra ghế trước báo giá|Cần ít nhất một ghế; kiểm tra chặng, đúng layout và trạng thái available trên server.
47|Tính tiền bằng BigInt|Nhân giá chặng với số ghế, giới hạn số tiền theo miền bigint PostgreSQL.
49|Áp dụng khuyến mãi|Đọc ưu đãi hợp lệ, tính mức tiền cố định hoặc theo điểm cơ bản, chặn mức giảm vượt tiền vé.
54|Kết quả báo giá|Trả chính sách và các mức tiền dạng chuỗi để đưa qua form mà vẫn giữ số nguyên chính xác.
58|Dữ liệu được ký|Chữ ký gắn với bối cảnh phiên, chặng, dữ liệu nhập và các con số để phát hiện giá bị thay đổi.
62|Ký và kiểm tra lại|Tạo chữ ký cho bản xem lại; khi nhận lại, tính lại và so khớp.
72|Transaction giữ booking|Giữ ghế và liên kết chiều về trong cùng transaction; kiểm tra quyền riêng với thao tác admin.
78|Đối chiếu giá đã ghi|Đọc booking_totals trong cùng transaction. Sai một trong ba giá trị sẽ throw và rollback cả giữ chỗ.
`);
file('seat-plan', 'src/controllers/catalog/seat-plan.js', 'Giao diện', 'Biến danh sách ghế phẳng thành các tầng, hàng, cột để view hiển thị.', `
1|Giới hạn ô lưới|Đặt ngưỡng để bố cục quá rộng không sinh ra quá nhiều ô rỗng.
3|Dựng một tầng|Thu thập cột thực tế và sắp chúng theo vị trí. Dùng bố cục gọn khi số ô vượt ngưỡng.
12|Lối đi và ô trống|Gắn khoảng hở khi số cột không liên tiếp. Mỗi hàng giữ ô trống nếu không có ghế ở đúng vị trí.
23|Nhóm ghế theo tầng|Map lồng tầng → hàng → cột giữ ghế gắn với tọa độ gốc trước khi gọi buildDeck.
`);
file('seat-js', 'public/booking-seats.js', 'Trình duyệt', 'Quản lý chọn ghế và cập nhật trạng thái từ JSON theo chu kỳ.', `
1|Lấy form chọn ghế|Chỉ chạy khi trang có data-seat-picker. Lấy các nút, vùng thông báo và map checkbox theo ID ghế.
12|Tính lại phần tóm tắt|Chỉ đếm ghế đang chọn và còn mở. Nhân giá với số lượng, khóa nút nếu không thể chuyển bước.
20|Nhận thao tác của khách|Khi chọn/bỏ ghế, tính lại tóm tắt; nút khóa thì ngăn submit.
26|Gọi endpoint trạng thái|Bỏ qua lượt kiểm tra khi tab ẩn. Fetch URL từ HTML, giới hạn thời gian chờ và đọc JSON.
34|Chặng ngừng bán|Nếu JSON báo bookable false, bỏ chọn và khóa toàn bộ ghế. Khối finally cập nhật nút gửi.
43|Duyệt ghế trả về|Giá và danh sách trạng thái được cập nhật từ server. Tìm chính checkbox qua ID chứ không dựa vào thứ tự hiển thị.
49|Mở hoặc khóa ghế|Ghế available được mở. Ghế đang chọn mà chuyển held/sold bị bỏ chọn, khóa và đổi nhãn DOM.
58|Thông báo cho khách|Thông báo khi mất ghế đã chọn, hết chỗ hoặc đã đồng bộ lại từ lỗi mạng.
62|Lỗi đồng bộ|Tạm vô hiệu hóa bước tiếp theo, thông báo sẽ thử lại; vẫn tính lại tổng và trạng thái nút trong finally.
71|Hẹn lượt kế tiếp|Chờ lần refresh kết thúc rồi mới hẹn tiếp bằng setTimeout, tránh chồng các lần gửi.
`);
file('seat-view', 'views/site/bookings/seats.hbs', 'Giao diện', 'Trang chọn ghế render từ server, chứa cấu hình để JS cập nhật.', `
1|Khung chọn ghế|Hiển thị lối quay lại, tiến trình đặt vé và thông báo nếu chặng không hợp lệ.
6|Form và thuộc tính dữ liệu|Form có URL gửi bước tiếp theo. data-state-url, data-poll-ms và data-fare được JS đọc từ dataset.
9|Các đầu vào ẩn|Form gửi CSRF token cùng vị trí chặng. Server kiểm tra lại các giá trị khi nhận POST.
11|Chú giải|Hiển thị các trạng thái ghế và trạng thái chọn tạm trên trình duyệt.
18|Vẽ tầng và hàng|Lặp từng tầng và từng ô. Partial bookings/seat dựng checkbox; ô trống giữ bố cục.
34|Thông báo|JS thay nội dung vùng trạng thái qua data-seat-notice; ban đầu hiện hết chỗ nếu toàn bộ ghế bị khóa.
36|Tóm tắt chặng và giá|Hiển thị tuyến, giá mỗi ghế, tổng tạm tính và nút nhập thông tin.
48|Nạp JavaScript|Chỉ nạp booking-seats.js khi dữ liệu chuyến tồn tại và sơ đồ được render.
`);
file('seat-part', 'views/partials/bookings/seat.hbs', 'Giao diện', 'Một ghế trên sơ đồ gồm mã xem được, trạng thái và checkbox.', `
1|Trạng thái trong HTML|Nhãn giữ data-seat-state để CSS và JavaScript nhận biết trạng thái.
2|ID gửi lên|Checkbox tên seat dùng ID ghế. Ghế không open được render disabled ngay.
3|Mã và nhãn trợ năng|Mã ghế hiện cho khách, trạng thái dạng văn bản dành cho trình đọc màn hình.
4|Đóng nhãn ghế|Nhãn bao cả checkbox và mã, nên bấm ô ghế thao tác được với checkbox trong đó.
`);
file('trip-entry', 'src/controllers/trips/trip-search.controller.js', 'Controller', 'Đoạn bàn giao từ chi tiết chuyến sang luồng Minh và chiều về.', `
122|Đọc tham số chặng|Lấy tripId, vị trí đón/trả và tham số khứ hồi tùy chọn.
130|Tìm chuyến công khai|Phân biệt chặng do khách chỉ định và mặc định; lấy option hợp lệ để chuẩn bị dữ liệu.
135|Thông tin sơ đồ gốc|Đọc điểm dừng và layout xe song song. Trang chi tiết dùng sơ đồ xem trước.
140|Dữ liệu chọn điểm|Đổi danh sách điểm dừng thành các lựa chọn hợp lệ cho dropdown và ghi nhận mục hiện tại.
146|Link sang booking|Render trang chi tiết và chỉ tạo seatHref khi có ghế và vai trò cho phép. Chặng được truyền tiếp trong query.
`, '122-154');
file('sql-actions', 'supabase/migrations/20261126000500_booking_actions.sql', 'PostgreSQL', 'Hủy đúng trạng thái pending và xác định trạng thái ghế theo chặng.', `
1|Điểm vào hủy pending|Khóa hàng chuyến dùng cùng cơ chế với thao tác thanh toán, rồi kiểm tra lại booking.
10|Từ chối hủy nhầm trạng thái|Không tìm được trả mã lỗi; sau khi khóa booking, nếu đã paid thì chặn hủy kiểu pending.
17|Chuyển sang thao tác hủy|Gọi hàm hủy chung sau khi đã bảo đảm booking không paid. Giới hạn quyền chạy hàm.
23|Tìm ghế đang có người chiếm|seat_claims trả ID ghế và trạng thái. Hàm nhận chuyến, vị trí đón/trả và mốc thời gian để so hạn.
27|Gom trạng thái từng ghế|Ghép booking với booking_seats. Có bất kỳ đơn paid nào khớp thì sold, các kết quả còn lại là held.
30|Chuyến và thời hạn|Chỉ xét cùng chuyến, trạng thái paid hoặc pending với held_at còn trong thời gian giữ.
33|Giao hai đoạn|Hai đầu mút được so bằng dấu nhỏ hơn. Chạm nhau tại cùng điểm dừng vẫn cho phép người khác đặt chặng kế.
35|Quyền chạy truy vấn|Kết thúc định nghĩa SQL, thu hồi quyền public và cấp quyền đúng vai trò app.
39|Danh sách ID đã chiếm|occupied_seats chuyển tiếp cùng logic từ seat_claims, lấy riêng ID cho xác nhận giữ ghế.
`);
file('ops', 'supabase/migrations/20261126000200_bus_operations.sql', 'PostgreSQL', 'Các thao tác cốt lõi ở CSDL giữ ghế, hết hạn, thanh toán và hủy vé.', `
1|Thời hạn giữ ghế|Định nghĩa thời lượng dùng chung để trạng thái, thanh toán và đọc ghế cùng tính một kiểu.
8|Mức cô lập giao dịch|Yêu cầu read committed để thao tác sau khóa nhìn được dữ liệu vừa commit.
162|Thay đổi trạng thái chuyến|Đoạn phối hợp vận hành. Xác thực vai trò, khóa chuyến và bảo vệ quy tắc chuyển trạng thái.
206|Hủy chuyến đang bán|Đọc nhánh hủy và theo dõi thao tác xử lý booking bị ảnh hưởng, phiếu hủy và khoản hoàn cho đơn đã trả.
250|Bản đầu truy vấn ghế|Migration sau thay nội dung occupied_seats bằng lời gọi seat_claims. Điều kiện giao chặng và thời hạn vẫn cho biết quy tắc gốc.
262|Chặng công khai|View ghép hai điểm dừng cùng chuyến theo thứ tự, lọc khả năng đón/trả, giờ và trạng thái mở bán; ưu tiên giá theo chặng.
276|Tham số giữ chỗ|Hàm SQL nhận chặng, khách, hành khách, mã yêu cầu và mã ưu đãi để xử lý ghi trong một transaction của caller.
282|Biến trong hàm giữ chỗ|Mỗi biến giữ dữ liệu đối chiếu cho chuyến, thời gian, số ghế và giá; giúp phân biệt giá gốc với số giảm.
298|Khóa hàng chuyến|FOR UPDATE tuần tự hóa thao tác ghi trên cùng chuyến; kiểm tra mã request và tình trạng đã xử lý.
303|Gửi lại một yêu cầu|Khớp dữ liệu booking và tập hành khách đã lưu trước khi trả mã cũ. Mã cũ mà nội dung khác bị từ chối.
322|Kiểm tra chuyến và khách|Chốt thời gian sau khi lấy khóa, xác nhận chuyến còn mở bán và tài khoản nếu có đúng vai trò.
330|Kiểm tra chặng và ghế|Đọc đúng chặng, giá và giờ đón. Đối chiếu layout, kiểm tra ghế trùng trong payload và ghế đã bị chiếm.
350|Tính giá và xác minh ưu đãi|Nhân số ghế với giá chặng, kiểm tra điều kiện có hiệu lực và phạm vi tuyến trước khi tính số giảm.
370|So hạn và ghi đặt chỗ|Kiểm tra giờ khởi hành và giờ đón sau khi lấy khóa. Ghi booking, hành khách theo ghế và ưu đãi đã chốt.
388|Worker đánh dấu hết hạn|Tìm các đơn pending đã quá hạn theo batch và đánh dấu cho những đơn còn phù hợp sau khi lấy khóa.
412|Tổng của một booking|Gom tiền ghế, giá trị giảm và tổng còn phải trả từ các bảng nghiệp vụ.
421|Tạo yêu cầu thanh toán|Khóa theo chuyến và booking, giữ nguyên lần thanh toán đã tạo cho cùng mã, kiểm tra hạn và lấy số tiền từ dữ liệu đã lưu.
453|Hoàn tất thanh toán|Khóa chuyến và payment/booking, kiểm tra trạng thái và số tiền trước khi ghi nhận kết quả.
472|Thời hạn và phát hành|Kiểm tra điều kiện còn giữ ghế tại thời điểm xử lý. Khi thành công, ghi đã trả và tạo vé cùng việc gửi thư trong transaction.
493|Bắt đầu hủy booking|Khóa chuyến và booking, xử lý trạng thái đã hủy/hết hạn và tách nhánh chưa trả với đã trả.
515|Điều kiện và khoản hoàn|Vé đã trả đi qua ngưỡng 24 giờ, điều kiện chưa soát vé và quy tắc áp dụng trước khi ghi huỷ và tạo khoản phải hoàn.
539|Ghi nhận hoàn|Khóa hồ sơ hoàn, xử lý lần ghi trước và ngăn ghi nhiều lần thành công. Là phần bàn giao vận hành.
590|Hàm sơ đồ mức boolean|API SQL này ghép layout với occupied_seats và trả available. Màn hình web đọc seat_claims qua bookingSeats để phân biệt held và sold.
602|Xem trạng thái tức thời|View suy ra expired từ held_at và giờ DB kể cả trước khi worker kịp cập nhật hàng.
`, '1-17,162-248,250-559,590-608');
file('pay-controller', 'src/controllers/payments/payments.controller.js', 'Controller', 'Xử lý HTTP checkout, thanh toán giả lập, polling và webhook SePay.', `
1|Phụ thuộc thanh toán|Controller dùng model đọc trạng thái và service điều phối yêu cầu. Helper bảo mật xác thực webhook thô.
8|Tạo controller thanh toán|Các action dùng booking đã được cấp quyền từ middleware. Hàm render dựng ngữ cảnh thanh toán.
12|Yêu cầu thanh toán hiện tại|Tạo lại ID ổn định từ booking khi còn có thể thanh toán, đọc payment và chỉ sinh mã cho pending.
16|Dữ liệu công khai cho checkout|Truyền tài khoản nhận, số tiền và mã theo điều kiện. Live dùng QR, Test dùng dữ liệu kiểm thử.
27|Mở một lần thanh toán|Kiểm tra đã trả, cấu hình cổng và hạn của booking trước khi gọi service.
33|Gọi startSepay|Khởi tạo/đọc lại payment của cùng booking. Xử lý tranh chấp đúng ràng buộc và redirect sang GET.
45|Nhánh giả lập|Yêu cầu bật simulator và booking còn hạn. Đọc số tiền đã lưu rồi dùng đường hoàn tất thông thường của SQL.
62|Trạng thái cho trình duyệt|Trả status, payable, deadline và giờ máy chủ để đồng hồ phía khách ít phụ thuộc giờ thiết bị.
70|Xác thực webhook|Kiểm tra cấu hình, kiểu dữ liệu và chữ ký/timestamp trên chính bytes nhận từ SePay.
76|Giải mã payload|Sau khi xác thực mới parse JSON, kiểm tra cấu trúc và loại giao dịch.
84|Tiếp nhận và ghi kết quả|Chỉ tiền vào được đưa vào xử lý thanh toán. HTTP 200 là xác nhận tiếp nhận; outcome mới cho biết đối soát.
`);
file('pay-service', 'src/services/payments/payments.service.js', 'Service', 'Sinh mã chuyển khoản ổn định, đối soát giao dịch và chống xử lý trùng.', `
1|Các thao tác đối soát|Dùng hàm băm ứng dụng và model khóa/đọc/ghi payment cùng sổ nhận webhook.
7|Định dạng mã chuyển khoản|Bảng ký tự base36, giới hạn 25 ký tự và miền 128-bit của UUID.
15|ID payment ổn định|Tạo UUID từ cùng môi trường, tài khoản nhận, cổng và booking. Mở lại cùng đặt chỗ có thể tìm được lần thanh toán trước.
23|UUID sang mã ngân hàng|Bỏ dấu gạch, đổi UUID hex sang base36, đệm đủ ký tự và đặt tiền tố.
27|Đọc lại ID từ mã|Kiểm tra tiền tố, độ dài và bộ ký tự, rồi chuyển số base36 về UUID trong khoảng hợp lệ.
36|Bắt đầu thanh toán|Gọi SQL tạo payment. Nếu tổng bằng 0 và vẫn pending, xác nhận qua cùng đường SQL thay vì yêu cầu chuyển khoản.
42|Kiểm tra tài khoản và mã|Đối chiếu đúng tài khoản/cổng cấu hình, rồi tìm ID payment từ mã chuyển khoản.
48|Khóa theo payment|Tuần tự hóa các giao dịch ngân hàng khác nhau cùng nhằm một payment, rồi đọc lại trạng thái sau khóa.
51|Cột mốc đối soát|Kiểm tra mã đúng booking, số tiền chính xác, giao dịch chưa được ghi đã trả.
56|Cửa sổ thời gian|So mốc ngân hàng với lúc giữ ghế, tạo payment và hạn. Tính theo độ chính xác thời gian nhận được.
66|Gọi hoàn tất ở SQL|Chỉ trả accepted nếu SQL xác nhận succeeded; SQL có thể từ chối nếu booking vừa hết hạn.
70|Một transaction cho mỗi webhook|Khóa theo mode + SePay event ID rồi đọc bản đã lưu để chống ghi nhận trùng.
75|Đánh giá lại có điều kiện|Với kết quả outside_window đã gắn booking, chỉ xét lại đúng mã, số tiền và thời gian đã lưu. Cập nhật đúng outcome khi thành công.
87|Sự kiện mới|Đối soát trước, lưu kết quả và trả outcome. Ghi nhận đối soát và hoàn tất nằm cùng transaction.
93|URL QR thanh toán|Gắn tài khoản nhận, ngân hàng, số tiền và nội dung chuyển khoản vào địa chỉ ảnh VietQR.
`);
file('pay-model', 'src/models/payments/payments.model.js', 'Model', 'Gọi hàm SQL, khóa giao dịch và ghi sổ webhook.', `
1|Chuẩn bị payment|Gọi bus.start_payment với booking ID và attempt ID dạng UUID đã xác định.
8|Chốt payment|Gọi bus.finish_payment và đọc kết quả trạng thái nguyên tử từ SQL.
15|Đọc trạng thái|Đọc dòng payment theo ID; phần đối soát ghép booking và mốc hạn/thời gian.
28|Khóa ở cấp giao dịch|Advisory lock theo mode/event hoặc theo attempt để chống xử lý song song trùng đối tượng. Khóa được giải phóng khi transaction kết thúc.
36|Đọc sổ webhook|Tìm giao dịch theo mode và ID sự kiện SePay để nhận ra yêu cầu gửi lại.
41|Ghi cả kết quả đối soát|Lưu số tiền, mốc giao dịch, mã chuyển khoản và outcome. Điều này giải thích tại sao 200 và chưa paid có thể cùng xuất hiện.
49|Đánh dấu đã chấp nhận|Cập nhật kết quả đối soát của giao dịch đã có khi xử lý lại thành công.
54|Danh sách giao dịch cần xem|Đọc theo mode với con trỏ trước ID, giới hạn số bản ghi để trang đối soát quản trị tải vừa đủ.
`);
file('sepay', 'src/security/sepay.js', 'Bảo mật', 'Xác thực bytes webhook và chuẩn hóa payload ngân hàng.', `
1|Thư viện xác thực|Dùng HMAC từ Node, so sánh an toàn và helper phân tích giờ của dự án.
5|Chuẩn hóa mã ngân hàng|Đưa tên cổng về chữ thường chữ/số để đối chiếu với cấu hình.
9|Kiểm tra timestamp và chữ ký|Yêu cầu raw body dạng Buffer, đúng mẫu chữ ký và timestamp trong cửa sổ thời gian.
13|Tính và so HMAC|Dùng timestamp và chính raw body để tính HMAC rồi so với header bằng helper an toàn.
17|Tách giao dịch tiền vào|Chỉ nhận in hoặc out; tiền ra được đánh cờ để controller bỏ qua bước đối soát.
20|Đọc dữ liệu ngân hàng|Tách ID, tài khoản, số tiền, thời gian ngân hàng và mã; chuẩn hóa thời gian ứng dụng.
24|Kiểm tra kiểu và miền|Chặn ID/số tiền ngoài miền an toàn hoặc tài khoản, giờ và gateway không hợp lệ.
27|Dữ liệu đưa vào đối soát|Chuẩn hóa mã, giới hạn độ dài thông tin tham chiếu và trả các số dưới dạng chuỗi.
`);
file('app', 'src/app.js', 'Kiến trúc', 'Đoạn đăng ký webhook, middleware trình duyệt và router đặt vé.', `
74|Mã request và bộ nhớ đệm|Gắn mã để truy vết và no-store cho phản hồi động.
80|Webhook cần raw body|Đặt route SePay trước JSON parser để HMAC kiểm chính xác dữ liệu nguyên bản.
83|Chuẩn hóa body của Express|Phân tích JSON/form theo giới hạn riêng. Trang đặt vé có nhiều trường hành khách.
89|Middleware áp dụng cho web|Nạp tài khoản, bố cục và CSRF trước khi vào router nghiệp vụ.
101|Lắp router nghiệp vụ|Đọc app.use để xác định route nào có tiền tố ở app và router nào tự khai báo đường dẫn đầy đủ.
107|Các router của luồng vé|Đăng ký đặt chỗ admin, đặt chỗ khách, thanh toán và vé theo thứ tự.
`, '74-113');
file('access', 'src/security/booking-access.js', 'Bảo mật', 'Cấp quyền tra cứu có chữ ký cho từng booking.', `
1|Công cụ xử lý cookie|Đọc cookie trên request và dùng digest có chữ ký làm bằng chứng quyền truy cập.
4|Bối cảnh của quyền|Gắn quyền với nonce của phiên và tài khoản hiện tại nếu có.
8|Cấu hình cookie|Tùy HTTPS mà chọn tên/secure, lấy hạn quyền và ký theo bối cảnh, booking và mốc hết hạn.
14|Cấp quyền xem booking|Cookie lưu mốc hết hạn và chữ ký. Path giới hạn ở booking đã biết, HttpOnly giới hạn truy cập từ JavaScript.
21|Kiểm tra quyền|Yêu cầu nonce đúng, cookie đúng định dạng, còn hạn và chữ ký xác thực trên cùng mã booking.
`);
file('cancel-controller', 'src/controllers/bookings/cancellations.controller.js', 'Controller', 'Hai đường hủy dùng chung form, phân biệt trạng thái pending và paid.', `
1|Các phụ thuộc của trang hủy|Đọc quote và gọi thao tác hủy qua service; định dạng ngày, tiền và tỉ lệ để render.
7|Chọn ngữ cảnh trang|Tùy khu khách hay admin mà dùng đường dẫn và mẫu trang phù hợp.
11|Chuẩn bị nội dung hủy|Đọc booking từ middleware và xác định cho phép xác nhận theo loại hủy.
16|Báo trước khoản hoàn|Chỉ tính cho đơn paid đúng trạng thái, định dạng số đã trả, phí và tiền hoàn. Lỗi nghiệp vụ được đưa về view.
27|Hiển thị khả năng xác nhận|Tạo URL hậu tố /huy hoặc /huy-ve và chuyển dữ liệu đến mẫu giao diện phù hợp.
33|Nhận xác nhận hủy|Yêu cầu trường confirm và xử lý gửi lại khi đơn đã hủy/hết hạn.
38|Kiểm tra lại trạng thái|Nếu trạng thái vừa đổi, trả lỗi xung đột. Gọi service rồi chuyển 303 về chi tiết khi thành công.
`);
file('cancel-service', 'src/services/bookings/cancellations.service.js', 'Service', 'Tính khoản hoàn dự kiến và chọn thao tác SQL hủy.', `
1|Quyền và hàm hủy|Nhận hai thao tác SQL hủy pending/paid và hàm kiểm tra quyền admin khi quản trị hủy thay.
6|Tính báo giá hủy|Đọc khoản đã thanh toán và quy tắc chuyến; kiểm tra mốc 24 giờ, chưa soát vé và có chính sách.
12|Tính tiền hoàn|Dùng BigInt và mẫu số 10000 cho basis points. Phí bằng tiền đã trả trừ tiền hoàn.
17|Gọi nhánh phù hợp|Chọn hàm SQL dựa vào paid. Admin cần xác nhận quyền và hủy trong cùng transaction.
`);
file('refund-model', 'src/models/bookings/refunds.model.js', 'Model', 'Đọc điều kiện, chính sách và tiến độ hoàn.', `
1|Đọc điều kiện hủy đã trả|Ghép booking, payment đã thành công, giờ khởi hành và tỷ lệ chính sách. Kiểm tra vé đã soát và hạn hủy ngay trong query.
16|Đọc trạng thái hoàn tiền|Ghép quyết định hủy, khoản phải hoàn và lần xử lý mới nhất để màn hình hiển thị.
36|Đọc khoản hoàn còn chờ|Lấy batch cho worker demo hoặc hàng chờ cần xử lý dựa trên mã và trạng thái.
46|Ghi kết quả hoàn trong SQL|Model truyền ID booking, mã lần xử lý và lý do lỗi sang hàm PostgreSQL.
`);
file('refund-service', 'src/services/bookings/refunds.service.js', 'Service', 'Các đoạn bàn giao ghi hoàn và vòng lặp hoàn giả lập.', `
1|ID lần xử lý hoàn|Dùng dữ liệu và helper tạo định danh để cùng một tham chiếu ngân hàng được đối chiếu nhất quán.
14|Hoàn do quản trị ghi|Nhận diện attempt thủ công và đăng ký kết quả với model. Phần vận hành phối hợp với Khoa.
21|Thử lại ở chế độ demo|Chỉ cho phép cơ chế demo khi cấu hình phù hợp; dựa vào lần xử lý trước để tìm định danh an toàn.
30|Giải quyết theo batch|Tìm các khoản chưa xử lý và ghi kết quả. Worker tiếp tục theo con trỏ tới khi hết batch.
41|Khởi chạy tác vụ nền|Timer có theo dõi công việc đang chạy và cung cấp cách dừng theo vòng đời tiến trình.
`);
file('expiry', 'src/services/bookings/booking-expiry.js', 'Worker', 'Đánh dấu đơn quá hạn theo batch, tránh trùng lần chạy.', `
1|Model hết hạn|Worker gọi hàm SQL expireBookings qua model đặt vé.
3|Cấu hình tác vụ|Dùng khoảng lặp và số lượng tối đa mỗi lượt từ cấu hình booking.
5|Một lượt dọn|Bám vào công việc đang chạy; xử lý lỗi qua log và giải phóng dấu hiệu đang chạy khi xong.
10|Hẹn và dừng|Tạo timer, thực hiện lượt đầu và trả hàm dừng để chờ công việc hiện tại hoàn tất.
`);
file('booking-display', 'src/controllers/bookings/booking-display.js', 'Giao diện', 'Chuyển trạng thái và tiền từ DB sang dữ liệu dùng trong view.', `
1|Helper định dạng|Đọc cách biểu diễn hoàn đã ghi, giờ và số tiền dùng chung trong view.
6|Bản dịch trạng thái|Đặt tên hiển thị cho các trạng thái domain của booking.
10|Dữ liệu chi tiết booking|Kết hợp trạng thái chuyến, nhãn, thời hạn, số tiền và thời gian theo định dạng trình bày.
23|Dữ liệu khoản hoàn|Xác định khoản cần hoàn, đã ghi và lỗi; gắn nhãn phù hợp với hủy chuyến hay khách tự hủy.
`);
file('pay-js', 'public/payment.js', 'Trình duyệt', 'Đếm ngược và polling trạng thái checkout.', `
1|Khởi tạo trang checkout|Đọc dữ liệu từ HTML và giữ các mốc thời gian dùng cho đếm ngược.
10|Tính thời gian còn lại|Hiển thị thời gian đến hạn theo dữ liệu từ máy chủ; refresh khi cần chuyển trạng thái.
22|Kiểm tra trạng thái|Gọi endpoint trạng thái và reload khi server báo đã trả hoặc booking không còn thanh toán được.
40|Hẹn kiểm tra tiếp|Dùng timer theo chu kỳ để tiếp tục cập nhật trang checkout.
`);
file('checkout', 'views/site/payments/checkout.hbs', 'Giao diện', 'Hiển thị các nhánh checkout và dữ liệu cho script polling.', `
1|Bố cục checkout|Render tiến trình và thông báo của đơn; view dựa vào các cờ controller truyền vào.
8|Đếm ngược và chế độ giả lập|Gắn dữ liệu polling khi đơn còn hạn. Với simulator, render form POST /gia-lap có CSRF.
18|QR và mã chuyển khoản|Test hiển thị hướng dẫn giao dịch test. Live hiện QR và thông tin nhận tiền của payment đang chờ.
32|Tạo payment và kết quả|Khi chưa tạo payment, hiển thị form bắt đầu. Khi đóng thanh toán hoặc đã trả, hiển thị hướng dẫn tương ứng.
48|Trạng thái đóng và tóm tắt đơn|Thông báo khi đóng hoặc thiếu cấu hình. Cột tóm tắt hiển thị mã, trạng thái và tổng tiền.
`);
file('lookup-view', 'views/site/bookings/lookup.hbs', 'Giao diện', 'Form tra cứu bằng mã và email liên hệ.', `
1|Trang tra cứu|Hiển thị hướng dẫn nhập đúng cặp mã đặt chỗ và email.
5|Gửi dữ liệu tra cứu|Form POST gửi các trường người dùng điền và CSRF. Thông báo được render từ kết quả controller.
`);
file('detail-view', 'views/site/bookings/detail.hbs', 'Giao diện', 'Bản đọc booking sau giữ ghế, tra cứu, thanh toán hoặc hủy.', `
1|Đầu trang chi tiết|Hiển thị tiêu đề và thông báo tương ứng trạng thái booking.
10|Hành trình và vé|Đọc các trường chuyến, hành khách, ghế và đường dẫn vé nếu dữ liệu đã có.
25|Tóm tắt và hành động|Các nút thanh toán/hủy phụ thuộc trạng thái đã được controller chuẩn bị.
`);
file('contact-view', 'views/site/bookings/contact.hbs', 'Giao diện', 'Form liên hệ, hành khách theo từng ghế và nhập mã ưu đãi.', `
1|Bước nhập thông tin|Giữ liên kết quay lại và các đầu vào ẩn của chặng đang chọn.
13|Liên hệ và hành khách|Render trường điền thông tin cùng câu lỗi; một mục tên cho mỗi ghế.
40|Tổng tiền và ưu đãi|Giá tạm tính được cung cấp bởi server. Mã được gửi để controller tính và kiểm tra lại.
`);
file('review-view', 'views/site/bookings/review.hbs', 'Giao diện', 'Trang xem lại giá/chính sách và form xác nhận giữ ghế có chữ ký.', `
1|Thông tin hành trình|Hiển thị lại chặng, liên hệ và người đi theo từng ghế.
17|Chính sách áp dụng|Render thông tin chính sách từ phiên bản đã gắn cho chuyến.
24|Bảng giá đã tính|Hiển thị tiền vé, ưu đãi và tổng. Dòng giữ 10 phút giải thích bước xác nhận.
32|Form xác nhận|Gửi CSRF, chặng, khách, ID ghế, dữ liệu hành khách và thông tin báo giá đã ký.
40|ID yêu cầu và giá đã ký|Các trường ẩn được kiểm tra khi POST. requestId theo cùng thao tác để việc gửi lại tránh tạo đơn mới.
48|Hai bước điều hướng|Nút mặc định xác nhận; nút sửa dùng formaction để quay lại bước chỉnh dữ liệu.
`);
file('cancel-view', 'views/partials/bookings/cancel-form.hbs', 'Giao diện', 'Form dùng chung để khách xác nhận hủy và xem khoản hoàn dự kiến.', `
1|Dựng trang xác nhận|Template nhận action, canConfirm và quote từ controller để hiển thị đúng loại hủy.
`);
file('refund-view', 'views/partials/bookings/refund.hbs', 'Giao diện', 'Hiển thị số phải hoàn và kết quả sau hủy.', `
1|Nội dung hoàn tiền|Dùng dữ liệu đã định dạng từ booking-display, phân biệt số đã trả, phí hoặc khoản hoàn và trạng thái xử lý.
`);
file('return-view', 'views/partials/bookings/return-leg.hbs', 'Giao diện', 'Đưa khách từ chi tiết đơn chiều đi sang tìm chiều về.', `
1|Khối chiều về|Dựng form hoặc hành động tìm lại theo điểm đã đảo và ngày về. Dữ liệu do booking controller chuẩn bị.
`);
file('round', 'supabase/migrations/20261207000100_round_trip.sql', 'PostgreSQL', 'Hai booking độc lập với ràng buộc liên kết chiều về.', `
1|Thêm quan hệ khứ hồi|return_of trỏ chiều về vào chiều đi; ràng buộc cấm tự liên kết và giới hạn một chiều về.
8|Hàm liên kết booking|Đọc và khóa các booking liên quan. Kiểm tra chủ sở hữu/email, tư cách booking chiều đi và mốc thời gian.
`);
file('ledger', 'supabase/migrations/20261212000100_sepay_transfers.sql', 'PostgreSQL', 'Sổ webhook tiền vào có khóa theo chế độ và ID sự kiện.', `
1|Mô hình giao dịch SePay đến|Các cột lưu mode, ID sự kiện, thời gian, tiền, mã, tham chiếu, booking và outcome.
13|Ràng buộc và truy vấn đối soát|Khóa/điều kiện ngăn ghi trùng và chỉ mục hỗ trợ lấy các dòng cần xem với thứ tự mới trước.
`);
file('ledger-update', 'supabase/migrations/20261212000200_sepay_reconcile_outcome.sql', 'PostgreSQL', 'Cấp quyền tối thiểu cho nhánh đánh giá lại webhook.', `
1|Quyền cập nhật outcome|Chỉ cấp vai trò ứng dụng quyền cập nhật cột outcome để chốt kết quả đối soát đã lưu.
`);
file('jobs', 'src/jobs.js', 'Worker', 'Điểm lắp worker giữ ghế hết hạn, gửi vé và hoàn demo.', `
1|Các công việc nền|Nhập worker theo miền nghiệp vụ rồi khởi động bằng cùng cấu hình và database.
6|Khởi động và dọn|Kích hoạt hết hạn giữ ghế, hoàn demo, gửi email và dọn dữ liệu xác thực.
16|Tắt có trật tự|Ngắt timer và chờ các tác vụ đang chạy để giảm nguy cơ bỏ dở dữ liệu nền.
`);
file('ticket-mail', 'src/services/tickets/ticket-mail.js', 'Worker', 'Điểm bàn giao từ booking đã trả sang gửi email vé của Khoa.', `
34|Đọc hàng chờ vé|Worker lấy việc gửi trong transaction, đọc booking đã trả và danh sách vé, cập nhật kết quả gửi tương ứng.
`, '34-46');
file('schema', 'supabase/migrations/20261126000100_init_bus.sql', 'PostgreSQL', 'Các bảng phục vụ trực tiếp bài đọc đặt chỗ và thanh toán.', `
70|Sơ đồ và tọa độ ghế|Layout chứa các ghế với mã và tọa độ tầng/hàng/cột. Xe chọn một layout.
124|Quy tắc hoàn vé|Mức hoàn được gắn với một phiên bản chính sách để áp dụng lại nhất quán cho chuyến.
128|Khuyến mãi và điều kiện|Tách dữ liệu quảng bá khỏi mức giảm, điều kiện phạm vi tuyến và thời gian.
188|Bảng booking|Mỗi đơn thuộc một chuyến và một chặng, có liên hệ, trạng thái và mã yêu cầu.
205|Từng ghế trong booking|Nối số ghế và tên hành khách với booking và giá lưu.
212|Số giảm đã chốt|Nối booking với ưu đãi đã áp dụng và giá trị tiền giảm.
217|Lần thanh toán|Liên kết attempt với booking, số tiền, trạng thái và thời điểm xử lý.
227|Vé theo ghế đặt chỗ|Từng vé tham chiếu một ghế đã đặt. Sau thanh toán đây là cầu nối sang phần của Khoa.
237|Hủy và hoàn|Lưu quyết định hủy, số phải hoàn và các lần thực hiện. Tách yêu cầu hoàn khỏi việc đã chuyển tiền.
257|Hàng chờ gửi vé|Lưu việc gửi, trạng thái và lần thử để worker xử lý sau khi thanh toán.
286|Chỉ mục và ràng buộc|Hỗ trợ truy vấn theo chủ, chuyến và thời hạn; các chỉ mục unique có điều kiện giới hạn số giao dịch thành công.
`, '70-89,124-149,188-231,237-267,286-301');
file('tests-book', 'test/bookings.test.js', 'Kiểm thử', 'Bằng chứng chạy HTTP thật với database riêng cho chọn ghế, ưu đãi, giữ, tra cứu và hủy.', `
1|Dựng ca thử HTTP|Dùng Node test, client độc lập và hàm đọc form ẩn để gửi lại đúng trình tự giao diện.
25|Chuẩn bị dữ liệu|Tạo máy chủ test, lấy chuyến/ghế seed và dựng các client riêng cho khách, khách khác và người quan sát.
36|Tạo helper|Dùng chung URL sơ đồ, trạng thái, dữ liệu liên hệ và luồng xác nhận.
61|Kiểm tra chọn ghế|Kiểm tra HTML/JSON, ghế ID giả, trùng, chặng đảo và xác nhận thao tác đọc không tạo booking.
76|Kiểm tra khuyến mãi|Kiểm tra điều kiện áp dụng, số giảm, chữ ký, thay đổi giá và rollback.
107|Hai lượt giữ song song|Chỉ một yêu cầu thắng tranh chấp; booking pending có đúng 10 phút và gửi lại cho cùng kết quả.
134|Tra cứu và hủy pending|Thử mã + email, giới hạn hiển thị, huỷ nhiều lần và kiểm tra ghế có thể đặt lại.
161|Tài khoản, chặng kề và hết hạn|Xác nhận booking thuộc người dùng, chặng rời nhau có thể dùng cùng ghế và worker giải phóng đúng hạn.
190|So cùng ghế trên hai chặng|Chặng đã thanh toán trả sold, chặng bắt đầu đúng vị trí trả của chặng kia trả available.
194|Xác minh hết hạn|Điều chỉnh mốc ở database test và kiểm tra tác vụ hết hạn, trạng thái cùng việc trả ghế.
215|Chuyến ngừng bán|Đơn mới không thể xác nhận dựa trên form xem lại bị cũ sau khi chuyến bị hủy.
224|Giới hạn tra cứu|Nhiều lần tra cứu sai đi qua rate limiter để bảo vệ đầu vào xác minh mã và email.
`);
file('tests-pay', 'test/payments.test.js', 'Kiểm thử', 'Bộ test thanh toán thật ở mức tích hợp và các tình huống biên SePay.', `
1|Phụ thuộc test|Dùng test client và ứng dụng với cấu hình thử nghiệm, fixture do repo cung cấp.
16|Ứng dụng và dữ liệu|Tạo môi trường Có/Không SePay và tài khoản, ghế, máy gửi thư kiểm thử dùng trong các kịch bản.
72|Helper booking và webhook|Chuẩn bị giữ chỗ, payment và thông báo thử nghiệm để mỗi ca tập trung vào điều kiện cần kiểm chứng.
111|Chữ ký, số tiền và gửi lặp|Thử sai số tiền, dữ liệu thay đổi và các callback đồng thời. Kiểm số tiền, vé và kết quả cuối.
166|Trạng thái không đủ điều kiện|Chuyến/booking đã hủy hoặc quá hạn không phát hành vé qua thanh toán.
271|Hiệu lực vé sau hủy|Đọc cạnh thanh toán → vé → hủy ở cả các phần Minh và Khoa.
291|Ưu đãi đủ 100%|Tổng bằng 0 phát hành một bộ vé khi xác nhận thanh toán. Không cần mã QR chuyển 0 đồng.
305|Tranh chấp với hết hạn|Đồng bộ hai tác vụ ở sát deadline để chắc cơ sở dữ liệu kiểm tra lại đúng thời điểm.
386|Thời gian trước booking|Giao dịch được báo sớm hơn booking phải ở ngoài cửa sổ đối soát.
403|Làm tròn thời gian và phát lại|Bao phủ thời gian theo phút được chấp nhận và gửi lại cùng sự kiện đã lưu mà không nhân đôi vé.
`, '1-185,271-353,386-432');
file('tests-refund', 'test/refunds.test.js', 'Kiểm thử', 'Các ca hủy vé đã trả, ngưỡng 24 giờ và bàn giao hoàn.', `
152|Hủy đúng quyền và chính sách|Chủ đơn và khách đã xác minh có thể yêu cầu hủy. Test đối chiếu số hoàn và nhánh lỗi giả lập.
190|Sát giờ khởi hành|Chuyến còn dưới 24 giờ bị từ chối kể cả gửi POST thẳng thay vì dùng nút giao diện.
211|Biên 24 giờ tại PostgreSQL|Phân biệt đúng 24 giờ với thiếu một microsecond ở giờ DB.
239|Bàn giao hoàn Live|Live chờ quản trị ghi hoàn và kiểm tra lần ghi lại cùng mã tham chiếu.
265|Hủy cả chuyến|Bài phối hợp Duy/Minh/Khoa kiểm tra hủy các booking và ghi một khoản hoàn đủ tiền cho mỗi đơn đã trả.
`, '152-308');
file('tests-round', 'test/round-trip.test.js', 'Kiểm thử', 'Khứ hồi đúng ngày, đúng chủ, theo thứ tự thời gian và chỉ một chiều về.', `
1|Chuẩn bị test khứ hồi|Dựng client và hàm giải mã form xem lại để tạo booking đúng luồng HTTP.
19|Tạo chuyến cho kịch bản|Thiết lập chuyến tới, chuyến về và dữ liệu chặng cho từng ca kiểm tra.
60|Ngày về từ trang tìm |Kiểm tra form cho phép chọn khứ hồi và xử lý ngày nhập bất hợp lệ.
71|Đảo chiều tìm chuyến|Đơn đi cho phép tìm điểm đi/đến đảo ngược từ booking đã ghi.
85|Kiểm tra liên kết lệch|Chặn chuyến về quá sớm và khách vãng lai có email khác.
98|Liên kết thành công|Hai booking được lưu độc lập; booking về nhận trường return_of.
114|Chiều về duy nhất|Thử tạo liên kết thứ hai khi chiều đi đã có đơn về.
`);
file('tests-sim', 'test/simulator.test.js', 'Kiểm thử', 'Chế độ giả lập và tác động lên đơn mà không cần chuyển tiền.', `
1|Dữ liệu cấu hình thử|Các biến và hàm khởi động app dùng riêng cho test.
9|Biến môi trường|Cổng giả lập bị từ chối ở production và không xuất hiện cùng cổng SePay thật.
18|Mở checkout|Duyệt hai chế độ có/không simulator. Kiểm tra form, giữ booking và lấy trang thanh toán.
36|Thao tác và đối chiếu vé|Thử cả trường hợp bị cấm và cho phép. Khi demo chạy, kiểm tra paid, đúng số vé và thao tác lặp không tạo thêm payment.
`);
file('tests-ui', 'test/acceptance/demo.test.js', 'Kiểm thử', 'Xác nhận cập nhật sơ đồ thật trên trình duyệt qua một chu kỳ giữ và trả ghế.', `
315|Ghi nhận trình duyệt hiện tại|Lấy thời điểm khởi tạo trang và ID một ghế mở để so DOM trước/sau.
319|Người khác giữ rồi hủy|Một client độc lập giữ ghế. Trình duyệt đợi đúng ghế bị khóa, sau đó đợi mở lại khi booking bị hủy.
325|Kiểm tra vẫn cùng trang|So performance.timeOrigin và thực hiện chọn ghế, gửi form bước tiếp theo qua trình duyệt.
`, '315-330');

export const lessons = [
  {
    id: 'UC-DV-001', title: 'Chọn ghế theo chặng', nav: 'Chọn ghế', description: 'Theo hai request tải sơ đồ và cập nhật JSON. Đọc cách PostgreSQL quyết định một ghế còn trống trên chặng đón và trả.',
    check: ['Đọc được vì sao chặng 1 → 2 và 2 → 3 dùng chung ghế.', 'Theo được từ ID ghế trong JSON đến checkbox bị khóa.', 'Giải thích lúc nào chọn ghế mới trở thành giữ chỗ.'],
    practice: ['Ghế A01 đang giữ từ điểm 1 đến 2. Trạng thái ở chặng 2 đến 3 là gì?', 'Available nếu không có đơn khác trùng chặng. Hai khoảng chỉ chạm nhau ở điểm 2.'],
    steps: [
      ['Từ chuyến sang chọn ghế','trip-entry',151,'Chuyến truyền ID cùng vị trí đón và trả vào link.'],
      ['Nhận chặng và dựng trang','routes',24,'GET mở HTML, GET /trang-thai trả JSON. Hai route dùng cùng bộ kiểm tra chặng.'],
      ['Ghép ghế và trạng thái','book-model',14,'Layout cho biết có ghế nào; dữ liệu chiếm chỗ quyết định trạng thái trên chặng.'],
      ['Tính giao của hai chặng','sql-actions',33,'So sánh hai đầu mút bằng dấu nhỏ hơn.'],
      ['Đổi trạng thái trên trang','seat-js',49,'Polling cập nhật checkbox theo ID ghế.'],
      ['Kiểm chứng trên trình duyệt','tests-ui',319,'Giữ ghế ở một client, quan sát client khác cập nhật mà không tải trang.'],
    ],
    files: ['trip-entry','routes','validate','booking','book-model','sql-actions','ops','seat-plan','seat-view','seat-part','seat-js','book-service','tests-book','tests-ui'],
  },
  {
    id: 'UC-DV-002', title: 'Tạo đặt chỗ và giữ ghế', nav: 'Tạo đặt chỗ', description: 'Đi từ form hành khách tới booking pending, chữ ký giá, transaction và cách trả ghế sau 10 phút.',
    check: ['Tìm được request bắt đầu ghi booking.', 'Giải thích kiểm tra đồng thời và gửi lại cùng mã yêu cầu.', 'Phân biệt tạo booking, thời hạn đọc tức thời và tác vụ hết hạn.'],
    practice: ['Hai khách bấm xác nhận cùng ghế, cùng chặng. Đoạn nào ngăn bán trùng?', 'Hàm hold_booking khóa hàng chuyến, sau đó kiểm tra occupied_seats bên trong transaction trước khi ghi.'],
    steps: [['Nhập thông tin','contact-view',13,'Mỗi ghế có một mục tên hành khách.'],['Gửi bản xem lại','review-view',32,'Form chứa giá đã ký và requestId.'],['Xác nhận và gán chủ','booking',145,'Lấy danh tính từ phiên, hợp thức hóa payload rồi gọi service.'],['Mở transaction','book-service',72,'Ghi booking và kiểm tra lại giá trong cùng transaction.'],['Khóa chuyến và giữ ghế','ops',298,'Tuần tự hóa ghi trên cùng chuyến và so tập ghế đã chiếm.'],['Đánh dấu hết hạn','expiry',5,'Worker gọi SQL dọn booking pending theo batch.'],['Kiểm chứng hai yêu cầu','tests-book',107,'Kiểm tra chỉ một bên giữ được cùng ghế.']],
    files: ['routes','booking','validate','book-service','book-model','contact-view','review-view','detail-view','ops','schema','sql-actions','expiry','jobs','access','tests-book'],
  },
  {
    id: 'UC-DV-003', title: 'Thanh toán VietQR và SePay', nav: 'Thanh toán SePay', description: 'Lần từ booking pending đến mã chuyển khoản, webhook được xác thực, ghi paid và bàn giao gửi email vé.',
    check: ['Phân biệt booking ID, payment attempt và ID giao dịch ngân hàng.', 'Đọc được vì sao webhook HTTP 200 vẫn có thể là wrong_amount.', 'Tìm được khóa chống ghi trùng và điều kiện kiểm tra giờ.'],
    practice: ['Webhook báo 200 OK nhưng đơn vẫn pending. Đọc kết quả ở đâu?', 'Đọc outcome trong sổ bus.sepay_transfers. Controller trả 200 khi tiếp nhận hợp lệ; chỉ accepted mới xác nhận thanh toán thành công.'],
    steps: [['Tạo yêu cầu theo booking','pay-controller',27,'Booking phải còn khả năng trả; số tiền lấy từ dữ liệu đã lưu.'],['Tạo mã và QR','pay-service',23,'Mã chuyển khoản chứa ID payment dưới dạng base36.'],['Nhận raw webhook','app',81,'Route đứng trước JSON parser để bảo toàn dữ liệu ký.'],['Xác minh chữ ký và thời gian','sepay',9,'Xác minh thông báo đến trước khi đưa vào đối soát.'],['Đối soát và chống trùng','pay-service',70,'Khóa event rồi khóa payment, kiểm tiền và cửa sổ thời gian.'],['Chốt paid và tạo vé','ops',453,'Một thao tác SQL ghi trạng thái, phát hành vé và tạo việc gửi.'],['Bàn giao gửi vé','ticket-mail',34,'Worker đọc hàng chờ dùng chung với phần Khoa.'],['Kiểm thử tình huống thời gian','tests-pay',386,'Dự đoán kết quả khi giờ ngân hàng đi trước giờ giữ booking.']],
    files: ['routes','booking','app','pay-controller','pay-service','pay-model','sepay','pay-js','checkout','ops','schema','ledger','ledger-update','ticket-mail','jobs','tests-pay','tests-sim'],
  },
  {
    id: 'UC-DV-004', title: 'Tra cứu bằng mã và email', nav: 'Tra cứu đặt chỗ', description: 'Theo form tra cứu, xác minh email liên hệ và quyền xem riêng cho một booking.',
    check: ['Tìm được chỗ so sánh email đã lưu.', 'Biết cookie được ràng buộc với booking và phiên thế nào.', 'Theo được từ owned đến màn hình hiển thị.'],
    practice: ['Biết UUID của booking có đủ để xem chi tiết không?', 'Phải có quyền sở hữu theo tài khoản hoặc cookie tra cứu còn hạn và đúng chữ ký. Tra cứu ban đầu cần mã cùng email liên hệ.'],
    steps: [['Nhập mã và email','lookup-view',5,'Form POST có CSRF.'],['Kiểm tra và cấp quyền','booking',177,'Thông tin hợp lệ mới gọi access.grant.'],['Ký và xác minh cookie','access',14,'Cookie gắn với booking, ngữ cảnh và mốc hết hạn.'],['Kiểm tra quyền chi tiết','booking',188,'Quyền tra cứu và tài khoản được áp dụng đúng đường dẫn.'],['Đối chiếu bằng test','tests-book',134,'Kiểm tra sai email và hủy lặp.']],
    files: ['routes','booking','validate','book-model','access','booking-display','lookup-view','detail-view','tests-book'],
  },
  {
    id: 'UC-DV-005', title: 'Hủy đặt chỗ chưa thanh toán', nav: 'Hủy đơn đang chờ', description: 'Lần theo hủy pending và quan sát ghế mở lại kể cả khi yêu cầu hủy được gửi nhiều lần.',
    check: ['Đọc được chỗ bắt buộc khách xác nhận.', 'Tìm được khóa phối hợp giữa thanh toán và hủy pending.', 'Giải thích tại sao đơn đã hủy không còn chặn ghế.'],
    practice: ['Khách mở form hủy, nhưng thanh toán thắng ngay trước khi khách gửi. Điều gì xảy ra?', 'SQL khóa hàng, đọc lại booking và chặn hủy pending nếu booking đã paid. Khách phải dùng chính sách hủy vé đã thanh toán.'],
    steps: [['Route hủy pending','routes',31,'Kiểm tra quyền trước khi dựng form hoặc nhận xác nhận.'],['Nhận xác nhận','cancel-controller',33,'Xử lý form, gửi lại và thay đổi trạng thái.'],['Chọn hành động SQL','cancel-service',17,'Gọi đúng hàm pending hoặc paid.'],['Khóa và đọc lại trạng thái','sql-actions',2,'Dùng cùng trật tự khóa với đường thanh toán.'],['Xem ghế mở lại','tests-book',148,'Hủy xong, JSON trả available cho đúng chặng.']],
    files: ['routes','cancel-controller','cancel-service','book-model','cancel-view','access','sql-actions','ops','tests-book','tests-ui'],
  },
  {
    id: 'UC-DV-006', title: 'Hủy vé đã thanh toán', nav: 'Hủy vé và hoàn tiền', description: 'Đọc điều kiện hủy, số tiền hoàn theo chính sách và điểm bàn giao quản trị ghi nhận hoàn.',
    check: ['Theo được ngưỡng ít nhất 24 giờ và điều kiện vé chưa soát.', 'Tính được tiền hoàn từ basis points.', 'Phân biệt khoản phải hoàn với đã chuyển hoàn.'],
    practice: ['Đã trả 200.000 ₫, tỷ lệ hoàn 7.500 điểm cơ bản. Khách nhận lại bao nhiêu?', '150.000 ₫. Số phải hoàn bằng 200.000 × 7.500 / 10.000, phần phí là 50.000 ₫.'],
    steps: [['Route hủy vé đã trả','routes',32,'Nhánh paid dùng /huy-ve và kiểm tra booking thuộc quyền.'],['Đọc điều kiện và báo giá','cancel-service',6,'Kiểm tra thời gian, vé chưa soát và tỷ lệ áp dụng.'],['Ghi hủy và khoản phải hoàn','ops',493,'SQL kiểm tra lại, ghi hủy và khoản hoàn trong transaction.'],['Đọc trạng thái hoàn','booking-display',23,'Hiển thị kết quả ghi nhận hoặc đang chờ xử lý riêng với trạng thái vé.'],['Kiểm thử đúng ngưỡng','tests-refund',211,'So kết quả đúng 24 giờ với thiếu một microsecond.']],
    files: ['routes','cancel-controller','cancel-service','refund-model','refund-service','book-model','booking-display','cancel-view','refund-view','detail-view','ops','schema','tests-refund'],
  },
  {
    id: 'UC-DV-007', title: 'Áp dụng ưu đãi', nav: 'Ưu đãi và giá vé', description: 'Từ mã khách nhập đến tổng tiền đã chốt. Theo cùng ba con số qua form, SQL và payment.',
    check: ['Tìm được điều kiện về thời gian và phạm vi tuyến.', 'Tính được mức giảm tiền cố định và phần trăm.', 'Giải thích vì sao dữ liệu giá đã ký vẫn phải được đối chiếu ở SQL.'],
    practice: ['Khách đã xem giá nhưng ưu đãi hết hạn trước lúc xác nhận. Có tạo đơn với giá cũ không?', 'Hàm giữ chỗ kiểm tra lại hiệu lực và phạm vi ưu đãi. Service chỉ giữ kết quả nếu các số tiền ghi trong transaction khớp bản xem lại đã ký.'],
    steps: [['Nhập và xem lại ưu đãi','booking',119,'Controller gọi báo giá với promo khách vừa gửi.'],['Phạm vi và hiệu lực','book-model',26,'Model kiểm tra thời điểm công bố, thời gian áp dụng và tuyến.'],['Tính và ký báo giá','book-service',49,'Tính giảm bằng số nguyên rồi ký dữ liệu phía server.'],['Kiểm tra lại ở DB','ops',350,'Đọc giá/ràng buộc ưu đãi trong transaction giữ chỗ.'],['So tiền và rollback','book-service',78,'Nếu ba số tiền lệch, hủy transaction giữ chỗ.'],['Kiểm thử sửa giá','tests-book',76,'Kiểm tra tính áp dụng, chữ ký và nhất quán khi giá đổi.']],
    files: ['booking','contact-view','review-view','validate','book-service','book-model','ops','schema','pay-service','tests-book','tests-pay'],
  },
  {
    id: 'Bổ sung', title: 'Khứ hồi, demo và đối soát', nav: 'Khứ hồi và demo', description: 'Đọc các phần mở rộng đã tích hợp vào phần Minh. Khứ hồi phối hợp Duy; email vé và ghi hoàn phối hợp Khoa.',
    check: ['Theo trường return_of giữa hai booking.', 'Tìm được nhánh giả lập và các bảo vệ của nó.', 'Xác định tác vụ nền nhận việc khi web đã phản hồi.'],
    practice: ['Hai chiều có chung thời hạn và payment không?', 'Mỗi chiều có booking và payment riêng. return_of liên kết hai đặt chỗ và hàm SQL kiểm tra cùng chủ, đúng thứ tự thời gian và chỉ một chiều về.'],
    steps: [['Lối sang tìm chiều về','booking',200,'Chi tiết đơn chuẩn bị dữ liệu tìm chuyến đảo chiều.'],['Liên kết hai booking','round',8,'Áp dụng các ràng buộc ngay trong database.'],['Thanh toán giả lập','pay-controller',45,'Demo dùng số tiền từ booking và gọi cùng hàm chốt payment.'],['Sổ đối soát','ledger',1,'Lưu kết quả mỗi sự kiện để kiểm tra với giao dịch ngân hàng.'],['Worker hậu xử lý','jobs',6,'Hết hạn, hoàn demo và gửi email chạy sau request.']],
    files: ['trip-entry','booking','book-service','book-model','return-view','round','tests-round','pay-controller','pay-service','pay-model','ledger','ledger-update','checkout','tests-sim','jobs','ticket-mail','refund-service'],
  },
];
file('trip-read', 'src/models/trips/trip-search.model.js', 'Model', 'Phần đếm ghế theo chặng trên trang chi tiết chuyến, ngay trước trang chọn ghế.', `
19|Đếm số ghế của chặng|Lấy tổng ghế của layout trừ đi tập ID ghế đã chiếm của cùng chuyến/chặng. Hàm occupied_seats dùng điều kiện trùng chặng ở SQL.
66|Đọc chuyến và layout|Lấy thông tin chuyến, tên tuyến, xe và sơ đồ được gán.
75|Đọc option công khai|Lấy chặng phù hợp với vị trí đã gửi và ghép giờ/giá/số ghế còn cho trang chi tiết.
`, '19-25,66-85');
file('trip-view', 'views/site/trips/detail.hbs', 'Giao diện', 'Form chọn cặp điểm trong chi tiết chuyến và liên kết chọn ghế.', `
8|Form chọn chặng|Truyền vị trí điểm đón và trả qua query GET, cùng tham số chiều về nếu có.
30|Thông tin xe và chặng|Hiển thị layout của xe, giờ, giá và số ghế trống tính theo chặng.
52|Link chọn ghế|Controller chỉ truyền seatHref khi option còn ghế và quyền vai trò phù hợp.
`, '8-53');
file('seat-css', 'public/site.css', 'Giao diện', 'Các selector liên quan đến tầng ghế, lối đi, trạng thái và ghế đang được chọn.', `
450|Phần chú thích sơ đồ|Mỗi trạng thái có một ô minh họa; nhãn và checkbox vẫn giúp nhận biết ngoài màu sắc.
456|Mặt bằng xe|Flex xếp các tầng nhau. Lưới và ô gap bố trí các hàng và lối đi.
463|Hình dáng một ghế|Định dạng ô xem trước và ô chọn; JavaScript điều chỉnh trạng thái thông qua thuộc tính HTML.
475|Trạng thái tương tác|CSS đọc data-seat-state để tô held/sold. :checked và :disabled quyết định kiểu của ghế đang chọn.
481|Vùng thông báo|Ẩn khi rỗng; hiện khi polling có xung đột hoặc chặng hết ghế.
`, '450-482');
file('segment-view', 'views/partials/bookings/segment.hbs', 'Giao diện', 'Các trường ẩn bảo toàn chặng qua từng form.', `
1|Thông số chặng|Dùng hidden input cho vị trí đón và trả, kèm liên kết chiều về nếu có. Middleware kiểm tra lại khi form gửi lên.
`);
file('env', 'src/config/env.js', 'Cấu hình', 'Cách mã nguồn đọc SePay, giả lập và các chu kỳ của booking.', `
121|Chọn chế độ SePay|Đọc disabled/test/live. Chế độ disabled chỉ trả cấu hình giả lập khi có bật và không ở production.
133|Kiểm tra cấu hình ngân hàng|Đọc cấu hình cổng, chủ nhận và bí mật nhận webhook. Dữ liệu thật đến từ biến môi trường.
182|Chu kỳ booking|Thiết lập chu kỳ polling, dọn đơn hết hạn, giới hạn batch và hạn cookie tra cứu.
188|Bàn giao thanh toán và thư|Cấu hình SMTP và SePay được đọc riêng. Worker dùng thêm chu kỳ đọc hàng chờ gửi vé.
`, '121-145,182-189,191-194');
file('worker', 'src/worker.js', 'Worker', 'Tiến trình tách riêng phục vụ hết hạn, hoàn demo và gửi vé khi triển khai.', `
1|Nạp phụ thuộc|Dùng cùng config, database, mailer và job scheduler với ứng dụng web.
7|Xác minh cấu hình|Nạp cấu hình và yêu cầu SMTP cho tiến trình gửi email vé độc lập.
16|Khởi động tác vụ|Tạo pool, kiểm tra database rồi lắp jobs và mailer.
23|Dừng theo tín hiệu|Giới hạn thời gian chờ, chờ tác vụ đang chạy, giải phóng pool khi nhận SIGINT hoặc SIGTERM.
`);
file('reconcile', 'src/controllers/payments/sepay-reconciliation.controller.js', 'Controller', 'Điểm đọc chung với quản trị để xem kết quả giao dịch SePay đã nhận.', `
1|Chuẩn bị nhãn đối soát|Controller dùng dữ liệu payment đã ghi và chuyển outcome, tiền, thời gian thành dữ liệu xem được.
15|Đọc danh sách đối soát|Xử lý con trỏ, giới hạn truy vấn và chuyển kết quả vào view. Đây là phần quản trị để kiểm tra các sự kiện tiền vào.
`);

lessons[0].files.splice(1, 0, 'trip-read', 'trip-view');
lessons[0].files.push('segment-view', 'seat-css', 'env');
lessons[1].files.push('segment-view', 'env', 'worker');
lessons[2].files.push('env', 'worker', 'reconcile');
lessons[3].files.push('env');
lessons.at(-1).files.push('env', 'worker', 'reconcile');

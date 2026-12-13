import { step as s } from './guide-steps.mjs';

const route = (...args) => s('routes', ...args);
const booking = (...args) => s('booking', ...args);
const service = (...args) => s('book-service', ...args);
const model = (...args) => s('book-model', ...args);
const payment = (...args) => s('pay-service', ...args);

export function bookings(n) {
  const review = booking('Tính giá trên máy chủ',119,'Báo giá|Chặng, ghế và mã giảm giá cùng quyết định báo giá.',123,'Mã lỗi|Tính lại khi bỏ mã để khách có thể sửa thông tin.',126,'Một lần yêu cầu|Sinh requestId cho lần xác nhận sắp tới.',127,'Ký|Ràng buộc dữ liệu xem lại với ngữ cảnh đặt vé.');
  const verify = booking('Kiểm tra lại trước khi giữ',149,'Đầu vào|Đọc lại hành khách theo bộ ghế gửi lên.',155,'Chữ ký|Kiểm tra chữ ký của thông tin, chặng và giá. Trường ẩn vẫn có thể bị sửa.',160,'Giao dịch|Chỉ gọi confirmBooking sau khi vượt qua kiểm tra.');
  const total = service('Đối chiếu giá khi ghi',78,'Đọc lại|Lấy tổng thực tế theo ID vừa giữ ngay trong transaction.',80,'So sánh|Đối chiếu cả giá gốc và phần giảm.',82,'Sai giá|Ném lỗi để hoàn tác giao dịch nếu số tiền thay đổi.');
  if(n===2) return [
    route('Từ ghế đến xác nhận',26,'Thông tin|Chuyển bộ ghế sang form hành khách.',27,'Xem lại|Kiểm tra thông tin và dựng báo giá.',28,'Xác nhận|Áp hạn mức trước khi xử lý yêu cầu giữ.'),
    s('contact-view','Gắn người vào ghế',28,'Email|Dùng chung một email liên hệ cho cả đơn.',42,'Mã ghế|Hiển thị mã ghế để khách phân biệt người đi.',43,'Tên hành khách|ID của ghế giúp phân biệt từng trường tên.'),
    review,s('review-view','Chuyển dữ liệu sang POST',32,'Gửi form|action do máy chủ cung cấp.',40,'Gửi lại|requestId giữ nguyên nếu gửi lại cùng form.',45,'Toàn vẹn|Gửi kèm chữ ký để máy chủ nhận ra dữ liệu đã bị sửa.'),verify,
    service('Mở giao dịch',73,'Nguyên tử|Các bước giữ ghế và kiểm giá cùng thành công hoặc cùng bị hủy.',75,'Giữ|Dùng kết nối trx cho requestHold.'),
    model('Truyền chặng và hành khách',43,'Lệnh giữ|Gọi hàm giữ chỗ với tham số có kiểu.',44,'Phạm vi|ID chuyến và hai vị trí xác định đoạn chiếm ghế.',45,'Chống lặp|Đưa danh sách hành khách và requestId vào cùng lệnh.',47,'Kết quả|ID trả về dùng để kiểm tra giá và mở chi tiết.'),total,
    booking('Quay về đơn',162,'Khách vãng lai|Cấp quyền xem đúng đơn vừa tạo.',165,'Điều hướng|303 đưa khách sang trang đơn qua GET.'),
    s('expiry','Khi khách không thanh toán',6,'Một lượt|Nếu đang có tác vụ xử lý hết hạn, dùng lại promise đang chạy.',7,'Dọn trạng thái|Cho phép chạy lượt kế tiếp kể cả khi gặp lỗi.',9,'Theo chu kỳ|Đọc khoảng chạy từ cấu hình của tiến trình.')];
  if(n===3) return [
    route('Mở trang thanh toán',33,'Phạm vi|Kiểm tra quyền trên booking cho cả GET và POST.',34,'Tách thao tác|GET dựng trang, POST khởi tạo thanh toán.',36,'Theo dõi|Trình duyệt đọc trạng thái từ endpoint riêng.'),
    s('pay-controller','Kiểm tra khả năng thanh toán',30,'Đã trả|Quay lại trang kết quả để tránh tạo lại.',32,'Hết hạn|Dừng khi đơn không còn payable.',34,'Khởi tạo|Truyền mã đơn và cấu hình vào service.'),
    payment('Lập mã chuyển tiền',37,'Định danh|Từ mã đơn xác định lần thanh toán.',38,'Số tiền|Đọc thông tin từ giao dịch đã chuẩn bị.',24,'Mã hóa|Chuyển UUID sang số nguyên rồi biểu diễn cơ số 36 kèm tiền tố.'),
    s('checkout','Hiển thị QR',9,'Dữ liệu cho JS|Trang mang theo URL trạng thái và thời hạn.',23,'Quét mã|Ảnh QR chỉ hướng dẫn chuyển khoản. Bằng chứng thanh toán đến qua webhook.'),
    s('app','Nhận yêu cầu từ SePay',81,'Byte gốc|Giữ nguyên body dạng Buffer để chữ ký khớp.',83,'Thứ tự middleware|JSON parser chung nằm sau route webhook.'),
    s('sepay','Xác thực và đọc sự kiện',12,'Độ lệch|Loại chữ ký lệch quá 300 giây.',13,'HMAC|Ký lại timestamp và body gốc để so khớp.',19,'Tiền ra|Phân biệt tiền đi với tiền vào.',23,'Giờ ngân hàng|Chuyển giờ giao dịch sang mốc thời gian dùng để đối soát.'),
    payment('Phân biệt hai kiểu trùng',73,'Cùng sự kiện|Khóa theo chế độ và mã giao dịch SePay.',74,'Tra lịch sử|Xem đã xử lý lần gửi này chưa.',49,'Cùng mã thanh toán|Các khoản chuyển khác nhau cho cùng lần thanh toán vẫn phải xử lý tuần tự.'),
    payment('Ghép tiền vào đơn',44,'Đích|Kiểm tra tài khoản và ngân hàng nhận.',45,'Giải mã|Từ nội dung tìm ID lần thanh toán.',54,'Số tiền|So khớp với số tiền đã lưu.',55,'Đã xong|Nhận biết khi lần thanh toán đã thành công.'),
    payment('Xét cửa sổ thanh toán',60,'Độ chính xác|Nhận biết mốc tròn phút để chọn độ phân giải khi so giờ.',61,'Cận dưới|Đọc cách kết hợp giờ giữ đơn và tạo thanh toán.',62,'Thứ tự|Giao dịch thanh toán tạo trước lúc giữ đơn là bất hợp lệ.',63,'Cận trên|Chạm hạn chót cũng bị loại.',66,'Chốt|Chỉ tới finishPayment sau mọi kiểm tra.'),
    s('pay-controller','Vì sao HTTP 200 mà vẫn chờ?',85,'Kết quả nghiệp vụ|handleSepay trả về kết quả đối soát.',86,'Nhật ký|Tra outcome theo ID giao dịch.',88,'Phản hồi|success xác nhận đã tiếp nhận webhook. Một khoản không khớp vẫn có thể đi tới đây.'),
    s('pay-js','Cập nhật màn hình',24,'Kiểm tra|Gọi URL trạng thái lấy từ trang.',32,'Thoát chờ|Khi hết pending hoặc không còn được trả tiền thì tải lại.',36,'Đồng hồ|Tính thời gian còn lại từ hai mốc server để hạn chế lệch giờ máy khách.'),
    s('ticket-mail','Sau khi phát hành vé',36,'Hàng chờ|Lấy việc gửi thư tiếp theo.',39,'Điều kiện|Chỉ đọc vé nếu đơn còn paid.',41,'Gửi|Phải có vé mới gọi gửi thư.',42,'Theo dõi|Kết quả gửi được lưu riêng với trạng thái đơn.')];
  if(n===4) return [
    s('lookup-view','Nhập cặp thông tin',8,'Mã|Tên trường code khớp dữ liệu POST.',12,'Email|Cần thêm địa chỉ liên hệ của đơn.'),
    route('Tách hai yêu cầu',29,'Tra cứu|GET mở form, POST kiểm tra cặp thông tin.',30,'Mở đơn|Request kế tiếp đi qua owned.'),
    booking('Xác nhận thông tin',181,'Định dạng|Kiểm tra cả UUID và email.',182,'Đối chiếu|Hai giá trị phải khớp cùng một đơn.',183,'Thông báo chung|Tránh tiết lộ riêng mã nào tồn tại.',184,'Cấp quyền|Chỉ cấp cho ID đã khớp.'),
    s('access','Ghi quyền tạm',15,'Hạn dùng|Cộng TTL vào thời gian hiện tại theo giây.',16,'Chữ ký|Gắn chữ ký với ID và thời hạn.',17,'Phạm vi|Cookie chỉ gửi cho đường dẫn của đơn và các đường dẫn con.'),
    booking('Đọc lại khi mở chi tiết',191,'Lịch sử riêng|historyOnly không cho dùng quyền tra cứu của khách.',193,'Thiếu quyền|Dừng nếu không có tài khoản lẫn quyền tạm.',194,'Tra đơn|Nếu chưa xác minh qua tra cứu, truy vấn phải giới hạn theo chủ tài khoản.')];
  if(n===7) return [route('Nhập mã ở bước xem lại',27,'Báo giá|Form gửi tới bước kiểm tra.',28,'Chốt|Xác nhận sau khi khách đã xem giá.'),review,
    model('Kiểm tra ưu đãi',28,'Tìm mã|So khớp slug khách gửi.',29,'Hiệu lực|Dùng thời gian của cơ sở dữ liệu.',30,'Không giới hạn|Nếu không có phạm vi tuyến thì không bắt buộc khớp một tuyến cụ thể.',32,'Có giới hạn|Phải tồn tại cặp đúng ưu đãi và tuyến.'),
    service('Tính giảm giá',47,'Tạm tính|Nhân giá chặng với số ghế bằng BigInt.',50,'Mã sai|Báo lỗi nếu khách nhập mã nhưng không có ưu đãi hợp lệ.',51,'Công thức|Tách tiền cố định và tỷ lệ.',52,'Giới hạn|Không cho giảm nhiều hơn tổng tiền.',53,'Làm tròn|Chặn mã không tạo ra giá trị giảm.'),verify,total];
  return [route('Chọn luồng theo trạng thái',31,'Đang giữ|Đường dẫn huy dành cho pending.',32,'Đã trả|Đường dẫn huy-ve cần xét chính sách hoàn.'),
    ...(n===6?[s('refund-model','Tìm căn cứ hoàn',3,'Chính sách|Dùng phiên bản đã gắn với chuyến.',8,'Trạng thái|Chỉ xét đúng đơn paid.',10,'Thời hạn|So giờ đi với hiện tại để xét quyền hủy.',13,'Soát vé|Một vé đã check-in ảnh hưởng toàn đơn.'),
    s('cancel-service','Tính trước tiền hoàn',9,'Quá hạn|Từ chối khi không đủ thời gian.',10,'Đã soát|Chặn khi vé đã được dùng.',13,'Điểm cơ bản|Ví dụ 20.000 đồng nhân 7.500 chia 10.000 được 15.000 đồng.',14,'Phí|Lấy số đã trả trừ tiền hoàn.')]:[]),
    s('cancel-controller','Xác nhận hủy',36,'Xác nhận|Thiếu confirm thì trả 422.',37,'Gửi lặp|Xem cách xử lý đơn đã hủy hoặc hết hạn.',38,'Xung đột|Trạng thái thực phải khớp loại hủy đã chọn.',42,'Thực thi|Với khách, actorId quản trị để trống.'),
    s('cancel-service','Điều phối',18,'Chọn hàm|'+(n===6?'Chọn cancelPaidBooking cho vé đã thanh toán.':'Chọn cancelPendingBooking cho đơn đang giữ.'),19,'Khách tự hủy|Không có actorId nên gọi trực tiếp action.'),
    n===5?model('Nhả giữ chỗ',89,'Hủy pending|Gọi nghiệp vụ hủy đơn chưa thanh toán bằng ID.',90,'Kết quả|Trả lại trạng thái để controller quyết định phản hồi.'):model('Hủy đơn đã trả',111,'Hủy vé|Gọi nghiệp vụ hủy đặt chỗ đã thanh toán.',112,'Phản hồi|Trạng thái hủy và kết quả chuyển tiền hoàn cần đọc riêng.'),
    ...(n===6?[s('booking-display','Hiển thị hoàn tiền',25,'Phải hoàn|Giá trị thiếu được quy về 0.',27,'Đang chờ|Chỉ còn chờ khi số tiền dương và chưa thành công.',28,'Không có khoản hoàn|Không yêu cầu hoàn nếu số tiền bằng 0.')]:[])];
}

import { step as s } from './guide-steps.mjs';

const admin = (...args) => s('admin-book-http', ...args);
const ticket = (...args) => s('ticket-http', ...args);
const reports = (...args) => s('reports-http', ...args);
const measure = (...args) => s('report-db', ...args);
const staff = (...args) => s('operations-http', ...args);

export function operations(n) {
  const selected = admin('Tìm đặt chỗ',64,'Đọc theo mã|Lấy chi tiết đơn trước khi đi tới màn hình quản trị.',65,'Nếu không có|Dừng khi mã không dẫn tới bản ghi hợp lệ.');
  if (n === 1) return [
    admin('Kiểm tra bộ lọc',26,'Đầu vào sai|Bỏ qua truy vấn nếu bộ lọc không hợp lệ.',28,'Phản hồi|422 phân biệt lỗi nhập với tìm thành công nhưng không có dòng nào.'),
    s('book-model','Gom ghế theo đơn',120,'LATERAL|Chạy phần tổng hợp theo từng đặt chỗ bên ngoài.',121,'Danh sách ghế|Gộp mã ghế theo thứ tự bố trí để một đơn nhiều ghế chỉ cần một dòng.',124,'Chưa phát hành|LEFT JOIN giữ ghế chưa có vé.',127,'Tìm chính xác|Nếu có mã thì chỉ giữ đơn tương ứng.',128,'Liên hệ|Có email thì thêm điều kiện vào cùng truy vấn.')];
  if (n === 2) return [selected,
    s('book-model','Tính hạn thanh toán',70,'Định danh|Lấy bản ghi theo ID đặt chỗ.',71,'Giới hạn theo chủ|Điều kiện này chỉ thêm khi có accountId. Quyền admin đã được kiểm tra ở router.',75,'Hạn cuối|Lấy thời điểm sớm hơn giữa hết giữ chỗ và giờ khởi hành.'),
    admin('Ghép các phần chi tiết',72,'Song song|Các truy vấn con độc lập nên có thể khởi chạy cùng lúc.',74,'Hủy|Chỉ tra hoàn tiền cho đơn đã hủy.',80,'Thanh toán|Ánh xạ mã trạng thái sang nhãn người đọc hiểu được.')];
  if (n === 3) return [
    admin('Chọn chuyến còn bán',54,'Danh sách|Giới hạn ở các chuyến active trong tương lai.',43,'Chọn một chuyến|Khi có ID, kiểm tra lại trạng thái trên truy vấn.',45,'Kiểm tra chuyến|Chỉ chọn trong số chuyến thỏa điều kiện mở bán.',46,'Chặng|Từ các lần dừng, cho phép chọn điểm đón và trả.'),
    s('admin-book-route','Từ chọn ghế đến xác nhận',19,'Sơ đồ|Tải chặng trước khi mở trang ghế.',21,'Thông tin|Chuyển ghế đã chọn sang bước nhập hành khách.',22,'Xem lại|Kiểm tra dữ liệu trước khi ghi.',23,'Giữ chỗ|Áp giới hạn tần suất cho lần xác nhận.'),
    s('book-service','Giữ chỗ hộ',74,'Người thao tác|Kiểm tra lại quyền actorId ngay trong giao dịch.',75,'Chủ đơn|userId là tài khoản gắn với đặt chỗ, có thể khác người thao tác.',77,'Chiều về|Nhánh liên kết khứ hồi chỉ chạy khi không có actorId.',82,'Giá đổi|Ném lỗi để hoàn tác lần giữ chỗ có tổng tiền sai.')];
  if (n === 4 || n === 5) return [selected,
    s('admin-book-route','Đối chiếu giới hạn Q-16',25,'Chỉ đọc|GET mở chi tiết. Router này không khai báo thao tác '+(n===4?'chỉnh sửa trực tiếp đơn.':'xóa bản ghi đặt chỗ.'),26,'Khi đang giữ|Đi theo quy trình hủy pending nếu cần trả ghế.',27,'Khi đã trả tiền|Đi theo quy trình hủy vé để xét chính sách hoàn.'),
    admin('Theo dõi lịch sử được giữ lại',73,'Dấu vết|Thông tin hành khách và giao dịch vẫn được đọc theo ID cũ.',74,'Sau khi hủy|Dùng chính ID đó để tra kết quả hoàn tiền. Học tiếp UC-VH-009 và UC-VH-010.')];
  if (n === 6) return [
    ticket('Mở vé',24,'Hai mã|Dùng mã đặt chỗ cùng mã vé để lấy đúng hành khách.',26,'Trang vé|Sau khi kiểm tra, chuyển kết quả cho trang chi tiết.'),
    s('ticket-db','Kiểm tra quan hệ',3,'Thuộc đơn|Giới hạn các ghế theo booking_id.',6,'Một vé|Khi có ticketId, thêm điều kiện và chỉ trả một hàng.'),
    ticket('Tải ảnh QR riêng',36,'Tra lại|Request ảnh độc lập nên phải kiểm tra vé trong đơn lần nữa.',38,'Tạo ảnh|Mã hóa ID vé rồi gửi dữ liệu PNG.')];
  if (n === 7) return [
    ticket('Đọc danh sách email',46,'Đọc dư|Yêu cầu thêm một hàng để xác định còn trang sau.',47,'Mã phản hồi|Dữ liệu không hợp lệ được phân biệt bằng 422.'),
    s('ticket-db','Phân trang theo mốc',25,'Kết quả gửi|Đọc trạng thái và thời gian xử lý của thư.',26,'Mới nhất|Xếp ID giảm dần.',27,'Trang kế|Dùng nhỏ hơn before để tránh lặp dòng cuối.'),
    ticket('Đi sâu vào một đơn',57,'Đặt chỗ|Tra đơn theo ID.',59,'Đối chiếu|Tải riêng danh sách vé và kết quả gửi thư. Có vé chưa chắc đã gửi được thư.')];
  if (n === 8) return [
    ticket('Nhận yêu cầu gửi lại',70,'Kiểm tra mã|Loại ID không phải UUID.',71,'Ủy quyền|Service nhận kết nối, dịch vụ mail, cấu hình và mã đơn.'),
    s('mail-core','Ngăn gửi lặp',49,'Khóa|Thử lấy khóa theo đơn trong phạm vi giao dịch.',50,'Đang xử lý|Nếu khóa bận thì trả wait.',53,'Thời gian chờ|Chặn thư còn pending hoặc vừa được xử lý.',55,'Trạng thái đơn|Chỉ gửi khi đơn còn paid.'),
    s('mail-core','Gửi lại vé hiện có',56,'Tải vé|Lấy lại vé của đơn, không phát hành thêm.',58,'Gửi|Dựng email từ vé và thông tin đặt chỗ.',59,'Lưu|Cập nhật kết quả vào dòng thư hiện tại.'),
    ticket('Báo kết quả',72,'Phản hồi|sent trả 200, failed trả 502. Theo dõi thông báo tương ứng trên trang chi tiết.')];
  if (n===9 || n===10) return [selected,
    ...(n===10?[s('cancel-service','Đọc báo giá trước khi hủy',9,'Thời hạn|Chặn khi quá hạn hủy.',10,'Đã soát|Vé đã check-in làm đơn không đủ điều kiện.',13,'Tiền hoàn|Nhân số tiền với tỷ lệ theo điểm cơ bản rồi chia 10.000 bằng số nguyên.')]:[]),
    s('cancel-controller','Kiểm tra khi xác nhận',36,'Chủ động|Yêu cầu confirm bằng 1.',38,'Trạng thái|Lệnh này chỉ áp dụng với '+(n===9?'pending.':'paid.'),42,'Tác nhân|Chuyển mã người quản trị vào service.'),
    s('cancel-service','Hủy thay khách',18,'Chọn nghiệp vụ|'+(n===9?'paid bằng false nên gọi cancelPendingBooking để nhả giữ chỗ.':'paid bằng true nên gọi cancelPaidBooking để xử lý đơn có tiền.'),21,'Phân quyền|Kiểm tra lại admin trong giao dịch.',22,'Thực thi|Chạy nhánh đã chọn với cùng kết nối giao dịch.')];
  if(n===11) return [selected,admin('Xác định khi nào có hoàn tiền',74,'Nguồn|Chỉ tải refundDetails khi đơn cancelled.',78,'Thử lại|Khả năng thử lại được tính riêng theo chế độ và bản ghi.'),
    s('refund-model','Lần theo giao dịch',17,'Điểm đầu|Bắt đầu từ sự kiện hủy.',20,'Chính sách|Lấy phiên bản gắn với chuyến.',22,'Khoản hoàn|LEFT JOIN giữ cả sự kiện hủy chưa có dòng hoàn.',24,'Tiền gốc|Đối chiếu đúng giao dịch thanh toán của đơn.')];
  if(n===12) return [
    staff('Tải chuyến theo quyền',44,'Phạm vi|Truyền vai trò và mã chuyến cùng lúc.',53,'Trang|Lấy hành khách cho chuyến vừa chọn.'),
    s('operations-db','Xếp danh sách lên xe',32,'Đón|Ghép lần dừng đón với hành khách.',35,'Trả|Ghép riêng lần dừng trả để phân biệt chặng.',40,'Đúng chuyến|Chỉ chọn khách có trip_id tương ứng.',47,'Thứ tự|Xếp theo vị trí đón rồi đến thông tin ghế.',48,'Trang kế|Đọc dư một người để nhận biết trang tiếp theo.')];
  if(n===13) return [
    staff('Xem trước rồi soát vé',77,'Xem|GET đọc mã vé từ query.',82,'Xác nhận|POST tra lại mã từ body.',86,'Ngăn soát lặp|Kiểm tra thời điểm soát trước khi ghi nhận.',88,'Ghi nhận|Truyền mã chuyến, vé và người soát.',90,'Đọc lại|Lấy trạng thái mới để hiển thị.'),
    s('operations-db','Ràng buộc vé với chuyến',52,'Tìm vé|Lọc mã vé trong phạm vi hành khách chuyến đã chọn.',56,'Gọi cơ sở dữ liệu|Ba tham số truyền riêng theo kiểu bigint, UUID và bigint để ghi nhận soát vé.')];
  if(n===14) return [
    reports('Chọn kỳ thống kê',57,'Bộ lọc|Đọc khoảng thời gian từ form chung.',59,'Sai kỳ|Trả 422 trước khi chạy báo cáo.',60,'Tổng hợp|Dùng một range cho các phần.'),
    s('report-core','Đọc cùng một ảnh chụp dữ liệu',5,'Doanh thu|Dùng báo cáo doanh thu không phân trang.',6,'Vé|Đếm vé cùng kỳ.',7,'Chỗ|Lấy số ghế bán và sức chứa.',8,'Nhất quán|repeatable read giữ ba phép đọc cùng một thời điểm logic dù có đơn mới.')];
  return [reports('Chuẩn bị báo cáo chi tiết',41,'Tham số|Lấy khoảng và bảng tra tuyến.',43,'Lỗi|Dừng trước khi truy vấn nếu bộ lọc sai.',44,'Phân trang|Khóa báo cáo quyết định phép tính, size và page quyết định phần hiển thị.'),
    [measure('Phân biệt thu và hoàn',5,'Mốc|Tính theo lúc phát sinh dòng tiền.',7,'Thu|Chỉ cộng payment.',8,'Hoàn|Đổi dấu tổng refund để biểu diễn số đã trả lại.'),
    measure('Đếm theo vé',12,'Mốc|Gom theo thời gian phát hành.',14,'Đã phát hành|Một đơn ba vé đóng góp ba dòng.',15,'Còn hiệu lực|Chỉ tính dòng valid vào chỉ số này.'),
    measure('Tính theo chặng',19,'Mốc|Dùng giờ khởi hành của chuyến.',21,'Tử số|Cộng số ghế đã bán qua các chặng.',22,'Mẫu số|Cộng sức chứa trước khi chia. Trung bình các tỷ lệ riêng sẽ sai khi sức chứa khác nhau.')][n-15],
    measure('Từ dữ liệu gốc đến từng ngày',31,'Nửa mở|Lấy đầu kỳ, loại cuối kỳ để hai kỳ liền nhau không đếm trùng.',32,'Tuyến|Chỉ lọc route_id khi người dùng chọn tuyến.',37,'Ngày|Đổi múi giờ trước khi rút ngày.',39,'Nhóm|Mỗi nhóm là một tuyến trong một ngày.',41,'Tổng|Tính trên toàn bộ nhóm thay vì cộng riêng trang đang xem.')];
}

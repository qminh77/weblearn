import { step as s } from './guide-steps.mjs';

const service = (...p) => s('account-core', ...p);
const http = (...p) => s('account-http', ...p);
const admin = (...p) => s('user-http', ...p);
const users = (...p) => s('user-db', ...p);
const save = users('Ghi đúng hai trường',25,'Giới hạn dữ liệu|Hàm chỉ nhận fullName và phone. Gửi thêm role trong form không làm thay đổi quyền.',27,'Chuyển tên trường|fullName đi vào full_name. Điện thoại rỗng được lưu thành null.');
const consume = s('otp-db','Một mã chỉ dùng một lần',34,'Khớp cả ba khóa|Phải trùng người, loại mã và giá trị băm. Mã dùng để xác thực không dùng để đổi mật khẩu.',35,'Còn hiệu lực|Lọc mã chưa dùng và chưa hết hạn ngay trong lệnh cập nhật.',37,'Kiểm tra số hàng|Đúng một hàng đã đổi mới là thành công. Hai yêu cầu cùng mã không thể cùng tiêu thụ.');
const issue = service('Phát hành OTP',25,'Sinh mã|Mỗi lần thử tạo một mã mới.',26,'Gắn mục đích|Giá trị băm phụ thuộc email, loại thao tác và OTP.',27,'Tách dữ liệu gửi và lưu|Chỉ chuyển mã gốc sang bước gửi sau khi lưu được bản băm kèm thời hạn.');
const store = s('otp-db','Tuổi thọ mã',15,'Bản băm|Bảng token lưu digest để so khớp khi xác minh.',17,'Hết hạn|Cộng thời hạn cấu hình vào thời gian máy chủ dữ liệu.',20,'Thay thế mã cũ|Vô hiệu hóa mã trước của cùng người và cùng mục đích khi phát hành mã mới.');
const guard = s('account-guard','Kiểm tra phiên và vai trò',22,'Đọc phiên|Băm token cookie trước khi tra người dùng. Thông tin vai trò được tải từ phía server.',96,'Chưa đăng nhập|Với trang HTML được bảo vệ, trình duyệt được chuyển đến trang đăng nhập.',98,'Kiểm tra vai trò|So vai trò trong phiên với danh sách được phép truy cập.',99,'Sai vai trò|Có phiên nhưng thiếu quyền thì nhận 403. Kiểm tra này vẫn chạy khi mở thẳng URL.');
const scope = admin('Tìm tài khoản đích',36,'Kiểm tra URL|ID không hợp lệ dừng ngay với 404.',37,'Tra tài khoản|Dùng userId từ URL để tìm người được quản lý.',39,'Hai danh tính|selectedUser là đối tượng đích. req.account là admin đang thực hiện.');
const lock = s('user-core','Xác nhận quyền tại lúc ghi',15,'Tuần tự hóa|Các thao tác quản trị cùng dùng khóa để tránh hai yêu cầu đồng thời cùng bỏ admin cuối.',16,'Kiểm tra người thực hiện|Quyền admin có thể đã thay đổi từ khi mở form.',17,'Khóa người đích|Đọc lại targetId trong transaction trước khi chọn nhánh cập nhật.');
const eligibility = service('Có được cấp mã mới?',79,'Khóa theo email|Đọc lại tài khoản trong giao dịch để hai lượt gửi gần nhau không cùng vượt kiểm tra.',82,'Chọn đối tượng|Xác thực dành cho tài khoản chưa xác thực. Khôi phục đòi tài khoản đã xác thực có thông tin đăng nhập.',84,'Thời gian chờ|Dừng khi đã cấp mã cùng loại quá gần thời điểm hiện tại.',85,'Cấp mã|Chỉ tới đây khi đủ điều kiện và qua thời gian chờ.');
const history = users('Kiểm tra dữ liệu liên quan',67,'Khách đặt vé|EXISTS chỉ cần biết đã có đơn gắn với tài khoản hay chưa.',68,'Người vận hành|Kiểm tra sự kiện chuyến do tài khoản thực hiện.',69,'Người soát vé|Kiểm tra lịch sử check-in riêng để không bỏ sót nhân viên không có đơn cá nhân.');
export function accounts(n) {
  switch(n) {
    case 1: return [
      http('Nhận yêu cầu đăng ký',41,'Phiên đã tồn tại|Chuyển người đang đăng nhập về trang theo vai trò thay vì tạo thêm tài khoản.',42,'Tách dữ liệu|Validator trả hồ sơ, mật khẩu và lỗi riêng.',45,'Gọi addAccount|Không truyền actorId hay bootstrap nên đây là luồng khách tự tạo.'),
      s('account-input','Chặn dữ liệu sai',63,'Hồ sơ|Kiểm tra tên, số điện thoại và email trước.',64,'Giới hạn quyền|Cờ admin mặc định tắt nên không nhận vai trò tự gửi từ trình duyệt.',68,'Mật khẩu|Kiểm tra độ dài và xác nhận trước khi băm.'),
      service('Tạo khách chưa xác thực',50,'Băm mật khẩu|Thực hiện trước transaction để rút ngắn thời gian khóa.',59,'Chọn vai trò|Khi thiếu cả hai cờ đặc quyền, server gán customer.',62,'Lưu thông tin đăng nhập|Dùng ID vừa tạo để gắn bản băm.',68,'Chuẩn bị email|Nhánh khách tự tạo cần mã xác thực.'),issue,store,
      http('Sau khi gửi',46,'Gửi thành công|Chuyển sang trang nhập OTP.',49,'Gửi thất bại|Tài khoản vẫn chờ xác thực. Dùng gửi lại mã thay vì đăng ký trùng.')];
    case 2: return [
      http('Gửi mã xác thực',92,'Lỗi đầu vào|Dựng lại form 422 nếu dữ liệu không hợp lệ.',95,'Xác minh|Gửi email, mã và mật khẩu nếu có tới service.',96,'Cần mật khẩu|Hồ sơ chưa có thông tin đăng nhập được yêu cầu đặt mật khẩu trước.'),
      service('Tìm đúng mã xác thực',97,'Tạo digest|verifyKind phân biệt OTP đăng ký và OTP khôi phục.',101,'Đã xác thực|Mã đã dùng cho chính tài khoản này có thể trả already_verified.',104,'Chặn mã sai|Tìm mã còn hiệu lực trước khi vào transaction.'),
      service('Kiểm tra lần cuối',111,'Khóa tài khoản|Đọc lại vì trạng thái có thể thay đổi giữa hai request.',118,'Chưa có mật khẩu|Trả need_password trước khi dùng OTP.',119,'Tiêu thụ mã|Không dùng được mã thì dừng giao dịch.'),consume,
      service('Hoàn tất kích hoạt',120,'Lưu khi còn thiếu|Giữ nguyên mật khẩu của khách đã tự đăng ký.',121,'Xác thực|Chỉ cập nhật sau khi tiêu thụ thành công OTP.')];
    case 3: return [
      http('Gửi lại mã xác thực',109,'Kiểm tra email|Địa chỉ sai hình thức trả lỗi ngay tại form.',118,'Tách khỏi quên mật khẩu|Trang gửi lại gọi resend, ứng với verifyKind.',120,'Thư lỗi|Nếu dịch vụ gửi lỗi, trả trạng thái lỗi thay vì báo đã gửi.'),
      eligibility,issue,store,service('Trả trạng thái gửi',89,'Yêu cầu quá sớm|Không cấp thêm mã trong khoảng chờ.',90,'Trang đích|Chọn đường dẫn xác thực theo loại OTP.',93,'Kết quả|Phân biệt gửi được và gửi thất bại để controller chọn thông báo.')];
    case 4: return [
      http('Đọc form đăng nhập',64,'Dừng tại form|Thiếu email hoặc mật khẩu hợp lệ thì chưa tạo phiên.',67,'Phiên trước|Chuyển cả token hiện tại cho service để thay thế nếu đăng nhập thành công.'),
      users('Tìm dữ liệu đăng nhập',14,'Nối credential|LEFT JOIN vẫn tìm được hồ sơ chưa có mật khẩu.',15,'Giới hạn email|Tìm đúng tài khoản được yêu cầu.',16,'Dữ liệu nội bộ|Đọc bản băm để so sánh trong service.'),
      service('Kiểm tra rồi cấp phiên',128,'Kiểm mật khẩu|Dùng verifyPassword thay vì so trực tiếp với bản băm.',129,'Xác thực email|Đúng mật khẩu nhưng chưa xác thực vẫn bị chặn.',135,'Chống trạng thái cũ|Kiểm tra lại sau khi khóa vì mật khẩu có thể vừa đổi.',139,'Lưu phiên|Lưu hash của token mới sau khi dọn phiên cũ.'),
      s('session-db','Thời hạn phiên',14,'Chỉ lưu digest|Token gốc dùng cho cookie của trình duyệt.',16,'Đặt hạn|Tính mốc hết hạn theo TTL.',7,'Lượt tiếp theo|Tìm lại bằng digest và loại phiên hết hạn.'),
      http('Đưa người dùng về đúng trang',68,'Đặt cookie|Gửi token vừa tạo cho trình duyệt.',69,'Chuyển hướng|landingFor chọn trang theo vai trò vừa xác minh.')];
    case 5: return [
      http('Gửi yêu cầu đăng xuất',81,'Token hiện tại|Lấy từ phiên đang sử dụng để đăng xuất đúng thiết bị.',82,'Xóa cookie|Chỉ chạy sau khi xử lý xong phiên ở máy chủ.'),
      service('Chọn phiên cần xóa',179,'Có token mới xóa|Toán tử && bỏ qua thao tác khi không có token. tokenHash tạo khóa tra cứu.'),
      s('session-db','Phạm vi đăng xuất',21,'Theo token|Chỉ xóa phiên có digest trùng.',25,'So sánh phạm vi|Hàm khác này xóa mọi phiên theo userId khi đổi mật khẩu. Đăng xuất thông thường không gọi nó.'),
      s('account-guard','Dọn trình duyệt',65,'Hủy cookie|Dùng cùng cấu hình với lúc đặt để xóa đúng cookie.',66,'Bỏ người xem|Không còn thông tin tài khoản cho view.',67,'Đổi CSRF|Làm mới ngữ cảnh chống gửi giả sau khi đăng xuất.')];
    case 6: return [
      http('Nhận email khôi phục',112,'Cùng controller|page quyết định đây là yêu cầu quên mật khẩu.',113,'Khởi chạy công việc|Không đợi thời gian gửi thư trong phản hồi HTTP.',115,'Thông báo chung|Người gửi không biết email nào tồn tại từ câu trả lời này.'),
      service('Giữ tác vụ sau phản hồi',165,'Đúng loại mã|requestOtp nhận resetKind để không dùng nhầm mã xác thực.',166,'Vercel|waitUntil giữ công việc gửi thư tiếp tục chạy sau phản hồi nếu môi trường hỗ trợ.',168,'Dọn công việc|Gỡ Promise hoàn tất khỏi tập đang chờ.'),eligibility,issue,store];
    case 7: return [
      http('Đọc mật khẩu mới',130,'Định danh|Tách email và OTP khỏi request.',131,'Mật khẩu mới|Kiểm tra độ dài và xác nhận riêng.',136,'Gọi resetPassword|Chỉ gọi khi cả hai nhóm dữ liệu hợp lệ.'),
      service('Đổi trong giao dịch',147,'Phân biệt mục đích|Băm OTP với resetKind.',151,'Chuẩn bị|Băm mật khẩu mới sau bước kiểm tra mã.',155,'Kiểm tra lại|Kiểm tra trạng thái và sử dụng OTP ngay trong giao dịch.'),consume,
      service('Vô hiệu phiên cũ',158,'Cập nhật|Thay bản băm gắn với đúng user.id.',159,'Đăng xuất mọi nơi|Thu hồi các phiên trước khi giao dịch kết thúc.'),
      http('Yêu cầu đăng nhập lại',137,'Dọn cookie|Xóa phiên tại trình duyệt nếu đang đăng nhập bằng email vừa đổi.',140,'Thông báo|Phải đăng nhập lại để có phiên hợp lệ.')];
    case 8: return [guard,http('Chọn chính chủ',152,'Không lấy ID từ form|Dùng req.account.id của phiên đăng nhập.',153,'Kiểm tra lại|Nếu hồ sơ mất hoặc vai trò thay đổi thì dừng hiển thị.'),
      users('Đọc hồ sơ',8,'Giới hạn cột|Chỉ lấy profileColumns của hàng khớp.',9,'Không khóa khi đọc|Khi lock bằng false thì không dùng FOR UPDATE.'),
      http('Nạp biểu mẫu',156,'Email|Lấy địa chỉ đã lưu của tài khoản.',157,'Ánh xạ tên|full_name đổi sang fullName cho form.',158,'Thông báo|Cờ da-luu chỉ điều khiển thông báo, không thực hiện cập nhật.')];
    case 9: return [guard,http('Chỉ sửa hồ sơ',163,'Tách trường|profileInput chỉ đọc tên và điện thoại.',165,'Lỗi 422|Giữ giá trị vừa nhập để người dùng sửa.',169,'Đúng chủ|ID lấy từ phiên kể cả khi người dùng gửi ID khác.'),
      s('user-core','Khóa hồ sơ',7,'Đọc lại|Khóa người dùng trong giao dịch.',8,'Chặn sai quyền|Tài khoản phải còn là khách hàng đã xác thực.',9,'Chuyển tới model|Dùng cùng trx để cập nhật.'),save];
    case 10: return [guard,s('booking','Lấy lịch sử',223,'Số trang|Kiểm tra query page trước khi tính vị trí đọc.',224,'Kích thước|Giới hạn 20 đơn mỗi trang.',225,'Quyền|userId do phiên cung cấp.'),
      s('book-model','Giới hạn dữ liệu',100,'Số tiền|Ghép tổng tiền theo đơn.',103,'Điểm đón|Phải khớp chuyến và vị trí trên chuyến.',105,'Chính chủ|Lọc booking.user_id ngay trong truy vấn.',106,'Thêm một kết quả|Dùng hàng thứ 21 để biết có trang tiếp hay không.'),
      s('booking','Trả danh sách',228,'Cắt trang|Chỉ định dạng 20 đơn cần hiện.',230,'Trang kế|Hàng dư quyết định liên kết đi tiếp.')];
    case 11: return [guard,s('routes','Phạm vi lịch sử',16,'Đánh dấu|historyOnly báo cho middleware chỉ chấp nhận tài khoản chính chủ.',40,'Thứ tự|Kiểm tra khách hàng trước khi đọc chi tiết.'),
      s('booking','Kiểm tra quyền',190,'Mã đơn|Mã sai dạng UUID trả 404.',191,'Loại quyền tra cứu tạm|historyOnly làm biểu thức bên phải không chạy.',194,'Gắn chủ|Truyền accountId để model kiểm tra đơn trong lịch sử cá nhân.'),
      s('book-model','Khớp hai khóa',70,'Mã đặt chỗ|Chọn đúng booking trên URL.',71,'Người sở hữu|Kèm điều kiện user_id. ID đúng của khách khác vẫn trả rỗng.'),
      s('booking','Bàn giao chi tiết',195,'Không tìm thấy|Cùng trả 404 khi sai mã hoặc không thuộc tài khoản.',196,'Dữ liệu cho view|Chuyển bản ghi hợp lệ sang bookingView trước khi đi tiếp.')];
    case 12: return [guard,admin('Đọc bộ lọc',44,'Làm sạch|Lấy q và loại ký tự điều khiển.',45,'Vai trò|Chỉ dùng role hợp lệ.',48,'Gọi truy vấn|Gộp từ khóa, vai trò và trang cho listUsers.'),
      users('Lọc trước phân trang',55,'Hàng dư|Lấy thêm một người để phát hiện trang tiếp theo.',56,'Vai trò|Nếu có role thì mọi kết quả phải thuộc vai trò đó.',59,'Từ khóa|Nhóm các điều kiện tìm kiếm để giữ ràng buộc role.'),
      admin('Giữ bộ lọc',49,'Tạo link|URLSearchParams mã hóa các tham số khi chuyển trang.',51,'Cắt hàng dư|Chỉ hiện tối đa pageSize hồ sơ.',54,'Trang tiếp|Cần có hàng dư và chưa tới giới hạn trang.')];
    case 13: return [guard,scope,admin('Gom chi tiết',61,'Chọn đích|Dùng ID đã qua selected, không dùng ID admin.',62,'Đọc song song|Lấy đặt chỗ gần đây cùng các cờ lịch sử hoạt động.',65,'Định dạng|Đổi trạng thái đơn sang nhãn hiển thị.'),
      users('Đơn gần đây',95,'Giới hạn chủ|Loại đơn của tài khoản khác.',96,'Ổn định thứ tự|Nếu trùng thời gian thì dùng ID để phân định.',97,'Giới hạn số đơn|Chỉ đọc nhóm gần nhất cho trang chi tiết.'),history];
    case 15: return [scope,admin('Sửa thông tin đích',96,'Chỉ hồ sơ|Tách các trường hợp lệ. Đổi quyền có action riêng.',97,'Chặn dữ liệu sai|Lỗi trả lại biểu mẫu.',98,'Hai ID|Truyền ID admin trước, ID người cần sửa sau.'),lock,
      s('user-core','Chọn hành động',19,'Dừng tại profile|Trả kết quả updateProfile ngay nên không đi tới nhánh đổi quyền hay xóa.'),save];
    case 16: return [scope,admin('Xác nhận xóa',135,'Bắt buộc xác nhận|Gửi trực tiếp thiếu confirm không đủ để xóa.',137,'Gửi hành động|Truyền delete và ID đã chọn.'),lock,history,
      s('user-core','Bảo vệ dữ liệu',21,'Admin cuối|Không để hệ thống mất tài khoản quản trị sử dụng được.',30,'Còn lịch sử|Chỉ một cờ lịch sử đúng cũng đủ chặn xóa.',33,'Xóa theo khóa|Chỉ tới đây khi mọi kiểm tra đã đạt.',35,'Tham chiếu mới|Ràng buộc khóa ngoại vẫn bảo vệ dữ liệu nếu có liên kết phát sinh sau kiểm tra.')];
    case 17: return [scope,admin('Nhận vai trò mới',110,'Đọc role|Mục tiêu đổi quyền đến từ biểu mẫu.',111,'Danh sách hợp lệ|Chặn giá trị ngoài các vai trò ứng dụng hỗ trợ.',113,'Chuyển hành động|Gọi manageUser với action role.'),lock,
      s('user-core','Thay quyền',20,'Không thay đổi|Vai trò mới giống cũ thì trả sớm, giữ phiên.',21,'Admin cuối|Không cho hạ quyền admin khả dụng cuối cùng.',23,'Cập nhật|Ghi quyền mới cho đúng targetId.',24,'Thu hồi|Buộc các thiết bị đăng nhập lại để áp dụng vai trò mới.'),
      admin('Tự đổi quyền',118,'Đúng người|So ID người đang thao tác với người đích và so vai trò cũ mới.',119,'Dọn cookie|Khi tự đổi quyền, trình duyệt hiện tại cũng phải bỏ phiên cũ.')];
  }
}

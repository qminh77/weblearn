// Each question is phrased in the same direction as the source condition.
// The two explanations describe what happens next, including early exits.
const decisions = {};
function at(file, line, question, yes, no) {
  const key = file + ':' + line;
  if (decisions[key]) throw Error(key);
  decisions[key] = {question, yes, no};
}

at('trip-view',52,'Controller có gửi đường dẫn seatHref xuống trang không?',
  'Có đường dẫn nên trang hiện nút Chọn ghế. Bấm vào đó, trình duyệt gửi cả vị trí đón và trả.',
  'Trang bỏ qua cả thẻ liên kết. Muốn tìm nguyên nhân, xem cách controller tạo seatHref ở dòng 151.');
at('trip-entry',151,'Chặng còn ghế và người xem là khách vãng lai hoặc khách hàng?',
  'Ví dụ còn 2 ghế, bạn chưa đăng nhập. Dòng 152 tạo đường dẫn cho đúng chặng.',
  'Chỉ cần hết ghế hoặc sai vai trò thì không có đường dẫn. Vì vậy nút Chọn ghế biến mất.');
at('validate',12,'Có ít nhất một lỗi trong mã chuyến hoặc thứ tự đón trả?',
  'Đón ở 3, trả ở 1 thì 3 ≥ 1. Hàm trả null ngay. Controller nhận null và báo 400, chưa hỏi dữ liệu ghế.',
  'Với chuyến 42, đón ở 1 và trả ở 3, không có điều kiện lỗi nào đúng. Dòng 13 trả bộ ba để tìm ghế.');
at('booking',55,'Sau khi đọc URL, segment có bị thiếu không?',
  'Dấu ! biến giá trị null thành true. next nhận lỗi 400 nên Express bỏ qua hàm dựng sơ đồ.',
  'Đã có chặng hợp lệ. next() ở dòng 56 cho phép chạy hàm tiếp theo trong route.');
at('booking',79,'Lần cập nhật này có bị mất chuyến phù hợp không?',
  'Trả ngay bookable bằng false và mảng ghế rỗng. Không truy vấn ghế của chuyến đã đóng.',
  'Dòng 80 lấy lại ghế trên đúng chặng. Kết quả có thể khác lần trước dù bạn chưa tải lại trang.');
at('seat-js',27,'Tab đang bị ẩn?',
  'Bạn vừa chuyển tab. return kết thúc lượt cập nhật này, tránh gọi máy chủ khi không xem sơ đồ.',
  'Tab vẫn hiện. Hàm đi tiếp để lấy trạng thái ghế mới.');
at('seat-js',49,'Máy chủ còn báo ghế A1 là available trên chặng bạn chọn?',
  'open bằng true. Nếu bạn đã tích A1, ô vẫn giữ dấu chọn. Nếu chưa tích, chương trình cũng không tự chọn hộ.',
  'open bằng false. Dòng 52 bỏ dấu chọn, dòng 53 khóa ô. Chọn trên giao diện chưa giữ ghế cho bạn.');
at('seat-js',52,'Điều kiện !open có đúng không?',
  'A1 vừa được người khác giữ trên chặng trùng nhau. open là false nên !open là true. Gán checked bằng false để bỏ chọn.',
  'A1 vẫn trống trên chặng này. Bỏ qua phép gán, giữ nguyên lựa chọn của bạn. Dòng 53 vẫn chạy ở cả hai trường hợp.');
at('booking',155,'Chữ ký báo giá không còn khớp, hoặc một kiểm tra trước đó đã thất bại?',
  'Ví dụ người dùng sửa tổng tiền trong form. Trả 422 và dừng trước confirmBooking, chưa giữ thêm ghế.',
  'Thông tin khớp. Dòng 160 mới gọi service giữ ghế. Giá vẫn được đối chiếu thêm trong giao dịch.');
at('booking',162,'Người đặt chưa đăng nhập?',
  'Cấp cookie để trình duyệt này xem được đơn vừa tạo. Đây là quyền cho một mã đơn cụ thể.',
  'Đơn gắn với tài khoản. Bỏ qua bước cấp quyền tạm và tiếp tục chuyển trang.');
at('book-service',80,'Có khoản tiền nào sau khi giữ khác với báo giá đã xác nhận?',
  'Ví dụ lúc xem là 180.000 đồng nhưng sau khi giữ thành 200.000 đồng. Dòng 82 ném lỗi, giao dịch hoàn tác cả phần giữ ghế.',
  'Giá gốc, mức giảm và tổng đều khớp. Hàm có thể trả mã đơn để chuyển sang trang chi tiết.');
at('book-service',50,'Khách nhập mã nhưng truy vấn không tìm thấy ưu đãi hợp lệ?',
  'Mã có thể hết hạn hoặc không áp dụng cho tuyến này. Ném lỗi để khách sửa mã trước khi xác nhận.',
  'Không nhập mã thì giảm 0 đồng. Có ưu đãi hợp lệ thì dòng 51 tính theo loại giảm.');
at('book-service',52,'Mức giảm lớn hơn tiền vé?',
  'Vé 80.000 đồng, mã giảm 100.000 đồng. Chỉ áp dụng 80.000 đồng nên số phải trả là 0.',
  'Vé 80.000 đồng, giảm 20.000 đồng. Giữ nguyên mức giảm, khách cần trả 60.000 đồng.');
at('booking',181,'Mã đơn sai dạng UUID hoặc email sai định dạng?',
  'Chỉ một trường sai cũng đủ để trả lại form ngay. Hệ thống chưa cần tra đơn.',
  'Định dạng đúng mới cho phép tìm. Dòng 182 yêu cầu cả mã và email cùng khớp một đơn.');
at('booking',183,'Truy vấn không tìm thấy cặp mã đơn và email?',
  'Kể cả mã có thật, nhập sai email vẫn nhận 404. Không cấp quyền xem đơn.',
  'Dòng 184 cấp quyền tạm rồi chuyển sang trang chi tiết. Trang đó kiểm tra quyền lần nữa.');
at('booking',195,'Sau khi giới hạn quyền xem, còn thiếu đơn không?',
  'Nếu đơn thuộc tài khoản khác, truy vấn có thể trả rỗng. Trả 404 để không tiết lộ thông tin.',
  'Dòng 196 chuyển đơn sang dữ liệu dùng cho giao diện.');
at('pay-controller',30,'Đơn đã ở trạng thái paid?',
  'Chuyển tới trang kết quả ngay. Việc bấm lại không khởi tạo lần thanh toán mới.',
  'Cần kiểm tra cấu hình SePay và hạn giữ ghế trước khi tạo thanh toán.');
at('pay-controller',32,'Đơn không còn được phép thanh toán?',
  'Ví dụ đã hết hạn giữ. Máy chủ trả thông báo và không gọi startSepay.',
  'Qua được bước kiểm tra này thì dòng 34 gọi startSepay với ID đơn.');
at('pay-service',44,'Sai tài khoản nhận hoặc sai ngân hàng?',
  'Chỉ cần một trong hai khác cấu hình thì dừng đối soát. Khoản tiền này chưa được gắn vào đơn.',
  'Dòng 45 giải mã nội dung chuyển khoản để tìm lần thanh toán cần kiểm tra.');
at('pay-service',54,'Tiền nhận khác số tiền đã lưu?',
  'Đơn 20.000 đồng, nhận 19.000 đồng. Trả kết quả lệch tiền, không phát hành vé dù webhook có thể nhận HTTP 200.',
  'Nhận đủ 20.000 đồng vẫn chưa đủ để kết luận. Dòng 55 kiểm tra xem lần thanh toán này đã thành công trước đó chưa.');
at('pay-service',55,'Lần thanh toán đã thành công trước đó?',
  'Dừng ở đây để không chốt cùng lần thanh toán lần nữa.',
  'Đọc giờ giao dịch, giờ giữ chỗ và thời điểm tạo thanh toán để xét tiếp.');
at('pay-service',62,'Trạng thái hoặc thời gian có vi phạm một trong các điều kiện ở dòng 62–63?',
  'Ví dụ giữ lúc 09:10 nhưng giao dịch lúc 09:09. Trả outside_window. HTTP 200 chỉ cho biết webhook được tiếp nhận.',
  'Gọi finishPayment ở dòng 66 rồi đọc trạng thái trả về để biết giao dịch có thực sự được chấp nhận.');
at('pay-js',32,'Đơn đã hết chờ hoặc không còn được thanh toán?',
  'Tải lại trang để máy chủ hiển thị kết quả mới. Hết hạn cũng đi vào nhánh này nên tải lại chưa chắc là đã trả tiền.',
  'Đơn vẫn pending và còn hạn. Dòng 36 đồng bộ lại số giây còn lại, giữ nguyên trang chờ.');
at('cancel-controller',36,'Giá trị confirm khác chuỗi 1?',
  'Thiếu xác nhận cũng rơi vào đây. Trả 422, đơn chưa bị hủy.',
  'Đã xác nhận. Kiểm tra trạng thái hiện tại vì người khác có thể vừa thanh toán hoặc hủy đơn.');
at('cancel-controller',38,'Trạng thái thực tế khác trạng thái loại hủy này yêu cầu?',
  'Ví dụ mở form lúc pending nhưng khách vừa trả tiền. Trả 409 để tránh hủy nhầm theo luồng chưa thanh toán.',
  'Dòng 42 gọi cancelBooking với loại hủy và danh tính người thực hiện.');
at('cancel-service',18,'Đang hủy một đơn đã thanh toán?',
  'Chọn cancelPaidBooking để xử lý vé và chính sách hoàn. Chọn hàm ở đây chưa phải là đã hoàn tiền.',
  'Chọn cancelPendingBooking để nhả giữ chỗ. Đơn chưa thu tiền nên không cần hoàn.');
at('cancel-service',9,'Đơn không đạt điều kiện thời gian hủy?',
  'Ví dụ chỉ còn 23 giờ. Dừng trước khi tính tiền hoàn.',
  'Còn đúng 24 giờ và chuyến đang mở bán thì qua bước này. Dòng 10 còn kiểm tra vé đã soát chưa.');
at('cancel-service',10,'Có vé nào trong đơn đã được soát?',
  'Một vé đã dùng cũng đủ để chặn hủy cả đơn.',
  'Tiếp tục tìm tỷ lệ hoàn. Có tỷ lệ mới nhân số đã trả với tỷ lệ rồi chia 10.000.');

at('account-http',46,'Dịch vụ báo đã gửi mã xác thực?',
  'Chuyển sang trang nhập mã. Gửi được thư chưa có nghĩa là đã xác thực tài khoản.',
  'Vẫn hiện form xác thực kèm thông báo để người dùng biết cần yêu cầu gửi lại.');
at('account-core',118,'Tài khoản chưa có mật khẩu và yêu cầu cũng chưa gửi mật khẩu mới?',
  'Trả need_password để mở bước đặt mật khẩu. OTP chưa bị tiêu thụ ở dòng này.',
  'Tiếp tục kiểm tra và sử dụng OTP ở dòng 119. Có mật khẩu chưa đủ để xác thực email.');
at('account-core',119,'Lệnh dùng OTP xác thực thất bại?',
  'Mã hết hạn hoặc đã dùng đều có thể khiến lệnh không cập nhật được hàng nào. Dừng giao dịch, chưa đánh dấu email.',
  'Đã dùng mã được một lần. Nếu cần thì lưu mật khẩu, sau đó đánh dấu email đã xác minh.');
at('account-core',84,'Tài khoản vừa được cấp mã cùng mục đích?',
  'Trả kết quả throttled. Bấm liên tiếp sẽ không tạo thêm một mã ở dòng 85.',
  'Qua thời gian chờ thì tạo mã mới cho đúng tài khoản và đúng mục đích.');
at('account-core',128,'Mật khẩu nhập vào không khớp bản băm đã lưu?',
  'Dấu ! đảo kết quả kiểm tra thành true. Hàm báo lỗi đăng nhập trước khi tạo phiên.',
  'Đúng mật khẩu mới qua cửa đầu tiên. Dòng 129 còn kiểm tra email.');
at('account-core',129,'Email vẫn chưa được xác minh?',
  'Trả lỗi unverified. Đây là lý do nhập đúng mật khẩu mà vẫn chưa đăng nhập được.',
  'Tạo token rồi đọc lại tài khoản trong giao dịch để chắc rằng thông tin chưa đổi.');
at('account-core',179,'Trình duyệt có gửi token phiên cần đăng xuất?',
  'Vế phải của && chạy. Băm token, tìm đúng phiên rồi xóa. Phiên trên thiết bị khác vẫn còn.',
  'Bỏ qua truy vấn xóa. Controller vẫn xóa cookie phía trình duyệt.');
at('account-http',112,'Đây là yêu cầu quên mật khẩu?',
  'Gọi forgot rồi trả thông báo chung. Dù email có tồn tại hay không, người gửi vẫn thấy cùng lời nhắn.',
  'Đây là luồng gửi lại mã xác thực. Dòng 118 chờ kết quả resend để báo tình trạng gửi.');
at('account-core',155,'Email chưa được xác thực hoặc không dùng được OTP khôi phục?',
  'Một trong hai vế đúng là đủ để báo invalid_otp. Mật khẩu cũ chưa bị thay.',
  'Dòng 158 lưu bản băm của mật khẩu mới. Mã vừa dùng không thể đặt lại lần thứ hai.');
at('account-http',153,'Thiếu người dùng hoặc vai trò khác customer?',
  'Chuyển về đăng nhập trước khi dựng hồ sơ cá nhân.',
  'Dùng email, họ tên và số điện thoại vừa đọc để điền trang hồ sơ.');
at('user-core',8,'Người sửa hồ sơ không còn là khách hàng hoặc chưa xác minh email?',
  'Dừng trong giao dịch. Có thể quyền đã đổi sau khi người dùng mở form.',
  'Gọi updateProfile với ID từ phiên đăng nhập, chỉ cập nhật tên và điện thoại.');
at('booking',223,'Tham số page là chuỗi gồm 1 đến 4 chữ số?',
  'Ví dụ page=2 thì lấy trang 2. page=0 vẫn thành 1 do Math.max. Mỗi trang lấy 20 đơn của người đăng nhập.',
  'Thiếu page hoặc nhập abc thì dùng trang 1. Không đưa chuỗi đó vào phép tính vị trí bắt đầu.');
at('book-model',71,'Hàm được truyền accountId?',
  'Thêm điều kiện chủ đơn. Tài khoản A mở mã đơn của B thì không có hàng nào thỏa cả hai điều kiện.',
  'Hàm chỉ lọc theo mã đơn. Quyền quản trị hoặc quyền tra cứu tạm phải được kiểm tra ở lớp gọi trước đó.');
at('user-db',56,'Có bộ lọc vai trò hợp lệ?',
  'Ví dụ role=staff thì truy vấn chỉ giữ nhân viên thỏa những bộ lọc còn lại.',
  'Không thêm điều kiện role. Các vai trò khác cũng có thể xuất hiện trong kết quả.');
at('user-http',36,'Mã tài khoản trên URL sai định dạng?',
  'Trả 404 ngay. Ví dụ nhập chữ thay cho ID thì không truy vấn tài khoản.',
  'Tìm theo ID ở dòng 37. ID đúng dạng vẫn có thể không tồn tại.');
for(const [line,form,action] of [[78,'tạo','tạo tài khoản'],[97,'sửa','cập nhật hồ sơ']])
  at('user-http',line,'Sau khi kiểm tra, errors có ít nhất một trường lỗi?',
    'Trả lại form '+form+' với các giá trị vừa nhập. Dù chỉ sai một trường cũng chưa ghi dữ liệu.',
    'Không có lỗi đầu vào. Tiếp tục gọi service để '+action+' và kiểm tra quyền khi ghi.');
at('user-core',20,'Đang đổi vai trò nhưng giá trị được chọn giống vai trò hiện tại?',
  'Ví dụ nhân viên vẫn là nhân viên. Trả ngay dữ liệu hiện có, không thu hồi các phiên.',
  'Kiểm tra nguy cơ mất quản trị viên cuối cùng trước khi đổi vai trò hoặc xóa người dùng.');
at('user-core',21,'Thao tác này có làm mất quản trị viên cuối cùng?',
  'Dừng với lỗi last_admin để hệ thống vẫn còn người quản trị.',
  'Nếu đổi quyền thì ghi vai trò và thu hồi phiên. Nếu xóa thì còn phải kiểm tra lịch sử.');
at('user-core',30,'Có ít nhất một liên kết lịch sử với tài khoản này?',
  'Chỉ cần một lần soát vé hoặc một đơn liên quan là đủ để chặn xóa, giữ lại người thực hiện.',
  'Thử xóa tài khoản. Cơ sở dữ liệu vẫn có thể từ chối nếu có liên kết mới vừa được tạo.');

at('catalog-http',36,'Bộ lọc vừa nhập có bị đánh dấu invalid?',
  'Gán rows bằng mảng rỗng, bỏ qua truy vấn. Cần xem lỗi bộ lọc trước khi kết luận danh sách không có dữ liệu.',
  'Chạy truy vấn và lấy dư một hàng. Hàng dư giúp biết còn trang kế tiếp hay không.');
at('catalog-http',53,'Số hàng trả về có lớn hơn kích thước trang?',
  'Ví dụ trang chứa 10 mục, lấy được 11. Chỉ hiện 10 mục và tạo liên kết sang trang tiếp theo.',
  'Lấy được đúng 10 hoặc ít hơn thì không có hàng dư. Không tạo liên kết trang sau.');
at('catalog-http',129,'Sau khi tìm theo mã, res.locals.record vẫn rỗng?',
  'Trả 404. Ví dụ bạn mở lại liên kết sau khi bản ghi đã bị xóa. Hàm xử lý phía sau không chạy.',
  'Đã có bản ghi đích. Controller tiếp theo dùng lại dữ liệu này thay vì tự chọn một mã khác.');
at('catalog-http',187,'Form xóa thiếu confirm hoặc gửi giá trị khác 1?',
  'Trả 422 và hiện lại trang xác nhận. Chỉ mở trang xóa chưa làm mất bản ghi.',
  'Chuyển yêu cầu cho service. Nếu bản ghi đang được sử dụng, bước kiểm tra quan hệ vẫn có thể chặn xóa.');
at('catalog-http',192,'Có trường nào không vượt qua bước kiểm tra?',
  'Dòng 193 trả form với mã 422, giữ dữ liệu để sửa đúng trường. Dòng 198 chưa chạy.',
  'Dòng 198 chuyển values đã chuẩn hóa tới save. Nếu ghi thành công thì dòng 199 chuyển trang.');
at('catalog-http',309,'Sau khi lọc quyền công khai, truy vấn trả về rỗng?',
  'Ngay cả khi mã có thật, nội dung chưa xuất bản vẫn có thể bị loại. Khách nhận 404.',
  'Có bản ghi để xem. Dòng 311 chọn mẫu hiển thị theo loại nội dung.');
at('catalog-http',37,'Khách mở một câu hỏi cụ thể nhưng không tìm được câu trả lời công khai?',
  'Trả 404 cho liên kết tới câu hỏi đó.',
  'Nếu chỉ tìm kiếm thông thường thì không có kết quả vẫn được hiện trang danh sách rỗng.');
at('catalog-core',71,'Khi thêm bến, bạn chọn tạo kèm điểm đón trả?',
  'Nhánh withPoint tạo thêm điểm liên kết với bến vừa lưu trong cùng giao dịch.',
  'Chỉ tạo bến. Nếu cần, bạn có thể thêm điểm riêng sau.');
at('catalog-core',81,'Điểm đầu và điểm cuối được chọn trùng nhau?',
  'Báo lỗi ở trường điểm cuối trước khi tạo hành trình. Cần chọn hai điểm khác nhau.',
  'Tiếp tục kiểm tra các điểm của tuyến. Khác nhau là điều kiện cần, chưa đủ để lưu.');
at('catalog-core',101,'Thứ tự hiện tại trên máy chủ khác phiên bản lúc bạn mở form?',
  'Người khác đã đổi tuyến. Chặn thao tác vì vị trí 2 lúc này có thể là một điểm khác.',
  'Có thể dùng vị trí cũ để tính thứ tự mới sau khi kiểm tra các chuyến liên quan.');
at('catalog-core',108,'Điểm sắp đổi hoặc xóa đã được chuyến sử dụng?',
  'Báo xung đột. Bỏ điểm ngay lúc này sẽ làm hành trình đã gắn với chuyến sai lệch.',
  'Cho phép tính lại thứ tự. Kiểm tra lại hai đầu tuyến trước khi ghi.');
at('catalog-core',218,'Sơ đồ ghế đã chọn không dùng được?',
  'Trả lỗi cho trường layout_id. Người dùng cần chọn sơ đồ khác trước khi lưu xe.',
  'Qua bước kiểm tra sơ đồ, tiếp tục xử lý xe với ID đã chọn.');
at('catalog-core',243,'Phiên bản chính sách đã gắn với chuyến từng mở bán?',
  'Chặn thay đổi để các vé cũ giữ nguyên điều kiện hoàn. Muốn áp dụng quy tắc mới cần phiên bản khác.',
  'Phiên bản chưa bị khóa vì mở bán. Xử lý tiếp theo thao tác sửa, xóa hoặc cấu hình tỷ lệ.');
at('catalog-input',45,'Mã ghế hoặc vị trí ghế đã xuất hiện trong sơ đồ?',
  'Hai ghế khác mã nhưng cùng tầng, hàng và cột cũng bị từ chối. Không thể vẽ hai ghế vào một ô.',
  'Ghi nhận mã và vị trí để so trùng với các ghế tiếp theo.');
at('catalog-input',123,'Đang tạo hoặc sửa điểm nhưng cả đón lẫn trả đều tắt?',
  'Báo lỗi vì không có hành khách nào có thể dùng điểm này.',
  'Chỉ bật đón, chỉ bật trả hoặc bật cả hai đều qua kiểm tra này.');
at('catalog-input',126,'Đã nhập cả hai mốc nhưng thời gian kết thúc không sau lúc bắt đầu?',
  'Ví dụ bắt đầu và kết thúc cùng 8 giờ. Báo lỗi để sửa khoảng áp dụng.',
  'Không phát sinh lỗi thứ tự thời gian tại đây. Các trường khác vẫn phải hợp lệ.');

at('trip-http',150,'Trạng thái trên URL có trong danh sách trạng thái cho phép?',
  'Giữ giá trị đó để lọc chuyến, ví dụ draft chỉ tìm chuyến nháp.',
  'Đặt chosen thành chuỗi rỗng. Bỏ lọc trạng thái nhưng vẫn dùng từ khóa và ngày.');
at('trip-http',166,'Chuyến đang xem đã hủy?',
  'Tải thêm tổng kết hủy để người quản trị biết ảnh hưởng tới các đơn.',
  'Bỏ qua truy vấn tổng kết hủy, vẫn tải các phần khác của trang chi tiết.');
at('trip-http',78,'Không tìm thấy vị trí này trong chuyến đang xem?',
  'Dù chuyến khác có điểm số 2, chuyến này thiếu điểm đó thì vẫn trả 404.',
  'Dòng 79 chuẩn bị thông tin điểm, sau đó chuyển sang hàm xử lý tiếp theo.');
at('trip-http',438,'Chuyến còn là nháp và thực sự chưa có điểm dừng?',
  'Hiện lựa chọn đồng bộ các điểm từ tuyến mẫu.',
  'Ẩn lựa chọn đồng bộ. Ví dụ tìm kiếm ra 0 dòng nhưng chuyến đã có điểm khác thì vẫn không cho nạp lại.');
at('trip-http',378,'Thao tác cần xác nhận nhưng form không gửi confirm bằng 1?',
  'Dừng trước mutate. Chỉ mở màn hình xác nhận không làm thay đổi chuyến.',
  'Đã xác nhận thì gửi lệnh cho service. Service vẫn phải kiểm tra trạng thái mới nhất.');
at('trip-http',390,'Mã xe sai định dạng?',
  'Dừng tại form và yêu cầu chọn xe hợp lệ. Chưa kiểm tra lịch của xe.',
  'Chuyển ID cho service. Xe có ID đúng vẫn có thể bận vào giờ chuyến đi.');
at('trip-http',397,'Có lỗi sau khi đọc dữ liệu form?',
  'Trả lại form để sửa. Chưa có lệnh ghi chuyến hoặc điểm dừng nào được thực hiện.',
  'Dòng 399 gửi lệnh và dữ liệu đã kiểm tra cho service. Tại đó còn xét các ràng buộc nghiệp vụ.');
at('trip-core',313,'Người tạo bật tự động lấy điểm dừng từ tuyến?',
  'Dùng ID chuyến vừa tạo để sao chép các điểm. Nếu tạo nhiều chuyến, mỗi chuyến có danh sách riêng.',
  'Chuyến nháp vẫn được tạo. Cần cấu hình các điểm trước khi mở bán.');
at('trip-core',220,'Chuyến đã có điểm dừng và người dùng muốn đổi sang tuyến khác?',
  'Dừng cập nhật để tránh giữ những điểm dừng cũ trên tuyến mới.',
  'Tiếp tục so giờ đi và giờ đến với lịch dừng hiện tại. Sửa giờ vẫn có thể bị từ chối.');
at('trip-core',244,'Có điểm khác đang chiếm vị trí vừa nhập?',
  'Ví dụ điểm B đang ở vị trí 2. Chuyển A sang 2 bị từ chối với 409.',
  'Nếu sửa tên điểm ở chính vị trí cũ thì không bị tính là trùng với nó. Tiếp tục kiểm tra địa điểm và lịch.');
at('trip-core',254,'Có vị trí cũ của điểm dừng cần sửa?',
  'Tìm bằng khóa cũ rồi cập nhật. Ví dụ chuyển vị trí 2 sang 4 phải tìm dòng 2 trước.',
  'Đây là lần thêm mới. Nhánh else ở dòng 255 chèn thêm một hàng cho chuyến.');
at('trip-core',282,'Danh sách gaps còn điều kiện mở bán nào chưa đạt?',
  'Chỉ thiếu xe cũng đủ để dừng. Ghép các lỗi cho người quản trị sửa, chuyến vẫn là nháp.',
  'Không còn mục thiếu. Dòng 283 chuyển chuyến sang active để có thể bán vé.');
at('trip-core',333,'Chuyến đã rời trạng thái draft?',
  'Chặn lệnh chỉ dành cho nháp. Ví dụ mở form xóa khi còn nháp nhưng người khác đã mở bán thì không được xóa.',
  'Tìm nhánh phù hợp với action. Qua bước này không có nghĩa mọi thao tác đều được phép.');
at('trip-core',323,'Chuyến đã ở trạng thái đích của lệnh?',
  'Ví dụ bấm hoàn thành lần hai khi đã completed. Trả ID ngay, không ghi trùng sự kiện.',
  'Dòng 324 kiểm tra trạng thái hiện tại có phải điểm xuất phát hợp lệ không.');
at('trip-core',324,'Trạng thái đang có khác trạng thái bắt buộc trước khi chuyển?',
  'Ví dụ yêu cầu hoàn thành khi chuyến còn active. Phải xuất bến trước, nên lệnh bị từ chối.',
  'Qua kiểm tra trạng thái. Nếu là xuất bến còn phải kiểm tra giờ đi ở dòng 325.');
at('trip-core',325,'Đang yêu cầu xuất bến khi chưa tới giờ?',
  'Ví dụ xe chạy lúc 9 giờ, bây giờ 8 giờ 59. Báo lỗi và giữ active.',
  'Khi những điều kiện ở trên đều đạt, dòng 326 thực hiện chuyển trạng thái và ghi nhận người thao tác.');
at('site-search',51,'Lời gọi lấy danh sách điểm đón trả bị lỗi?',
  'Đánh dấu nguồn điểm không khả dụng. Các mục khác như tin tức vẫn có thể hiển thị vì dùng allSettled.',
  'Dùng dữ liệu điểm trả về. Một danh sách rỗng vẫn khác với lỗi truy vấn.');
at('site-search',86,'Đã có yêu cầu tìm kiếm và mọi tham số đều hợp lệ?',
  'Gọi matchingTrips với điều kiện và thứ tự đã chọn. Lúc này mới biết có chuyến phù hợp hay không.',
  'Bỏ qua truy vấn. Ví dụ ngày 30 tháng 2 là lỗi nhập, chưa thể kết luận hết chuyến.');
at('site-search-db',36,'Khách có yêu cầu số ghế tối thiểu?',
  'Ví dụ cần 3 ghế. Dòng 39 loại chặng chỉ còn 2 ghế trước khi phân trang. Còn đúng 3 vẫn được chọn.',
  'Không lọc theo số ghế tối thiểu. Truy vấn vẫn lấy số ghế còn lại để hiển thị.');
at('site-search-db',45,'Hai chuyến có cùng giá trị ở cột đang sắp xếp?',
  'Hai chuyến cùng giá 150.000 đồng thì so tiếp trip_id. Chuyến có ID nhỏ hơn đứng trước.',
  'Giá khác nhau thì dùng thứ tự đã chọn, ví dụ giá tăng dần. trip_id không đảo kết quả đó.');
at('site-search',146,'Chặng vừa chọn bị đánh dấu invalid?',
  'Trả 422 để khách chọn lại điểm. Ví dụ điểm trả lại nằm trước điểm đón.',
  'Trả trang chi tiết với 200. Muốn hiện nút Chọn ghế vẫn phải kiểm tra số ghế và vai trò ở dòng 151.');

at('admin-book-http',26,'Bộ lọc đơn của quản trị viên có lỗi?',
  'Bỏ qua truy vấn và trả trang với 422. Người dùng cần sửa bộ lọc.',
  'Truy vấn theo bộ lọc. Nếu không khớp đơn nào, trang hợp lệ vẫn trả 200 với danh sách rỗng.');
at('admin-book-http',65,'Không thấy đơn theo ID vừa mở?',
  'Dừng với 404. Không thể đọc chi tiết hoặc hủy một đơn không tồn tại.',
  'Đưa đơn vào ngữ cảnh của yêu cầu. Các route phía sau dùng cùng đơn này để xem hoặc hủy theo trạng thái.');
at('admin-book-http',74,'Đơn đã chuyển sang cancelled?',
  'Đọc thông tin hoàn tiền theo ID đơn cũ. Hủy thành công chưa bảo đảm tiền đã chuyển về cho khách.',
  'Không tra khoản hoàn. Trang vẫn lấy hành khách và lịch sử thanh toán.');
at('admin-book-http',45,'Không tìm được chuyến còn bán và chưa tới giờ đi?',
  'Trả 404. Chuyến có thể vừa bị hủy sau khi quản trị viên mở danh sách.',
  'Lấy điểm dừng tại dòng 46 để quản trị viên chọn chặng cho khách.');
at('ticket-db',6,'Có truyền mã vé cụ thể?',
  'Chỉ tìm một vé thuộc đúng đơn. Nếu mã vé thuộc đơn khác, kết quả rỗng.',
  'Trả truy vấn danh sách vé của cả đơn. Khi gửi thư sẽ cần tất cả các vé này.');
at('ticket-db',27,'Đã có ID làm mốc của trang trước?',
  'Ví dụ before=50. Chỉ lấy mail.id nhỏ hơn 50 nên không lặp lại thư số 50.',
  'Lấy các thư mới nhất trước, theo thứ tự ID giảm dần.');
at('mail-core',50,'Một yêu cầu khác đang giữ khóa gửi thư cho đơn này?',
  'Trả wait ngay. Hai người cùng bấm gửi lại không tạo hai lượt gửi đồng thời.',
  'Đã lấy được khóa. Đọc trạng thái thư, thời gian chờ và trạng thái đơn trước khi gửi.');
at('mail-core',55,'Đơn bị thiếu hoặc không còn paid?',
  'Trả unavailable. Không gửi lại mã QR của đơn đã hủy.',
  'Tải các vé hiện có rồi mới gửi thư. Gửi lại không tạo vé mới.');
at('operations-db',40,'Dòng hành khách có trip_id bằng mã chuyến đang xem?',
  'Giữ dòng để sắp theo điểm đón và ghế trước khi phân trang.',
  'Loại dòng khỏi kết quả. Hai chuyến cùng có ghế A1 vẫn không lẫn hành khách.');
at('operations-http',86,'Vé này đã có thời điểm soát?',
  'Trả 409 kèm thông tin vé. Không ghi nhận một lượt lên xe thứ hai.',
  'Kiểm tra vé còn hợp lệ và chuyến có cho lên xe không. Qua được mới gọi checkIn ở dòng 88.');
for(const line of [43,59]) at('reports-http',line,'Có lỗi trong điều kiện lập báo cáo?',
  'Ví dụ chọn ngày kết thúc trước ngày bắt đầu. Trả 422 để sửa, chưa chạy phép tổng hợp.',
  'Truyền cùng bộ lọc đã kiểm tra cho '+(line===59?'các báo cáo trên dashboard.':'báo cáo chi tiết và trang đã chọn.'));
at('report-db',32,'Người xem đã chọn một tuyến cụ thể?',
  'Thêm điều kiện route_id trước khi cộng. Chọn tuyến A sẽ loại số liệu tuyến B ngay từ đầu.',
  'Giữ tất cả tuyến trong khoảng thời gian đã chọn. Dữ liệu vẫn được nhóm theo ngày và tuyến khi xem bảng.');
at('assistant-core',288,'Sau khi kiểm tra quyền, mã đơn và thông tin liên hệ, vẫn không tìm được đơn?',
  'Trả thông báo chung. Trợ lý không tiết lộ tên khách hoặc cho biết riêng mã có thật hay không.',
  'Nếu là khách vãng lai, cấp quyền xem đơn vừa khớp. Sau đó mới trả thông tin đặt chỗ.');
at('assistant-core',314,'Không có mô hình AI được cấu hình?',
  'Dùng nguyên nội dung tìm được cùng liên kết nguồn. Không cần gọi dịch vụ AI.',
  'Thử nhờ mô hình diễn đạt câu trả lời. Trước khi hiển thị còn kiểm tra các con số.');
at('assistant-core',324,'Câu trả lời có số liệu không tìm thấy trong nguồn?',
  'Ví dụ AI viết 90% trong khi nguồn chỉ ghi 75%. Bỏ câu AI và dùng nội dung gốc.',
  'Có thể dùng câu trả lời đã rút gọn tối đa 900 ký tự. Kiểm tra này chỉ đối chiếu số liệu.');
at('chat-js',82,'Máy chủ phản hồi ngoài nhóm HTTP 2xx?',
  'Đi vào nhánh xử lý lỗi. Không coi phản hồi lỗi là kết quả tìm chuyến hay thông tin vé hợp lệ.',
  'Đọc kết quả và lưu thông tin còn thiếu để tiếp tục hội thoại ở lượt sau.');
at('trip-core',238,'Đã có giá chặng dùng vị trí này làm điểm đón hoặc điểm trả?',
  'Ví dụ giá 1 → 3 đang dùng điểm 3. Không cho xóa hoặc đổi vị trí 3 khi giá này vẫn tồn tại.',
  'Có thể xử lý yêu cầu xóa hoặc sắp lại vị trí mà không để bảng giá trỏ tới điểm cũ.');
at('site-search-db',39,'Chặng còn ít nhất số ghế khách cần?',
  'Ví dụ cần 2, còn đúng 2. Phép so sánh >= giữ chuyến này trong danh sách.',
  'Cần 2, chỉ còn 1. Loại chặng này trước khi lấy trang kết quả.');
at('account-guard',98,'Trang có giới hạn vai trò và vai trò của người đang đăng nhập nằm ngoài danh sách?',
  'Ví dụ khách hàng vào trang chỉ dành cho admin. Dòng 99 trả lỗi 403 dù phiên đăng nhập hợp lệ.',
  'Không bị chặn bởi điều kiện vai trò này. Yêu cầu được chuyển cho bước tiếp theo.');
at('catalog-core',57,'Điểm có cho phép cả đón lẫn trả?',
  'Kết thúc riêng hàm checkPointChange. Vì không mất chức năng nào nên hàm gọi vẫn tiếp tục lưu thay đổi.',
  'Nếu bạn tắt đón hoặc trả, phải kiểm tra điểm có đang làm đầu hoặc cuối tuyến hay không.');
at('catalog-core',66,'Thay đổi làm mất chức năng cần có ở đầu hoặc cuối tuyến?',
  'Ví dụ điểm A là đầu tuyến nhưng bạn tắt đón khách. Ném lỗi để không lưu thay đổi.',
  'Kết thúc kiểm tra. Hàm gọi có thể cập nhật điểm.');
at('catalog-core',142,'Có ghế mới hoặc ghế đổi vị trí cần chèn?',
  'Chỉ thêm các ghế trong additions. Ví dụ thêm A3 thì không cần tạo lại A1 và A2.',
  'Bỏ qua INSERT. Nếu bạn chỉ đổi tên sơ đồ thì không cần ghi lại các ghế cũ.');
at('catalog-core',274,'Ưu đãi không có loại giảm giá?',
  'Nếu từng có điều kiện giảm thì xóa điều kiện đó rồi trả mã bài. Bài có thể chỉ cung cấp thông tin.',
  'Tiếp tục so loại và giá trị giảm với dữ liệu cũ để quyết định có cần cập nhật.');
at('catalog-core',152,'Sau khi ghi không thành công, bản ghi cũng không còn tồn tại?',
  'Có người đã xóa bản ghi trước khi bạn bấm lưu. Không thể tiếp tục với mã này.',
  'Bản ghi vẫn còn nhưng phiên bản cũ không khớp. Dòng 153 yêu cầu mở lại nội dung mới nhất.');
at('catalog-http',307,'Đường dẫn công khai dùng slug?',
  'Ví dụ mở một tin theo tên trên URL. Thêm điều kiện khớp item.slug rồi mới lấy bản ghi.',
  'Chính sách được tra bằng ID của phiên bản, bỏ qua điều kiện slug.');
at('catalog-db',88,'Đây là truy vấn một bản ghi chi tiết?',
  'Nạp thêm thông tin liên quan để giải thích bản ghi đang được sử dụng ở đâu.',
  'Danh sách chỉ cần các cột tóm tắt. Bỏ qua phần quan hệ giúp giảm dữ liệu cần lấy.');
at('catalog-db',98,'Có mã tuyến cha trong yêu cầu?',
  'Giới hạn theo route_id. Vị trí số 2 của tuyến A và số 2 của tuyến B là hai lần dừng khác nhau.',
  'Bỏ qua bộ lọc tuyến ở dòng này. Truy vấn vẫn phải thỏa các điều kiện còn lại.');
export function explainDecisions(files,lessons,guides) {
  for (const [key,decision] of Object.entries(decisions)) {
    const [id,line] = key.split(':');
    const row = files[id].groups.flat().find(r=>r.number===Number(line));
    if (!row?.text.trim()) throw Error('Thiếu mốc điều kiện '+key);
    row.decision = decision;
  }
  for(const lesson of lessons.filter(l=>l.dossier)) {
    let count = 0;
    const guide = guides[lesson.id];
    for (const [i,s] of guide.entries()) {
      const checks = s.points.map(([line])=>decisions[s.file+':'+line]).filter(Boolean);
      count += checks.length;
      if (s.context.includes(' → ') && !s.file.includes('test')) {
        s.context = checks[0]?.question ?? s.points[0][2];
        if (lesson.steps[i]?.[1]===s.file) lesson.steps[i][3]=s.context;
      }
    }
    if (!count) throw Error('Thiếu ví dụ rẽ nhánh '+lesson.id);
  }
}

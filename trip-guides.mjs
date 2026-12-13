import { step } from './guide-steps.mjs';
const handler = (...args) => step('trip-http', ...args);
const service = (...args) => step('trip-core', ...args);
const model = (...args) => step('trip-db', ...args);
const site = (...args) => step('site-search', ...args);
const search = (...args) => step('site-search-db', ...args);

function publicTrip(n) {
  if (n === 17) return [
    site('Tải các phần trang chủ',45,'Độc lập|allSettled giữ kết quả của từng nguồn ngay cả khi một nguồn lỗi.',47,'Giới hạn|Chỉ lấy ba chuyến sắp đi cho phần gợi ý.',48,'Công khai|Chỉ lấy ưu đãi dành cho khách.'),
    search('Chọn chuyến gần nhất',58,'Mốc thời gian|Loại chuyến đã tới giờ, ưu tiên giờ khởi hành gần nhất.',60,'Chọn chặng|Đối chiếu trip_id của từng chuyến với các lựa chọn điểm đón và trả.',62,'Ghép từng dòng|JOIN LATERAL cho phép truy vấn chặng tham chiếu chuyến bên ngoài.'),
    site('Lắp dữ liệu trang',51,'Khi lỗi|Phân biệt nguồn điểm không truy cập được với danh sách trống.',59,'Gợi ý|Kiểm tra dữ liệu thực sự được đưa cho phần chuyến sắp đi.')];
  if (n === 21) return [
    site('Xác định lựa chọn của khách',124,'Chuyến|ID lấy từ đường dẫn.',125,'Đón|Đọc vị trí đón trong chuyến.',126,'Trả|Đọc vị trí trả để kiểm tra cặp điểm.',132,'Tra cứu|Truyền cả kết quả kiểm tra vị trí vào truy vấn.'),
    search('Phân biệt xem và đặt',71,'Lịch sử|Kiểm tra sự kiện để giới hạn chuyến khách có thể xem.',74,'Còn bán|Trạng thái và giờ đi quyết định chuyến còn mở bán hay không.',76,'Tra chặng|Chỉ gắn lựa chọn thuộc cùng chuyến.'),
    site('Chuẩn bị sơ đồ ghế',146,'Chặng lỗi|Đọc nhánh trả lỗi khi lựa chọn chặng không hợp lệ.',150,'Bố trí|Nhóm ghế theo tầng từ dữ liệu đã tải.',151,'Sang đặt chỗ|Kiểm tra điều kiện tạo đường dẫn Chọn ghế trước khi chuyển sang UC-DV-001.')];
  return [
    site('Đọc truy vấn tìm chuyến',74,'Chuẩn hóa|Tách giá trị đã kiểm tra khỏi chuỗi thô trên URL.',85,'Điều kiện tìm|Xem khi nào bộ tham số đủ để truy vấn.',86,'Truy vấn|Chỉ tìm chuyến khi dữ liệu hợp lệ.'),
    search('Khoanh vùng chặng',27,'Đơn vị tìm|Một chuyến có thể đóng góp nhiều chặng trong trip_options.',28,'Đúng chiều|Đối chiếu đồng thời điểm đón và trả.',30,'Thời gian|Loại các lựa chọn đã qua mốc thời gian cho phép.'),
    n === 19 ? search('Kết hợp giá và số ghế',31,'Giá trần|Chỉ thêm điều kiện giá khi khách nhập giới hạn.',36,'Số ghế|Có yêu cầu số ghế mới cần xét sức chứa trước khi phân trang.',39,'Đủ chỗ|Dùng >= nên còn đúng số ghế yêu cầu vẫn đạt.')
    : n === 20 ? search('Giữ thứ tự ổn định',45,'Phá hòa|Khi hai giá trị bằng nhau, trip_id quyết định vị trí để tránh đảo giữa hai trang.',46,'Phân trang|Lấy dư một dòng để biết còn trang sau.',53,'Sau phép nối|Áp thứ tự lần nữa cho tập kết quả gửi về.')
    : search('Thu gọn theo chuyến',35,'Một kết quả|DISTINCT ON giữ một chặng theo thứ tự ưu tiên cho mỗi chuyến.',46,'Giới hạn|Chỉ đọc trang yêu cầu cùng một dòng dự phòng.',52,'Số chỗ|Kiểm tra cách lấy số ghế khả dụng cho chặng được chọn.'),
    site('Giữ lựa chọn trên URL',89,'Tham số|URLSearchParams đóng gói dữ liệu để tạo lại liên kết.',91,'Bộ lọc|Xem giá trị nào cần giữ khi người dùng tiếp tục tìm.')];
}

export function trips(n) {
  if (n >= 17) return publicTrip(n);
  if (n === 1) return [
    handler('Đọc bộ lọc quản trị',145,'Từ khóa|Làm sạch q trước khi tìm.',150,'Trạng thái|Bỏ mã lạ nếu không thuộc bảng trạng thái.',153,'Tải trang|Gửi bộ lọc đã chuẩn hóa cho model.'),
    model('Dựng danh sách',16,'Đếm điểm|Truy vấn con chỉ đếm điểm của chuyến hiện tại.',28,'Tìm tuyến|So khớp mã hoặc tên tuyến.',32,'Sắp lịch|Thứ tự phụ thuộc việc chỉ xem chuyến tương lai hay xem toàn bộ.'),
    handler('Điều hướng',154,'Giữ lọc|Tạo liên kết trang từ bộ lọc hiện tại.',159,'Trang sau|Chỉ cho đi tiếp nếu model lấy dư một dòng.')];
  if (n === 2) return [
    model('Đọc thông tin nền',5,'Tuyến|JOIN gắn tuyến tương ứng với chuyến.',6,'Xe tùy chọn|LEFT JOIN giữ cả chuyến nháp chưa gán xe.',11,'Sẵn sàng|So sánh giờ đi với đồng hồ cơ sở dữ liệu.'),
    handler('Bổ sung dữ liệu chi tiết',163,'Tái sử dụng|Middleware đã đặt chuyến trong res.locals.',165,'Dữ liệu con|Dùng chung trip.id để lấy điểm dừng, liên kết và sự kiện.',166,'Hủy chuyến|Chỉ lấy tổng kết hủy cho chuyến đã hủy.')];
  if (n === 7) return [
    model('Đọc đúng thứ tự hành trình',40,'Địa điểm|Nối thông tin điểm với lần dừng.',41,'Phạm vi|Chỉ lấy các lần dừng của chuyến đã chọn.',43,'Thứ tự|Xếp theo position thay vì tên điểm.'),
    handler('Phân biệt hai kiểu danh sách rỗng',428,'Tìm điểm|So tên và mã với từ khóa.',433,'Kiểm tra toàn chuyến|Khi lọc nháp, truy vấn phụ xác định có điểm ngoài kết quả hay không.',438,'Đồng bộ|Chỉ đề nghị đồng bộ khi chuyến nháp thật sự chưa có điểm.')];
  const selected = handler('Tìm một lần dừng',75,'Vị trí|Đọc position từ URL.',77,'Khóa ghép|Tìm vị trí trong đúng chuyến vì nhiều chuyến cùng có vị trí 1.',78,'Không tìm thấy|Dừng trước khi gọi màn hình hoặc thao tác tiếp theo.');
  if (n === 8) return [selected,handler('Mở chi tiết điểm',79,'Chuẩn bị|viewStop biến hàng dữ liệu thành thông tin hiển thị.',444,'Ngữ cảnh|Đọc cả chuyến và điểm đã chọn.',445,'Kết quả|Tên điểm làm tiêu đề cho trang chi tiết.')];
  const confirm = [5,11,12,13,15,16].includes(n);
  const flow = [];
  if (n === 10 || n === 11) flow.push(selected);
  flow.push(n === 14 ? handler('Xác nhận hủy khi đang bán',342,'Bắt buộc xác nhận|Thiếu xác nhận thì không thực hiện lệnh hủy.',344,'Lệnh riêng|cancel-active phân biệt hủy chuyến đang bán với hủy nháp.')
    : handler('Tiếp nhận thao tác',371,'Đọc form|Nếu thiếu body, dùng đối tượng rỗng để kiểm tra từng trường.',
      ...(confirm ? [378,'Xác nhận|Chỉ tiếp tục nếu confirm là chuỗi 1.'] : n === 6 ? [390,'Mã xe|Loại ID sai định dạng trước khi tìm xe.'] :
      [n >= 9 ? 392 : 394,'Chọn bộ kiểm tra|'+(n>=9?'Dùng tripStopInput cho dữ liệu điểm dừng.':'Chỉ thao tác tạo mới được phép tạo nhiều chuyến.'),397,'Lỗi nhập|Trả form kèm lỗi và giữ lại dữ liệu đã nhập.']),
      399,'Gọi service|Chuyển danh tính người thao tác cùng ID và dữ liệu vào mutate.'));
  if (n === 3) return [...flow,
    service('Tính lịch cho từng chuyến',292,'Lịch lặp|Số ngày và danh sách giờ quyết định các lần khởi hành.',293,'Thời lượng|Giữ khoảng cách giữa giờ đến và đi khi đổi giờ xuất phát.',304,'Từng khung giờ|Kết hợp giờ trong ngày với ngày tương ứng.'),
    service('Tạo trong cùng giao dịch',311,'Kiểm tra|Xác minh từng lịch trước khi ghi.',312,'Tạo chuyến|Lấy ID mới để liên kết các bản ghi con.',313,'Điểm dừng|Theo dõi việc tạo điểm cho đúng chuyến vừa thêm.',316,'Phản hồi|Phân biệt một ID với kết quả tạo hàng loạt.')];
  flow.push(service('Kiểm tra lại khi ghi',289,'Quyền|Kiểm tra người thao tác ngay trong giao dịch.',318,'Khóa dòng|FOR UPDATE tuần tự hóa những thay đổi trên cùng chuyến.',320,'Đã mất|Nếu chuyến bị xóa trước lúc khóa thì dừng.'));
  if (n >= 14) return [...flow,service('Chuyển trạng thái',n+4,'Quy tắc|'+['Đang bán sang đã hủy.','Đang bán sang đã xuất bến.','Đã xuất bến sang hoàn thành.'][n-14],323,'Lặp lệnh|Nếu đã ở đích thì trả ID, tránh ghi sự kiện lần hai.',324,'Sai nguồn|Chặn nếu trạng thái hiện tại khác from.',...(n===15?[325,'Giờ đi|Chưa đến giờ thì chưa được xuất bến.']:[]),326,'Ghi nhận|Truyền trạng thái đích và người thực hiện cho transitionTrip.')];
  if (n>=9 && n<=11) return [...flow,
    service('Ràng buộc điểm',333,'Chỉ sửa nháp|Khóa cấu hình khi đã mở bán.',340,'Điều phối|Các lệnh có hậu tố -stop cùng đi qua changeStop.'),
    n===11 ? service('Gỡ lần dừng',234,'Định danh|Dùng chuyến và vị trí cũ để tìm bản ghi.',235,'Giá chặng|Kiểm tra liên hệ với chặng có giá trước khi gỡ.',238,'Kiểm tra giá|Giữ lại điểm đang gắn với giá của một chặng.',241,'Xóa|Xóa lần dừng thuộc chuyến, địa điểm dùng chung vẫn tồn tại.')
    : service('Kiểm tra hành trình mới',244,'Trùng vị trí|Không cho hai điểm cùng thứ tự trên chuyến.',247,'Địa điểm|Xác minh điểm được chọn tồn tại.',251,'Giờ dừng|Kiểm tra toàn lịch sau khi ghép thay đổi.',n===9?255:254,'Lưu|'+(n===9?'Thêm lần dừng mới gắn ID chuyến.':'Cập nhật theo khóa cũ kể cả khi đổi vị trí.'))];
  if (n===4) return [...flow,service('Sửa lịch nháp',333,'Nháp|Chặn sửa khi đã chuyển trạng thái.',334,'Chỉnh lịch|Chuyển dữ liệu mới sang changeSettings.'),service('Bảo toàn cấu hình',220,'Đổi tuyến|Khi đã có điểm, đổi tuyến có thể làm sai các điểm nên phải dừng.',223,'Lịch trình|Đối chiếu giờ mới với các lần dừng cũ.',225,'Xe|Nếu có xe, kiểm tra lại xe với lịch mới.',226,'Ghi|Chỉ cập nhật chuyến đã khóa.')];
  if (n===12) return [...flow,service('Duyệt mở bán',279,'Điểm dừng|Kiểm tra giờ và thứ tự của hành trình.',280,'Xe|Cần xe để xác định sơ đồ ghế.',281,'Chính sách|Cần phiên bản chính sách hủy cho chuyến.',282,'Xét điều kiện|Kiểm tra các mục còn thiếu trước khi đổi trạng thái.',283,'Công bố|Chuyển sang active khi đủ điều kiện.')];
  return [...flow,service('Thay đổi chuyến nháp',333,'Kiểm tra trạng thái|Chuyến không còn là nháp sẽ bị chặn.',
    ...(n===5?[348,'Xóa|Xóa theo ID đã khóa.',349,'Kết quả|Trả null vì không còn chi tiết để mở.']:n===6?[336,'Tính khả dụng|Kiểm tra xe với lịch chuyến trước khi gán.',337,'Gắn xe|Chỉ cập nhật vehicle_id trên chuyến.']:[344,'Hủy|Chuyển sang cancelled, vẫn giữ bản ghi.',345,'Kết quả|Trả ID để còn xem được thông tin chuyến.']))];
}

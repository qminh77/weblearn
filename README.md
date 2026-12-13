# Phòng học mã nguồn Ticket Bus

Phòng học TypeScript cho năm thành viên, gồm 129 hồ sơ UC thuộc checklist và một bài bổ sung của Minh. Snapshot được trích từ Git `53e19c1` của Ticket Bus.

## Xem bài học

- Chọn Minh, Khôi, Khang, Duy hoặc Khoa ở thanh thành viên. Ô tìm UC lọc theo mã, tên hoặc nhóm nhiệm vụ của người đang chọn.
- **Hồ sơ UC & bài tập** mở mục tiêu, tác nhân, điều kiện, luồng nghiệp vụ, ngoại lệ, kết quả và tiêu chí. UC-VH-004 và UC-VH-005 được ghi theo phạm vi Q-16.
- Chọn một mốc trong **Luồng đọc**, hoặc bấm file và số dòng để xem giải thích bên phải. Các trích đoạn giữ số dòng gốc. Dòng trọng tâm có ghi chú riêng; các dòng hỗ trợ đi kèm giải thích cú pháp và ngữ cảnh.
- Mỗi UC đều có nút **Học theo từng bước**. Chọn dòng được đánh dấu để đọc lý do xử lý, sau đó bấm **Bước tiếp**. Ở bước cuối, chọn **Tự kiểm tra** để xem câu hỏi và mở đáp án.
- Với UC-VH-004 và UC-VH-005, đối chiếu yêu cầu đề xuất với các route thật và luồng hủy được hỗ trợ. Hai bài này không giả định có chức năng sửa hoặc xóa trực tiếp.

| Thành viên | Phần học | UC | Bước |
| --- | --- | ---: | ---: |
| Minh | Đặt vé | 7 | 65 |
| Khôi | Tài khoản | 17 | 135 |
| Khang | Danh mục | 64 | 558 |
| Duy | Lịch chuyến | 21 | 132 |
| Khoa | Vận hành và trợ lý | 20 | 140 |
| **Tổng** | | **129** | **1.030** |

## Đọc điều kiện

Bấm **Đọc điều kiện** trong một UC rồi chọn câu hỏi. Dòng đang xét xuất hiện cùng hai kết quả **Nếu đúng** và **Nếu sai**. Đọc theo câu hỏi, đặc biệt với dấu `!` đảo giá trị. Trong chế độ từng bước, các dòng này có nhãn **Rẽ nhánh**.

Ví dụ ở UC-DV-001, hãy chọn dòng 52 của đoạn JavaScript cập nhật ghế. Giả sử bạn đã chọn A1. Nếu người khác vừa giữ A1 trên cùng chặng thì `open` bằng `false`, do đó `!open` bằng `true`. Dòng 52 bỏ dấu chọn. Nếu A1 vẫn trống, dòng 52 bỏ qua phép gán. Cả hai trường hợp đều chạy tiếp dòng 53 để cập nhật khả năng bấm vào ô ghế.

Các ví dụ trong `decisions.mjs` diễn giải tình huống theo bản mã nguồn cố định. Chúng không chạy giao dịch thật.

## Theo dõi logic

Mở **Hướng dẫn → Học theo tình huống** để vào thẳng một bài. Chọn nhóm của thành viên để xem số bước và mở một UC. Ví dụ bạn có thể bắt đầu với các bài sau. Các bài chỉ đọc mã và không gọi NVIDIA.

- Minh · UC-DV-001 theo nút Chọn ghế tới phép kiểm tra chặng giao nhau và cập nhật ghế trên trình duyệt.
- Khang · UC-DM-056 theo cách chuyển phần trăm hoàn tiền thành điểm cơ bản.
- Duy · UC-LC-019 theo bộ lọc giá và ghế còn trống trước khi phân trang.
- Khôi · UC-TK-014 so sánh khách tự đăng ký, admin tạo nhân viên và khởi tạo admin lần đầu.
- Khoa · UC-VH-018 theo câu hỏi tìm chuyến, bộ lọc cũ, điểm chưa phục vụ và số ghế.
- Khoa · UC-VH-019 theo mã đặt chỗ, email gửi sau, phiên khách và quyền xem vé.
- Khoa · UC-VH-020 theo cấu hình Nemotron, truy xuất ưu đãi, kiểm tra số liệu và câu trả lời dự phòng.

Phòng học không đóng gói tệp migration. Với quy tắc do cơ sở dữ liệu thực hiện, bài học giải thích ở nơi ứng dụng gọi và dùng bài kiểm thử để đối chiếu kết quả.

## Build và mở trên máy

Dùng Node.js 22 trở lên:

```sh
npm ci
npm run typecheck
npm run build
open dist/index.html
```

Có thể mở `index.html` từ thư mục gốc sau khi build để giữ đường dẫn cũ. Trang tĩnh chạy trên máy ngay từ HTML và không nối cơ sở dữ liệu hay cổng thanh toán Ticket Bus.

## Đưa lên Vercel

Tạo một project riêng cho thư mục này và giữ `study-data.js` cùng source của phòng học. `vercel.json` đặt Framework Preset là Other, build bằng `npm run build` và phục vụ `dist`. Bước build trên Vercel dùng snapshot đã đóng gói, không cần clone project Ticket Bus.

Các tab thành viên là bộ lọc học tập. File `study-data.js` chứa mã nguồn đọc được bởi người có quyền truy cập deployment. Dùng phạm vi **All Deployments** trong [Deployment Protection](https://vercel.com/docs/deployment-protection) nếu chỉ chia sẻ phòng học với nhóm, và kiểm tra quyền trên cả URL preview lẫn production. Các file `.env` và dữ liệu khách thật không thuộc nguồn trích.

## Cập nhật nội dung

Dùng `npm run refresh-content` khi thư mục repo Ticket Bus nằm cạnh phòng học dưới tên `project`. Có thể chỉ định thư mục repo bằng `node build.mjs "/đường/dẫn/project"`. Script đọc một commit cố định, vì mốc file/dòng trong `curriculum.mjs`, `team.mjs`, `annotations.mjs`, `seat-walkthrough.mjs`, `logic.mjs`, `guides.mjs` và các file `*-guides.mjs` cần được đối chiếu trước khi đổi commit.

## Lần theo từng dòng

1. Mở một UC, chọn một dòng code. **Đọc cú pháp** giải thích toán tử, tên biến và lời gọi xuất hiện trên dòng đó. Bấm vào từng điều kiện phụ để đọc cách JavaScript bỏ qua vế phải của `&&`, `||`, `??` và cách `?.` dừng truy cập.
2. Chọn **Nếu đúng**, **Nếu sai**, **Mở …** hoặc **Lệnh kế tiếp** khi có liên kết. Dùng **← Về …** để quay lại đúng dòng đã đọc trước đó. Với route, xem lần lượt middleware và controller. Lời gọi đăng ký route chạy khi khởi tạo ứng dụng, còn controller chạy khi nhận yêu cầu phù hợp.
3. **Đọc điều kiện → Điều kiện khác trong các tệp của bài** cho phép tra cả những nhánh không có trong hướng dẫn chính. Một file có thể phục vụ nhiều UC.

### Ví dụ nối từ router đến xử lý ghế

Từ UC-DV-001, mở bước 3, dòng 24. Chọn **Xử lý booking.segment**. Đến dòng 54 và mở **bookingSegment**. Với chuyến 42, đón ở điểm 1 và trả ở điểm 3, các vế kiểm tra lỗi đều sai. Dòng 13 trả dữ liệu chặng. Bấm quay về rồi đọc dòng 55 và 56 của controller để thấy khi nào Express cho phép đi tiếp. Thử đổi điểm đón thành 3 và điểm trả thành 1 để dự đoán nơi dừng.

### Cách tạo và kiểm tra lời giải

`trace.mjs` dùng trình phân tích TypeScript lúc tạo dữ liệu để xác định cấu trúc JavaScript và đích khai báo hàm. `trace-view.mjs` đọc khối Handlebars, thẻ và khai báo CSS. Lời giải nghiệp vụ biên soạn riêng được giữ cùng phần giải nghĩa cú pháp tự động. Không cần chạy máy chủ Ticket Bus để đọc bài.

Các liên kết biểu diễn đường đi có thể xác định từ mã nguồn tĩnh. Giá trị lúc chạy, lời gọi động, xử lý của thư viện và mã ngoài trích đoạn có thể không có đích mở được. Các ví dụ minh họa không phải kết quả chạy thực tế trên dữ liệu khách hàng.

Chạy `npm run refresh-content`, `node --test trace.test.mjs`, `npm run typecheck` và `npm run build` để kiểm tra sau khi thay đổi.

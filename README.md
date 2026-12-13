# Phòng học mã nguồn Ticket Bus

Phòng học TypeScript cho năm thành viên, gồm 129 hồ sơ UC thuộc checklist và một bài bổ sung của Minh. Snapshot được trích từ Git `53e19c1` của Ticket Bus.

## Xem bài học

- Chọn Minh, Khôi, Khang, Duy hoặc Khoa ở thanh thành viên. Ô tìm UC lọc theo mã, tên hoặc nhóm nhiệm vụ của người đang chọn.
- **Hồ sơ UC & bài tập** mở mục tiêu, tác nhân, điều kiện, luồng nghiệp vụ, ngoại lệ, kết quả và tiêu chí. UC-VH-004 và UC-VH-005 được ghi theo phạm vi Q-16.
- Chọn một mốc trong **Luồng đọc**, hoặc bấm file và số dòng để xem giải thích bên phải. Các trích đoạn giữ số dòng gốc. Dòng trọng tâm có ghi chú riêng; các dòng hỗ trợ đi kèm giải thích cú pháp và ngữ cảnh.
- Trong **UC-DV-001**, bấm **Học theo từng bước** để lần từ nút Chọn ghế, đến cách model lấy trạng thái theo chặng, về lại JSON polling và kiểm thử trình duyệt.

## Theo dõi logic

Mở **Hướng dẫn → Học theo tình huống** để vào thẳng một bài. Mỗi bước có dòng trọng tâm, dữ liệu đầu vào và kết quả cần dự đoán. Các bài chỉ đọc mã và không gọi NVIDIA.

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

Dùng `npm run refresh-content` khi thư mục repo Ticket Bus nằm cạnh phòng học dưới tên `project`. Có thể chỉ định thư mục repo bằng `node build.mjs "/đường/dẫn/project"`. Script đọc một commit cố định, vì mốc file/dòng trong `curriculum.mjs`, `team.mjs`, `annotations.mjs` và `seat-walkthrough.mjs` cần được đối chiếu trước khi đổi commit.

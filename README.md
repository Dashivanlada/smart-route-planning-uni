# Smart Route Planner – University Campus Navigation System

Web điều hướng trong khuôn viên đại học (HTML5 + CSS3 + Vanilla JS + SVG). **Bản đồ và trọng số là dữ liệu mô phỏng**, không phải dữ liệu thời gian thực.

## Chạy
Mở `index.html` bằng trình duyệt (không cần backend). Hoặc: `python3 -m http.server 8000` rồi vào http://localhost:8000.

## Cách dùng
- **Chọn điểm**: dùng dropdown, danh sách Locations, hoặc bấm trực tiếp vào bản đồ (lần lượt Start → Destination). **Swap** hoán đổi hai điểm.
- **Optimize by**: Distance (m) hoặc Travel time (min) – mỗi lần tìm chỉ dùng một loại trọng số.
- **Find Route**: chạy A*, GBFS hoặc Compare Mode (A* nét xanh liền, GBFS nét cam chấm).
- **Block Road**: bật chế độ rồi bấm vào đoạn đường để chặn/mở; tuyến thay thế tự tính lại. **Restore all roads** mở lại tất cả.
- **Algorithm Visualization**: chọn GBFS/A*, bấm Run / Step / Pause-Resume / Reset, chỉnh Speed; bảng hiển thị g(n), h(n), f(n).

## Kiểm thử (đã chạy bằng Node trên toàn bộ cặp địa điểm)
| Tình huống | Kết quả |
|---|---|
| Trực tiếp: Main Gate → University Building | 1 cạnh |
| Nhiều nút: Main Gate → Laboratory | A*: Gate>Building>Library>Lecture>Lab (379 m) |
| GBFS ≠ A*: Main Gate → Lecture Hall | GBFS 294 m (qua Student Center), A* 260 m (qua Library) |
| Chặn đường: chặn Student Center–Hospital, Gate → Hospital | A* đi vòng qua Cafeteria–Sports Center (569 m) |
| Không có đường: chặn 3 đường vào Hospital | Hiển thị cảnh báo |
| Start = Destination | Thông báo, chi phí 0 |
| Đổi điểm / Reset khi đang chạy | Mô phỏng và kết quả cũ bị xóa |
| Tính đúng của A* | Trùng Dijkstra ở mọi cặp, cả 2 tiêu chí; heuristic nhất quán |

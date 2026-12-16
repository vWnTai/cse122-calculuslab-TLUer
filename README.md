# CalculusLab

**Hệ thống hỗ trợ giảng dạy và học tập môn Toán cao cấp**

Đồ án học phần **Phát triển ứng dụng Web cơ bản – CSE122**, do nhóm **3 sinh viên** thực hiện (**SV1:** PHAM BA CHUNG · **SV2:** NGUYEN PHUONG CHINH · **SV3:** NGUYEN VAN TAI). Sản phẩm hướng tới nguyên mẫu web frontend nhiều trang, hỗ trợ bốn vai trò và sử dụng dữ liệu qua mock API.

> **Trạng thái hiện tại:** Kho dự án đang ở bước khởi tạo tài liệu. Các màn hình, chức năng và cấu trúc bên dưới là phạm vi dự kiến, chưa phải danh sách tính năng đã hoàn thành. Chưa có backend, API hoặc tính năng AI thật.

## 1. Giới thiệu

CalculusLab giúp giảng viên xây dựng học liệu trực quan và giúp sinh viên tiếp cận các khái niệm Giải tích 1–2 thông qua đồ thị tương tác, lời giải từng bước và thẻ ôn tập công thức.

Sản phẩm tập trung vào HTML ngữ nghĩa, CSS responsive, JavaScript/DOM, Canvas/SVG, kiểm tra biểu mẫu và CRUD mô phỏng. AI là phần mở rộng tùy chọn sau khi hoàn thành chức năng cốt lõi.

### Bối cảnh và vấn đề

- **P1 – Khó hình dung kiến thức:** Sinh viên khó hiểu ý nghĩa hình học của giới hạn, đạo hàm, tiếp tuyến, tích phân và chuỗi.
- **P2 – Học liệu phân tán:** Bài giảng, bài tập và đề kiểm tra nằm ở nhiều file, khó tìm và theo dõi tiến độ.
- **P3 – Phản hồi chậm:** Giảng viên mất thời gian chấm bài, khó phát hiện sớm sinh viên cần hỗ trợ.
- **P4 – Thiếu công cụ tự học:** Sinh viên thiếu lời giải từng bước và môi trường trực quan để kiểm chứng công thức.

### Mục tiêu

- Xây dựng hành trình dạy và học có thể demo từ đầu đến cuối.
- Cung cấp đầy đủ màn hình cho Khách, Sinh viên, Giảng viên và Quản trị viên.
- Thể hiện nghiệp vụ quản lý khóa/chương, bài giảng, bài tập, đề kiểm tra, bài nộp và chấm điểm.
- Có tìm kiếm, bộ lọc, kiểm tra dữ liệu nhập và các trạng thái giao diện phù hợp.
- Sử dụng JSON/mock API, không phụ thuộc backend thật.
- Triển khai ít nhất ba cách truyền đạt kiến thức trực quan đặc thù môn Giải tích.

## 2. Vai trò và hành trình sử dụng

| Vai trò | Trách nhiệm chính |
| --- | --- |
| Khách | Xem giới thiệu, khóa học, bài giảng mẫu và gallery đồ thị; đăng ký tài khoản |
| Sinh viên | Học bài, luyện tập, làm đề, nộp bài, xem điểm và theo dõi tiến độ |
| Giảng viên | Soạn học liệu, quản lý câu hỏi/bài tập/đề, chấm bài và phản hồi |
| Quản trị viên | Quản lý tài khoản, khóa học/chương, cấu hình và báo cáo tổng |

Luồng tổng quát: **Khám phá → Đăng nhập → Thực hiện nghiệp vụ theo vai trò → Xem kết quả/trạng thái → Nhận phản hồi → Theo dõi tiến độ.**

Các luồng end-to-end cần triển khai:

1. **Sinh viên:** Khám phá khóa học → Đăng ký/đăng nhập → Học bài tương tác → Làm bài → Nộp bài → Xem điểm, phản hồi và tiến độ.
2. **Giảng viên:** Soạn bài → Xem trước → Xuất bản → Tạo/giao bài tập hoặc đề → Xem bài nộp → Chấm và phản hồi → Xem thống kê lớp.
3. **Quản trị viên:** Duyệt tài khoản → Gán vai trò → Tạo khóa/chương → Sắp xếp chương trình → Theo dõi báo cáo → Cập nhật cấu hình.

> Độ đầy đủ của nghiệp vụ quan trọng hơn số lượng giao diện. “3 giao diện/vai trò” chỉ là ngưỡng tối thiểu, không phải mục tiêu giới hạn phạm vi.

## 3. Bảng kiểm kê màn hình dự kiến

Bảng dưới đây là cơ sở để nhóm duyệt trước khi viết mã. Tên tệp dùng `lesson-view.html` (không có dấu gạch chéo ngược). Trang chủ đặt tại gốc; các trang còn lại dự kiến đặt trong `pages/`.

**Quy ước:** C = Tạo, R = Đọc, U = Sửa, D = Xóa. Với dữ liệu nghiệp vụ, ưu tiên lưu trữ, đóng, hủy hoặc vô hiệu hóa khi phù hợp.

### Khách

| Tệp | Màn hình | CRUD | Chức năng chính | Phụ trách |
| --- | --- | --- | --- | --- |
| `index.html` | Trang chủ | R | Giới thiệu sản phẩm, khóa học, bài giảng mẫu, CTA đăng ký | CHUNG |
| `courses.html` | Danh sách khóa học | R/C | Lọc theo học kỳ, xem đề cương, đăng ký học | CHUNG |
| `gallery.html` | Gallery công khai | R | Xem đồ thị minh họa, phóng to, tooltip | CHUNG |

### Sinh viên

| Tệp | Màn hình | CRUD | Chức năng chính | Phụ trách |
| --- | --- | --- | --- | --- |
| `lesson-view.html` | Học bài tương tác | R/U | Đồ thị động, mô phỏng hình học, đánh dấu đã học | CHUNG |
| `practice.html` | Làm bài tập | R/C/U | Trắc nghiệm/tự luận, lưu bài làm, nộp bài, lời giải từng bước | CHUNG |
| `exam-taking.html` | Làm đề kiểm tra | R/C | Đếm giờ, nộp bài, tự nộp khi hết giờ, xem kết quả theo loại câu hỏi | CHUNG |
| `my-progress.html` | Bảng điểm và tiến độ | R | Điểm, lịch sử làm bài, phản hồi, biểu đồ tiến độ | CHUNG |
| `flashcards.html` | Thẻ công thức | R | Lật thẻ công thức, ví dụ và câu đố nhanh | CHUNG |

### Giảng viên

| Tệp | Màn hình | CRUD | Chức năng chính | Phụ trách |
| --- | --- | --- | --- | --- |
| `lesson-editor.html` | Soạn bài giảng | C/R/U/D | Soạn nội dung, nhúng đồ thị, lưu nháp, xuất bản/đóng | CHINH |
| `assignment-manager.html` | Quản lý bài tập và đề | C/R/U/D | Tạo/sửa bài tập, chọn câu hỏi, đặt hạn/thời lượng, đóng hoặc hủy | CHINH |
| `grading.html` | Chấm bài | R/U | Chấm tự luận, nhận xét, phản hồi và cảnh báo học tập | CHINH |
| `class-stats.html` | Thống kê lớp | R | Phân bố điểm, độ khó câu hỏi, sinh viên cần hỗ trợ | CHINH |
| `question-bank.html` | Ngân hàng câu hỏi | C/R/U/D | Câu hỏi trắc nghiệm/tự luận, chủ đề, độ khó, lưu trữ | CHINH |

### Quản trị viên

| Tệp | Màn hình | CRUD | Chức năng chính | Phụ trách |
| --- | --- | --- | --- | --- |
| `admin-users.html` | Quản lý tài khoản | C/R/U/D | Tạo/duyệt/từ chối tài khoản, gán vai trò, vô hiệu hóa | TAI |
| `admin-courses.html` | Quản lý khóa và chương | C/R/U/D | Tạo/sửa khóa, quản lý chương, sắp xếp bài, lưu trữ | TAI |
| `admin-dashboard.html` | Bảng điều khiển admin | R/U | Báo cáo tổng, số người dùng, học liệu hoạt động, cấu hình | TAI |

### Màn hình dùng chung

Phân công dưới đây là đề xuất để nhóm chốt trong bảng kiểm kê chính thức.

| Tệp | Mục đích | Thao tác/trạng thái | Phụ trách dự kiến |
| --- | --- | --- | --- |
| `login.html` | Đăng nhập | Kiểm tra biểu mẫu, sai thông tin, tài khoản vô hiệu hóa | CHUNG |
| `register.html` | Đăng ký | Tạo yêu cầu tài khoản, kiểm tra dữ liệu, chờ duyệt | CHUNG |
| `forgot-password.html` | Quên mật khẩu | Mô phỏng yêu cầu khôi phục và thông báo kết quả | CHUNG |
| `profile.html` | Hồ sơ cá nhân | Xem/sửa thông tin, kiểm tra biểu mẫu | TAI |
| `settings.html` | Cài đặt | Lưu tùy chọn giao diện và thông báo | TAI |
| `notifications.html` | Thông báo | Xem, đánh dấu đã đọc, trạng thái rỗng | CHINH |
| `403.html` | Không có quyền | Giải thích và điều hướng về trang phù hợp | TAI |
| `404.html` | Không tìm thấy | Hướng dẫn quay lại trang chủ | TAI |

Danh sách hiện có **24 màn hình dự kiến**, gồm 16 màn hình theo vai trò và 8 màn hình dùng chung bổ sung. Mỗi màn hình thực tế được duyệt cần một video OBS riêng.

## 4. Truyền đạt kiến thức trực quan

| Hình thức | Trang áp dụng | Tương tác và giá trị học tập |
| --- | --- | --- |
| Đồ thị hàm số động bằng Canvas/SVG | `lesson-view.html`, `gallery.html` | Thay hàm số/tham số, quan sát đường cong, tiếp tuyến và miền diện tích |
| Lời giải từng bước | `practice.html` | Tiến/lùi từng bước, tô nổi bước hiện tại, giải thích lập luận |
| Flashcard công thức và câu đố | `flashcards.html` | Lật hai mặt thẻ, xem ví dụ và tự kiểm tra kiến thức |
| Mô phỏng đạo hàm/tích phân | `lesson-view.html` | Điều chỉnh a, b, Δx; quan sát hệ số góc và tổng Riemann hội tụ |

Ba hình thức đầu là yêu cầu tối thiểu. Mô phỏng hình học bổ sung chiều sâu cho bài học tương tác.

## 5. Công nghệ và dữ liệu dự kiến

| Thành phần | Lựa chọn |
| --- | --- |
| Giao diện | HTML5, CSS3; có thể dùng Bootstrap nếu nhóm thống nhất |
| Tương tác | JavaScript, DOM, sự kiện và Fetch API |
| Đồ thị | Canvas hoặc SVG |
| Dữ liệu | `db.json` kết hợp JSON Server hoặc lớp mock dùng LocalStorage |
| Thiết kế | Figma/Canva: sơ đồ trang, wireframe, mockup desktop/mobile |
| Quản lý mã nguồn | Git/GitHub, nhánh tính năng, Pull Request và review |
| Quản lý công việc | Trello/Jira/Notion |
| Minh chứng | OBS Studio |

### Ma trận thực thể và CRUD

| Thực thể | Khóa dữ liệu dự kiến | Thao tác | Ghi chú |
| --- | --- | --- | --- |
| Khóa học | `courses` | C/R/U/Lưu trữ | Giải tích 1/2, học kỳ, trạng thái |
| Chương | `chapters` | C/R/U/Hủy | Thuộc khóa học, có thứ tự hiển thị |
| Bài giảng | `lessons` | C/R/U/Đóng | Thuộc chương, nội dung, đồ thị, nháp/xuất bản |
| Bài tập | `assignments` | C/R/U/Đóng | Thuộc bài giảng, độ khó, hạn nộp |
| Đề kiểm tra | `exams` | C/R/U/Hủy | Danh sách câu hỏi, thời lượng, trạng thái |
| Câu hỏi | `questions` | C/R/U/Lưu trữ | Loại câu hỏi, đáp án, lời giải, chủ đề |
| Bài nộp | `submissions` | C/R/U/Vô hiệu hóa | Người nộp, câu trả lời, điểm, phản hồi, chờ chấm/đã chấm |
| Sinh viên | `students` | C/R/U/Vô hiệu hóa | Hồ sơ, lớp, tiến độ và lịch sử học tập |

Các thực thể bổ sung như `users`, `enrollments`, `notifications`, `settings` hoặc `graphGallery` cần được thống nhất khi thiết kế dữ liệu. Quan hệ tham chiếu dùng các trường như `courseId`, `chapterId`, `lessonId`, `studentId`, `assignmentId` và `examId`.

Mỗi thực thể cốt lõi nên có 5–8 bản ghi mẫu, `id`, `createdAt`, `updatedAt` và đủ trạng thái để demo. Ngày hạn nộp và lịch kiểm tra phải phù hợp thời điểm trình diễn.

> Đăng nhập, phân quyền và khôi phục mật khẩu ở frontend chỉ là mô phỏng phục vụ học tập. Không lưu mật khẩu thật hoặc dữ liệu cá nhân nhạy cảm trong `db.json`/LocalStorage. Câu tự luận cần chờ giảng viên chấm; chỉ phần có đáp án xác định mới trả điểm tự động.

## 6. Cấu trúc thư mục đề xuất

```text
cse122-calculuslab-TLUer/
├── README.md
├── index.html
├── db.json
├── docs/
│   ├── project-proposal.md
│   ├── screen-list.md
│   ├── team-assignment.md
│   └── ai-usage-report.md
├── design/
│   ├── figma-link.txt
│   └── mockups/
├── pages/
│   └── ... các trang trong bảng kiểm kê
├── assets/
│   ├── images/
│   ├── icons/
│   └── data/
├── css/
│   ├── style.css
│   └── responsive.css
└── js/
    ├── main.js
    ├── api.js
    └── modules/
```

Đây là cấu trúc mục tiêu; các tệp ngoài README chưa được tạo ở bước khởi tạo này.

## 7. Hướng dẫn chạy dự kiến

**Hiện chưa có mã nguồn để chạy ứng dụng.** Sau khi có HTML/CSS/JS và dữ liệu mẫu, nhóm có thể sử dụng một trong hai phương án sau.

### Phương án A: LocalStorage

1. Mở thư mục dự án trong Visual Studio Code.
2. Chạy `index.html` bằng extension Live Server.
3. Lớp mock API đọc dữ liệu khởi tạo từ `db.json` và lưu thay đổi vào LocalStorage.
4. Truy cập các trang bằng thanh điều hướng; dùng tài khoản demo sau khi nhóm tạo dữ liệu tài khoản.

LocalStorage lưu riêng theo trình duyệt và origin; dữ liệu thay đổi không tự ghi ngược vào `db.json`. Nhóm cần bổ sung thao tác khôi phục dữ liệu mẫu để thuận tiện demo.

### Phương án B: JSON Server

Cần cài Node.js/npm và tạo `db.json` hợp lệ. Để dùng cú pháp minh họa dưới đây, ghim JSON Server phiên bản `0.17.4`:

```bash
npm install --save-dev json-server@0.17.4
npx json-server --watch db.json --port 3000
```

Sau đó chạy frontend bằng Live Server và cấu hình địa chỉ mock API trong `js/api.js` thành `http://localhost:3000`. Ví dụ tài nguyên: `/courses`, `/chapters`, `/lessons`, `/questions`, `/submissions`.

Khi chọn phương án này, commit `package.json` và tệp khóa phụ thuộc; các thành viên còn lại cài bằng `npm ci`. Không mở trang trực tiếp qua `file://` khi sử dụng Fetch API đọc JSON.

Liên kết demo, tài khoản demo và lệnh chạy chính thức sẽ được bổ sung sau khi nhóm chốt phương án triển khai.

## 8. Trạng thái giao diện và chất lượng

Từng màn hình cần thể hiện trạng thái phù hợp với nghiệp vụ:

- Đang tải, rỗng, thành công và lỗi; có hướng dẫn hoặc nút thử lại khi cần.
- Vô hiệu hóa khi thao tác chưa hợp lệ hoặc tài khoản không hoạt động.
- Đang chờ, bị từ chối, hoàn thành, đã hủy/lưu trữ theo loại dữ liệu.
- Biểu mẫu có nhãn, trường bắt buộc, thông báo lỗi rõ ràng và ngăn gửi dữ liệu sai.
- Điều hướng nhất quán, trạng thái trang hiện tại và kiểm soát truy cập mô phỏng theo vai trò.
- Responsive trên điện thoại, máy tính bảng và desktop; bảng/đồ thị không làm tràn bố cục.
- Hỗ trợ bàn phím, focus rõ ràng, độ tương phản phù hợp; đồ thị có mô tả hoặc dữ liệu chữ thay thế.

### Định nghĩa hoàn thành một màn hình

- [ ] Đã duyệt màn hình trong bảng kiểm kê và có mockup Figma/Canva.
- [ ] HTML ngữ nghĩa, CSS hoàn chỉnh, responsive.
- [ ] JavaScript có tương tác nghiệp vụ và validation phù hợp.
- [ ] Dữ liệu JSON/mock API, thao tác CRUD hoặc trạng thái theo yêu cầu.
- [ ] Xử lý tải/rỗng/lỗi và các trạng thái nghiệp vụ liên quan.
- [ ] Kiểm tra khả năng tiếp cận cơ bản và các liên kết điều hướng.
- [ ] Kiểm thử luồng chính, dữ liệu sai và thao tác khi tải/lưu thất bại.
- [ ] Pull Request đã được review và merge vào `dev`.
- [ ] Có video OBS giải thích, sửa trực tiếp và chứng minh làm lại được.
- [ ] README, bảng kiểm kê và liên kết minh chứng đã cập nhật.

### Kiểm thử tích hợp cần thực hiện

1. Kiểm tra toàn bộ hành trình của từng vai trò, bao gồm dữ liệu từ lúc tạo đến lúc nhận kết quả.
2. Kiểm tra tìm kiếm/bộ lọc, validation, lưu và đọc lại dữ liệu sau khi tải lại trang.
3. Kiểm tra đồng hồ bài thi, ngăn nộp trùng và phân biệt chờ chấm với đã chấm.
4. Kiểm tra số liệu tiến độ, điểm và thống kê khớp dữ liệu bài nộp.
5. Kiểm tra đồ thị, nút tiến/lùi lời giải và flashcard bằng chuột/bàn phím.
6. Kiểm tra trên nhiều kích thước màn hình và các trình duyệt nhóm hỗ trợ.

## 9. Phân công nhóm

| Mã vai trò | Họ và tên | Phạm vi chính | Trách nhiệm chéo |
| --- | --- | --- | --- |
| **SV1** | **PHAM BA CHUNG** | Khách và Sinh viên | Một phần trang dùng chung, responsive |
| **SV2** | **NGUYEN PHUONG CHINH** | Giảng viên | JavaScript, dữ liệu/mock API, review PR |
| **SV3** | **NGUYEN VAN TAI** | Quản trị viên | Tích hợp bố cục, điều hướng, dashboard, phát hành |

Cả ba thành viên cùng chịu trách nhiệm về hệ thống thiết kế, khả năng tiếp cận, tương tác, responsive, tích hợp và chất lượng. Mỗi sinh viên phải tự hoàn thành ít nhất một luồng end-to-end với đủ **mockup → HTML → CSS → JavaScript → dữ liệu → responsive → nhánh Git → commit → PR → video OBS**.

## 10. Quy trình Git và quản lý công việc

Nhánh dự kiến:

- `main`: phiên bản ổn định để trình diễn/phát hành.
- `dev`: tích hợp và kiểm thử chung.
- `feature/<task-id>-<mo-ta>`: triển khai từng nhiệm vụ.

Quy trình: **Task → Branch → Code → Commit → Push → PR → Review → Merge dev → Test → Merge main.**

Ví dụ thông điệp commit:

```text
feat: thêm mô phỏng tiếp tuyến trong bài học đạo hàm
fix: kiểm tra thời hạn trước khi nộp bài
style: điều chỉnh bảng điểm trên màn hình nhỏ
refactor: tách lớp gọi mock API
docs: cập nhật bảng kiểm kê màn hình
```

Không dùng thông điệp chung chung như `update`, `done`, `final`, `fix code` và không tạo commit rỗng nội dung để tăng số lượng.

Board Trello/Jira/Notion sử dụng các cột: **TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH**. Mỗi task có mã, tệp/màn hình, người phụ trách, deadline, nhánh, link PR/commit và video OBS.

Các nhóm công việc: mockup, HTML, responsive CSS, tương tác JavaScript, mock API, kiểm thử, OBS và tài liệu; AI chỉ thêm khi nhóm chọn mở rộng.

## 11. Thiết kế và minh chứng OBS

Trước khi code cần có sơ đồ trang, luồng người dùng, bảng kiểm kê, wireframe, mockup desktop/mobile, hướng dẫn thành phần và thiết kế trạng thái tải/rỗng/lỗi.

**Mỗi giao diện thực tế đã duyệt = một video OBS giảng giải**, bao gồm:

1. Khuôn mặt và giọng nói của sinh viên thực hiện.
2. Mockup Figma/Canva và lý do lựa chọn thiết kế.
3. Đúng tệp HTML/CSS/JS của màn hình.
4. Giải thích bố cục, tương tác, dữ liệu và logic nghiệp vụ; làm rõ code Canvas hoặc luồng làm bài/chấm điểm nếu có.
5. Thực hiện một thay đổi nhỏ tại chỗ, chạy lại và kiểm chứng.
6. Commit thay đổi, giải thích task/nhánh/commit liên quan.
7. Làm lại thao tác theo yêu cầu của giảng viên hoặc nhóm.

Tên video: `CHUNG-01-screen-name.mp4`, `CHINH-01-screen-name.mp4`, `TAI-01-screen-name.mp4`.

Nhóm cần chuẩn bị khả năng sửa trong 5–10 phút khi bảo vệ: thêm bộ lọc, đổi bảng sang card, thêm trường và validation, xử lý API rỗng hoặc điều chỉnh responsive.

## 12. AI tùy chọn và khai báo sử dụng

Chỉ cân nhắc sau khi hoàn thành phần cốt lõi:

- Trợ lý giải bài từng bước.
- Gợi ý câu hỏi và sinh đề theo chủ đề/độ khó.
- Gợi ý chấm tự luận và nhận xét để giảng viên duyệt.

Mỗi tính năng AI cần luồng **Nhập → Kiểm tra → Xử lý → Kết quả → Giải thích → Chấp nhận/Sửa/Từ chối → Lưu**. Khi thiếu dữ liệu, không chắc chắn hoặc lỗi, phải cho phép chỉnh sửa, thử lại, bỏ qua, báo cáo hoặc dùng thủ công.

Trong `docs/ai-usage-report.md`, ghi rõ công cụ, prompt chính, phần AI sinh, phần tự chỉnh sửa, lỗi gặp phải, cách kiểm chứng, điều học được và tính năng nào là mock/thật. Không nộp nội dung chưa hiểu hoặc chưa kiểm chứng.

**Khai báo ở bước khởi tạo:** README này được soạn với sự hỗ trợ của OpenAI Codex từ đề bài do người dùng cung cấp. Nhóm cần rà soát, điều chỉnh theo triển khai thực tế và đưa thông tin này vào báo cáo sử dụng AI khi tạo báo cáo.

## 13. Tiến độ và tiêu chí nghiệm thu

- [x] Khởi tạo README mô tả đề tài và phạm vi dự kiến.
- [ ] Chốt thành viên, bảng kiểm kê và phân công chi tiết.
- [ ] Hoàn thành thiết kế Figma/Canva trước khi viết mã.
- [ ] Xây dựng dữ liệu mẫu và lớp mock API.
- [ ] Triển khai đủ màn hình, điều hướng và hành trình theo vai trò.
- [ ] Hoàn thành ba hình thức học trực quan bắt buộc.
- [ ] Hoàn thành CRUD, tìm kiếm, bộ lọc, validation và trạng thái.
- [ ] Kiểm thử responsive, khả năng tiếp cận và luồng tích hợp.
- [ ] Hoàn thiện minh chứng Git/PR, board và video cho từng màn hình.
- [ ] Hoàn thiện báo cáo AI, hướng dẫn chạy và thông tin demo.
- [ ] Mỗi thành viên giải thích và làm lại được phần phụ trách.

Chuỗi minh chứng khi nghiệm thu: **Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Mockup → Công việc → Nhánh → Commit → PR → Video OBS → Làm lại được → Sản phẩm.**

### Thang điểm tham khảo từ đề bài

| Tiêu chí | Tỷ trọng |
| --- | --- |
| Đầy đủ nghiệp vụ và chất lượng frontend | 30% |
| Truyền đạt kiến thức trực quan | 25% |
| Video OBS và khả năng làm lại khi bảo vệ | 30% |
| Git/GitHub, board công việc và khai báo AI | 15% |

Thang điểm có thể được giảng viên điều chỉnh theo học kỳ.

## 14. Liên kết dự án

| Hạng mục | Tình trạng |
| --- | --- |
| GitHub | Chưa bổ sung liên kết kho từ xa |
| Website demo | Chưa triển khai |
| Figma/Canva | [CalculusLab — CSE122 (Figma)](https://www.figma.com/design/5BXT77TaozMsCn3yjxPcMJ) |
| Trello/Jira/Notion | Chưa bổ sung |
| Thư mục video OBS | Chưa bổ sung |

Nhóm cập nhật README theo kết quả thực tế sau mỗi mốc tích hợp, kèm liên kết và minh chứng tương ứng.

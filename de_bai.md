# Đề bài tập lớn – CalculusLab

**Học phần:** PHÁT TRIỂN ỨNG DỤNG WEB CƠ BẢN – CSE122
**Nhóm thực hiện:** 3 sinh viên
**Loại sản phẩm:** Sản phẩm Web Frontend (nguyên mẫu) có nhiều vai trò, CRUD, responsive, tương tác JavaScript; AI là tùy chọn nâng cao
**CSDL:** Xây dựng qua mock API (JSON Server / MockAPI / LocalStorage)

> **Nguyên tắc minh chứng:** Mỗi giao diện thực tế đã được duyệt trong bảng kiểm kê màn hình = 1 video OBS giảng giải, trong đó sinh viên phải giải mã và làm lại được những gì đã dựng.

---

## 01. Lĩnh vực

Giáo dục đại học / Giảng dạy Toán cao cấp (Giải tích 1–2)

## 02. Tóm tắt sản phẩm

**CalculusLab** – Hệ thống hỗ trợ giảng dạy và học tập môn Toán cao cấp giúp giảng viên dựng học liệu trực quan và giúp sinh viên tiếp thu dễ hiểu, sinh động. Sản phẩm tập trung phát triển frontend nhiều trang, nhiều vai trò, dữ liệu qua mock API.

## 03. Ngữ cảnh

Toán cao cấp (Giải tích 1–2) là môn nền tảng cho sinh viên kỹ thuật, kinh tế và khoa học tự nhiên. Giảng viên thường giảng lý thuyết trên bảng kèm slide, sinh viên khó hình dung được ý nghĩa hình học của giới hạn, đạo hàm, tích phân và chuỗi. Bài tập phân bố qua giấy hoặc file rời rạc, thiếu kênh học lại, ôn tập từng bước và đo tiến độ theo từng sinh viên.

## 04. Phát biểu vấn đề

- **P1.** Sinh viên khó hình dung mặt hình học của các khái niệm Giải tích (giới hạn, tiếp tuyến, diện tích dưới đường cong, độ cong của chuỗi).
- **P2.** Học liệu (bài giảng, bài tập, đề kiểm tra) nằm rải rác ở nhiều file, khó tìm, khó theo dõi tiến độ học của từng sinh viên.
- **P3.** Giảng viên tốn nhiều thời gian chấm bài, phản hồi chậm, khó phát hiện sớm sinh viên yếu về đạo hàm/tích phân.
- **P4.** Sinh viên thiếu kênh ôn tập từng bước (bài giải chi tiết) và thiếu sân chơi trực quan để kiểm tra nhanh, dẫn đến học vẹt công thức.

## 05. Mục tiêu

- **O1.** Biến bài toán dạy–học Giải tích thành một sản phẩm Frontend có hành trình người dùng rõ ràng, demo trực tiếp được.
- **O2.** Cung cấp đầy đủ giao diện cho từng vai trò: Khách, Sinh viên, Giảng viên, Quản trị viên.
- **O3.** Thể hiện CRUD/trạng thái nghiệp vụ đặc thù: chương, bài giảng, bài tập, đề kiểm tra, nộp bài, chấm điểm, gallery đồ thị.
- **O4.** Dùng JavaScript/DOM vẽ đồ thị hàm số trên Canvas/SVG, tìm kiếm, lọc, kiểm tra hợp lệ biểu mẫu, thẻ và trạng thái tải/rỗng/lỗi.
- **O5.** Xây dựng dữ liệu bằng mock API (JSON Server / MockAPI / LocalStorage).
- **O6.** Thiết kế ít nhất 3 cách truyền đạt kiến thức trực quan (mục 11) đặc thù môn Giải tích.
- **O7.** *(Tùy chọn)* Bổ sung AI hỗ trợ sinh đề, giải thích bước giải và chấm tự luận khi nhóm có hứng thú.

## 06. Các vai trò

| Vai trò | Trách nhiệm chính |
|---|---|
| Khách | Xem công khai: giới thiệu khóa học, bài giảng mẫu, gallery đồ thị minh họa |
| Sinh viên | Học bài, xem bài giảng tương tác, làm bài tập/đề, nộp bài, xem điểm và tiến độ |
| Giảng viên | Dựng học liệu, đưa bài tập/đề kiểm tra, chấm bài, phản hồi sinh viên |
| Quản trị viên | Quản lý tài khoản, chương/khóa học, cấu hình hệ thống, báo cáo thống kê |

## 07. Hành trình người dùng tổng quát

```
Khám phá / đăng nhập
↓
Thực hiện nghiệp vụ chính theo vai trò
↓
Xem trạng thái / dữ liệu / phản hồi
↓
(Tùy chọn) AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung
↓
Người dùng Chấp nhận / Sửa / Từ chối / Lưu
↓
Vai trò vận hành duyệt / xử lý
↓
Bảng điều khiển / báo cáo / hoàn tất
```

### § NGUYÊN TẮC PHẠM VI – BẮT BUỘC ÁP DỤNG

> "3 giao diện/vai trò" là ngưỡng tối thiểu chống làm ít, **KHÔNG** phải mục tiêu. Phải xây dựng toàn bộ màn hình cần thiết để nghiệp vụ chạy từ đầu đến cuối. Tiêu chí: **ĐỘ ĐẦY ĐỦ CỦA NGHIỆP VỤ > SỐ LƯỢNG GIAO DIỆN.**

### Bảng kiểm kê màn hình bắt buộc trước khi viết mã

| Vai trò | Mục tiêu | Nhiệm vụ | Màn hình | Tệp | CRUD/Trạng thái | Người phụ trách |
|---|---|---|---|---|---|---|
| Khách | Giới thiệu khóa học | Xem bài giảng & gallery đồ thị công khai | Trang chủ | index.html | R | SV1 |
| Khách | Biết thông tin khóa & tạo tài khoản | Xem danh sách khóa, đăng ký | Trang khóa học | courses.html | R/C | SV1 |
| Khách | Xem học liệu mẫu | Duyệt gallery đồ thị, bài mẫu | Gallery công khai | gallery.html | R | SV1 |
| Sinh viên | Học bài trực quan | Xem bài giảng tương tác kèm đồ thị | Học bài | lesson-view.html | R | SV1 |
| Sinh viên | Luyện tập có lời giải | Làm bài tập trắc nghiệm/tự luận từng bước | Làm bài tập | practice.html | R/C/U | SV1 |
| Sinh viên | Kiểm tra kiến thức | Làm đề kiểm tra đúng giờ | Làm đề kiểm tra | exam-taking.html | R/C | SV1 |
| Sinh viên | Theo dõi tiến độ | Xem điểm, lịch sử, biểu đồ tiến độ | Bảng điểm của tôi | my-progress.html | R | SV1 |
| Giảng viên | Dựng học liệu | Soạn bài giảng có đồ thị | Soạn bài giảng | lesson-editor.html | C/R/U/D | SV2 |
| Giảng viên | Giao bài/đề | Quản lý bài tập, đề kiểm tra | Quản lý bài tập & đề | assignment-manager.html | C/R/U/D | SV2 |
| Giảng viên | Chấm & phản hồi | Chấm bài, nhận xét, cảnh báo sinh viên yếu | Chấm bài | grading.html | R/U | SV2 |
| Giảng viên | Xem thống kê lớp | Xem biểu đồ điểm, độ khó câu hỏi | Thống kê lớp học | class-stats.html | R | SV2 |
| Quản trị viên | Quản lý tài khoản | Duyệt/hủy tài khoản người dùng | Quản lý tài khoản | admin-users.html | C/R/U/D | SV3 |
| Quản trị viên | Quản lý khóa/chương | Tạo khóa, sắp xếp chương trình | Quản lý khóa học | admin-courses.html | C/R/U/D | SV3 |
| Quản trị viên | Cấu hình & báo cáo | Cấu hình hệ thống, xem báo cáo tổng | Bảng điều khiển admin | admin-dashboard.html | R/U | SV3 |

### Bao phủ trạng thái bắt buộc

Đang tải; Rỗng; Thành công; Lỗi; Vô hiệu hóa; Đang chờ; Bị từ chối; Hoàn thành; Đã hủy/Lưu trữ khi phù hợp.

### Màn hình dùng chung

`index.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` (xem xét trong bảng kiểm kê).

### Định nghĩa hoàn thành mỗi màn hình

- [ ] Bản mô phỏng Figma/Canva
- [ ] HTML ngữ nghĩa
- [ ] CSS hoàn chỉnh + Responsive
- [ ] Tương tác JavaScript
- [ ] Kiểm tra hợp lệ biểu mẫu
- [ ] Dữ liệu mock API / JSON
- [ ] Trạng thái rỗng + tải/lỗi khi hợp lý
- [ ] Khả năng tiếp cận cơ bản
- [ ] PR đã review, merge dev
- [ ] Video OBS giảng giải + chứng minh "làm lại được"
- [ ] README / bảng kiểm kê cập nhật

### Lát cắt dọc bắt buộc cho từng sinh viên

> Bản mô phỏng → HTML → CSS → JavaScript → Dữ liệu → Responsive → Nhánh Git → Commit → PR → Video OBS giảng giải

Mỗi sinh viên phải tự hoàn thành ít nhất một luồng end-to-end và giảng giải được nó.

### (Tùy chọn) Trải nghiệm khi AI thất bại

Nếu nhóm làm AI, mỗi AI feature cần có trạng thái **không đủ dữ liệu / không chắc chắn / lỗi**, kèm thao tác **Chỉnh sửa / Thử lại / Bỏ qua / Báo cáo / Dùng thủ công**.

### Bảo vệ / Chỉnh sửa ngẫu nhiên

Giảng viên có thể yêu cầu thay đổi nhỏ 5–10 phút (thêm filter, đổi table thành card, thêm field + validation, xử lý API rỗng, đổi responsive, thêm trạng thái). Mục tiêu: kiểm tra khả năng làm lại và hiểu sản phẩm.

## 08. Danh sách giao diện nền tảng bắt buộc (khởi tạo bảng kiểm kê)

### Khách → 3 màn hình

| # | Tệp | Giao diện | CRUD | Chức năng chính |
|---|---|---|---|---|
| 1 | index.html | Trang chủ giới thiệu | R | Giới thiệu khóa, bài giảng mẫu, CTA đăng ký |
| 2 | courses.html | Danh sách khóa học | R | Xem khóa, lọc theo học kỳ, xem syllabus |
| 3 | gallery.html | Gallery đồ thị công khai | R | Xem đồ thị minh họa hàm số, phóng to, tooltip |

### Sinh viên → 5 màn hình

| # | Tệp | Giao diện | CRUD | Chức năng chính |
|---|---|---|---|---|
| 1 | lesson-view.html | Học bài tương tác | R | Xem bài giảng kèm đồ thị động, đánh dấu bài đã học |
| 2 | practice.html | Làm bài tập | R/C | Làm trắc nghiệm/tự luận, xem lời giải từng bước |
| 3 | exam-taking.html | Làm đề kiểm tra | R/C | Làm đề đúng giờ, nộp bài, xem kết quả ngay |
| 4 | my-progress.html | Bảng điểm & tiến độ | R | Xem điểm, lịch sử, biểu đồ tiến độ học |
| 5 | flashcards.html | Thẻ công thức/từ khóa | R | Ôn tập công thức Giải tích dạng flashcard |

### Giảng viên → 5 màn hình

| # | Tệp | Giao diện | CRUD | Chức năng chính |
|---|---|---|---|---|
| 1 | lesson-editor.html | Soạn bài giảng | C/R/U/D | Soạn bài giảng, nhúng đồ thị, xuất bản |
| 2 | assignment-manager.html | Quản lý bài tập & đề | C/R/U/D | Tạo/sửa/xóa bài tập, ngân hàng đề |
| 3 | grading.html | Chấm bài | R/U | Chấm tự luận, nhận xét, phản hồi từng sinh viên |
| 4 | class-stats.html | Thống kê lớp | R | Xem điểm, độ khó câu hỏi, sinh viên yếu |
| 5 | question-bank.html | Ngân hàng câu hỏi | C/R/U/D | Quản lý câu hỏi trắc nghiệm/tự luận, gán độ khó |

### Quản trị viên → 3 màn hình

| # | Tệp | Giao diện | CRUD | Chức năng chính |
|---|---|---|---|---|
| 1 | admin-users.html | Quản lý tài khoản | C/R/U/D | Duyệt/hủy tài khoản, gán vai trò |
| 2 | admin-courses.html | Quản lý khóa/chương | C/R/U/D | Tạo khóa, sắp xếp chương, bài giảng |
| 3 | admin-dashboard.html | Bảng điều khiển | R/U | Báo cáo tổng, số người dùng, bài giảng hoạt động |

## 09. Chuẩn chi tiết cho TỪNG giao diện đã duyệt

Mỗi màn hình phải có: tệp HTML đúng tên; điều hướng nhất quán; nội dung chính (card/list/table/form/dashboard/mô phỏng học liệu); trạng thái tải/rỗng/lỗi; responsive; tương tác JS có ý nghĩa; kiểm tra hợp lệ; dữ liệu mock API; (nếu có) giao diện AI **Nhập → Xử lý → Kết quả → Giải thích → Người dùng kiểm soát**.

### Quy tắc CRUD

C=Tạo, R=Đọc, U=Sửa, D=Xóa; với dữ liệu nghiệp vụ thay Xóa bằng Hủy / Lưu trữ / Vô hiệu hóa / Đóng khi hợp lý.

## 10. Ma trận thực thể & CRUD gợi ý

| Thực thể | Tạo | Đọc | Sửa | Xóa/Lưu trữ | Ghi chú |
|---|---|---|---|---|---|
| Khóa học | C | R | U | Lưu trữ | Chương trình Giải tích 1/2, học kỳ |
| Chương | C | R | U | Hủy | Gồm bài giảng, bài tập |
| Bài giảng | C | R | U | Đóng | Có đồ thị nhúng, trạng thái nháp/xuất bản |
| Bài tập | C | R | U | Đóng | Trắc nghiệm/tự luận, độ khó |
| Đề kiểm tra | C | R | U | Hủy | Gồm nhiều câu hỏi, thời gian làm bài |
| Câu hỏi | C | R | U | Lưu trữ | Thuộc ngân hàng câu hỏi |
| Bài nộp | C | R | U | Vô hiệu hóa | Kết quả, điểm, trạng thái chờ chấm |
| Sinh viên | C | R | U | Vô hiệu hóa | Hồ sơ, tiến độ, lịch sử làm bài |

## 11. KĨ NĂNG TRUYỀN ĐẠT KIẾN THỨC (ĐIỂM NHẤN SÁNG TẠO)

Đây là mục quan trọng mới của bộ đề tài: bên cạnh CRUD thông thường, sản phẩm phải thể hiện cách truyền đạt kiến thức trực quan, sinh động, dễ hiểu cho môn học đó.

1. **Biểu đồ đồ thị hàm số động (Canvas/SVG)** – áp dụng trên `lesson-view.html` và `gallery.html`. Vẽ y=f(x), tiếp tuyến, đường cong và miền tích phân; người học thay hàm số, kéo trục để quan sát, giúp hiểu trực giác giới hạn, đạo hàm và diện tích dưới đường cong.
2. **Lời giải từng bước có điều khiển tiến/lùi** – áp dụng trên `practice.html`. Mỗi bài tự luận được tách thành các bước lập luận (tính đạo hàm, đặt biến, tích phân từng phần...), người học bấm Next/Prev từng bước và có highlight tại bước đang xem.
3. **Flashcard công thức & trắc nghiệm nhanh** – áp dụng trên `flashcards.html`. Thẻ hai mặt (mặt trước công thức/khái niệm, mặt sau công thức đầy đủ + ví dụ), kèm câu đố nhanh để ôn tập cuối kỳ.
4. **Mô phỏng ý nghĩa hình học của đạo hàm/tích phân** – áp dụng trên `lesson-view.html`. Bảng điều khiển trượt cho a, b, Δx để sinh viên thấy cách đạo hàm là hệ số góc tiếp tuyến và giới hạn của tổng Riemann hội tụ về tích phân.

## 12. (TÙY CHỌN NÂNG CAO) Ý TƯỞNG AI – Không bắt buộc

AI không bắt buộc. Đây là các ý tưởng để nhóm có hứng thú mở rộng sau khi làm xong phần cốt lõi. Nếu làm, vẫn cần trải nghiệm AI đầy đủ.

- **AI-1 – Trợ lý giải bài từng bước.** Sinh viên nhập bài toán đạo hàm/tích phân, hệ thống sinh lời giải từng bước. Người dùng: sinh viên. Giá trị: tự ôn tập không cần chờ giảng viên. Cách mô phỏng: JSON giả lập / JS theo quy tắc / API LLM tùy chọn.
- **AI-2 – Sinh đề & gợi ý câu hỏi theo độ khó.** Giảng viên chọn chủ đề và độ khó, hệ thống gợi ý câu hỏi và tự sinh đề kiểm tra mới. Người dùng: giảng viên. Cách mô phỏng: JS theo quy tắc từ ngân hàng câu hỏi.
- **AI-3 – Chấm tự luận & phản hồi.** Hệ thống chấm bài tự luận dựa trên đáp án, gợi ý nhận xét và mức độ hiểu của sinh viên. Người dùng: giảng viên. Cách mô phỏng: JSON giả lập / API LLM tùy chọn.

### Nguyên tắc trải nghiệm AI (nếu có)

> Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save

## 13. Dữ liệu giả lập / API

Dùng JSON Server / MockAPI / LocalStorage với file `db.json` ở thư mục gốc gồm các thực thể: khóa học, chương, bài giảng, bài tập, đề kiểm tra, câu hỏi, bài nộp, sinh viên. Trích `db.json` gợi ý:

```json
{
  "courses": [
    { "id": 1, "title": "Giải tích 1", "semester": "HKI", "status": "active" },
    { "id": 2, "title": "Giải tích 2", "semester": "HKII", "status": "active" }
  ],
  "lessons": [
    { "id": 1, "courseId": 1, "title": "Giới hạn hàm số", "status": "published", "hasGraph": true },
    { "id": 2, "courseId": 1, "title": "Đạo hàm và tiếp tuyến", "status": "draft", "hasGraph": true }
  ],
  "assignments": [
    { "id": 1, "lessonId": 1, "title": "Bài tập giới hạn", "difficulty": "trung_binh", "dueDate": "2025-01-10" }
  ],
  "questions": [
    { "id": 1, "type": "trac_nghiem", "content": "lim x→2 (x²−4)/(x−2)", "answer": "4", "difficulty": "de" }
  ],
  "submissions": [
    { "id": 1, "studentId": 10, "assignmentId": 1, "score": 8.5, "status": "graded" }
  ]
}
```

## 14. GỢI Ý PROMPT CHO SINH VIÊN (dùng AI hiệu quả)

Mục này khuyến khích sinh viên dùng AI có trách nhiệm như một công cụ học, không phải để làm hộ. Trước khi dùng hãy nắm logic; mọi kết quả AI phải kiểm chứng, sửa và giải thích lại được.

### Cách dùng AI hiệu quả

- Viết prompt rõ ngữ cảnh, vai trò, yêu cầu cụ thể, giới hạn phạm vi.
- Hai vòng lặp: (a) tạo bản nháp → (b) yêu cầu AI giải thích / gợi ý cải thiện.
- Luôn kiểm chứng bằng cách chạy thử và giảng giải lại bằng lời của mình.

**Mẫu prompt 1 – Dựng học liệu/bài giảng**
> Tôi là SV môn CSE122 đang làm BTL về môn Toán cao cấp (CalculusLab). Hãy giúp tôi...
> + dựng bài giảng tương tác về đạo hàm có đồ thị hàm số và tiếp tuyến
> + vai trò người xem: sinh viên đại học
> + yêu cầu trực quan: đồ thị động trên Canvas, giải thích từng bước tính đạo hàm
> + Hãy giải thích logic sau khi sinh để tôi hiểu.

**Mẫu prompt 2 – Tạo mock data / db.json**
> Tạo file db.json (JSON Server) cho hệ thống CalculusLab, gồm các entity: courses, lessons, assignments, exams, questions, submissions, students, mỗi entity 5–8 bản ghi mẫu theo nội dung Giải tích 1, có id, timestamps, và trường phù hợp nghiệp vụ. Xuất dạng JSON hợp lệ.

**Mẫu prompt 3 – Học và kiểm chứng (tránh làm hộ)**
> Đừng viết toàn bộ. Hãy là mentor hướng dẫn tôi từng bước xây màn hình vẽ đồ thị bằng Canvas: hỏi tôi cần gì, và sau mỗi đoạn code hãy giải thích vì sao làm vậy, rồi ra một bài tập nhỏ để tôi tự làm lại.

### Tránh lạm dụng AI

- Không nộp kết quả AI chưa hiểu.
- Phải khai báo trong `docs/ai-usage-report.md`: công cụ, prompt chính, phần AI sinh, phần tự sửa, cách kiểm chứng, điều học được.

## 15. Phân công nhóm 3 sinh viên

- **SV1** – Phụ trách: Khách + Sinh viên. Trách nhiệm chéo: một phần giao diện dùng chung, responsive.
- **SV2** – Phụ trách: Giảng viên. Trách nhiệm chéo: JavaScript / dữ liệu / mock API; review PR.
- **SV3** – Phụ trách: Quản trị viên + tích hợp bố cục, điều hướng, dashboard. Trách nhiệm chéo: nhất quán toàn dự án, phát hành.

**Trách nhiệm chéo bắt buộc:**

- Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận;
- JavaScript / Dữ liệu / Tương tác;
- Responsive / Tích hợp / Phát hành / Đảm bảo chất lượng.

Mỗi sinh viên đều phải có HTML + CSS + JavaScript + Git + video OBS giảng giải + có phần "làm lại được".

## 16. Kho mã nguồn GitHub

- Repo gợi ý: `cse122-calculuslab-teamXX`.
- Nhánh: `main` / `dev` / `feature/...`.
- Quy trình: task → branch → code → commit → push → PR → review → merge dev → test → merge main.
- Mẫu commit (Conventional Commit): `feat:`, `fix:`, `style:`, `refactor:`, `docs:`.
- Không chấp nhận commit `update` / `done` / `final` / `fix code`; không spam commit.

## 17. Bảng công việc Trello / Jira / Notion

Board: **TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH.** Mỗi task có mã, tệp/giao diện, người phụ trách, deadline, nhánh, link PR/commit, link video OBS.

Task mẫu: TASK-01 mockup, TASK-02 HTML role 1, TASK-03 responsive CSS, TASK-04 JS tương tác, TASK-05 mock API, TASK-06 (tùy chọn) AI, TASK-07 kiểm thử đa trình duyệt, TASK-08 OBS + README.

## 18. Video OBS giảng giải – Minh chứng chính

Mỗi trang giao diện thực tế đã duyệt = 1 video OBS giảng giải.

**Video bắt buộc có:**

- Khuôn mặt + giọng sinh viên giải thích.
- Mở mockup Figma/Canva và nói vì sao thiết kế như vậy.
- Mở đúng tệp HTML/CSS/JS.
- Giải thích layout + logic nghiệp vụ + ý nghĩa từng phần UI (đặc biệt code vẽ đồ thị Canvas, luồng làm bài & chấm điểm).
- Thực hiện một thay đổi nhỏ tại chỗ (đổi style, thêm filter, thêm field...) rồi chạy lại chứng minh.
- Commit thay đổi lên GitHub nói rõ task/nhánh/commit.
- Làm lại một thao tác mà giảng viên hoặc nhóm yêu cầu (minh chứng "hiểu và làm lại được").

**Quy tắc đặt tên:**

```
SV1-01-screen-name.mp4
SV2-01-screen-name.mp4
SV3-01-screen-name.mp4
```

## 19. Figma / Canva

Trước khi code: sơ đồ trang, luồng người dùng, bảng kiểm kê màn hình, wireframe, mockup desktop, bản responsive, hướng dẫn thành phần tối thiểu, trạng thái tải/rỗng/lỗi.

## 20. Cấu trúc kho mã nguồn gợi ý

```
project-root/
├── README.md
├── docs/ (project-proposal, screen-list, team-assignment, ai-usage-report)
├── design/ (figma-link.txt, mockups/)
├── pages/
├── assets/ (images, icons, data/)
├── css/ (style.css, responsive.css)
├── js/ (main.js, api.js, modules/)
└── db.json  (mock API – JSON Server / MockAPI)
```

## 21. Khai báo công cụ hỗ trợ (AI Usage Disclosure)

Trong `docs/ai-usage-report.md`: công cụ (ChatGPT/Claude/Gemini/Copilot...), prompt chính, phần AI sinh, phần tự chỉnh sửa, lỗi gặp phải, cách kiểm chứng, điều học được, tính năng mock vs thật.

## 22. Phạm vi sản phẩm tối thiểu (MVP)

### BẮT BUỘC PHẢI CÓ

- Đủ vai trò và toàn bộ màn hình theo bảng kiểm kê.
- Navigation xuyên suốt; Responsive; CRUD mô phỏng ý nghĩa; Search/filter/form validation.
- Dữ liệu mock API / JSON.
- Tối thiểu 3 cách truyền đạt kiến thức trực quan (mục 11): đồ thị hàm số động, lời giải từng bước, flashcard công thức.
- Minh chứng Trello + Git (nhánh/PR) + video OBS giảng giải cho từng màn hình.
- Khả năng "làm lại được" khi bị hỏi.

### NÊN CÓ

Biểu đồ/bảng điều khiển; thông báo nổi; trạng thái rỗng/tải/lỗi; component & token dùng lại; chế độ tối/sáng.

### CÓ THÌ TỐT (không bắt buộc)

Ý tưởng AI nâng cao (mục 12); LLM API thật; hoạt ảnh vi mô; PWA; cá nhân hóa.

## 23. Tiêu chí duyệt đề

Đề tài hoàn thành khi giảng viên kiểm tra được chuỗi:

> Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Bản mô phỏng → Công việc → Nhánh → Commit → PR → Video OBS giảng giải → Làm lại được → Sản phẩm

## 24. Đánh giá – Thang điểm gợi ý

| Hạng mục | Tỉ trọng |
|---|---|
| Tính đầy đủ nghiệp vụ + chất lượng frontend | 30% |
| Cách truyền đạt kiến thức trực quan (mục 11) | 25% |
| Video OBS giảng giải + khả năng làm lại khi bảo vệ | 30% |
| Git/GitHub + Trello + AI usage disclosure | 15% |

*(Thang điểm có thể điều chỉnh theo từng kỳ.)*

## 25. Chuẩn đầu ra mong đợi

Sau BTL, sinh viên chứng minh: phân tích vấn đề; chia hệ thống thành vai trò/màn hình; thiết kế UI/UX bằng Figma/Canva; hiện thực HTML semantic; CSS/Bootstrap + responsive; JavaScript DOM/sự kiện/biểu mẫu (đặc biệt vẽ đồ thị Canvas/SVG); JSON/mock API; sáng tạo cách truyền đạt kiến thức; Git/GitHub; teamwork; và giảng giải, làm lại được sản phẩm.

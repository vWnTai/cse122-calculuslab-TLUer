# Hợp đồng dữ liệu (Data Contract) — CalculusLab

> **Trạng thái:** Bản chuẩn hóa khởi tạo từ [README.md](../README.md), [strategy.md](../strategy.md), [giai_tich_1.md](../lessons/giai_tich_1.md) và [giai_tich_2.md](../lessons/giai_tich_2.md).
> **Đầu mối kỹ thuật:** SV2 — **NGUYEN PHUONG CHINH** (`js/services/`, `js/api.js`, `db.json`), SV3 — **NGUYEN VAN TAI** (`users`, `courses`, `chapters`, `settings`), SV1 — **PHAM BA CHUNG** (`lessonProgress`, `flashcards`, `graphGallery`).

---

## 1. Quy ước chung

1. **Lưu trữ & Khởi tạo:**
   - Khóa LocalStorage cho toàn bộ cơ sở dữ liệu: `calculuslab.db.v1`.
   - Khóa LocalStorage cho phiên đăng nhập mô phỏng: `calculuslab.session.v1`.
   - Chỉ nạp dữ liệu khởi tạo từ `db.json` khi `calculuslab.db.v1` chưa tồn tại. Cung cấp nút **Khôi phục dữ liệu mẫu** (có hộp thoại xác nhận) để phục vụ demo.
   - `db.json` tương thích trực tiếp với cả lớp mock LocalStorage lẫn `json-server@0.17.4`.
2. **Định danh (ID):**
   - Toàn bộ ID dùng **chuỗi** (string) có tiền tố rõ ràng: `usr-*`, `std-*`, `crs-*`, `ch-*`, `les-*`, `q-*`, `asg-*`, `exm-*`, `sub-*`, `enr-*`, `prg-*`, `fc-*`, `gal-*`, `ntf-*`, `set-*`.
   - Không so sánh lẫn kiểu số và chuỗi; luôn kiểm tra tham số URL trước khi truy vấn.
3. **Thời gian:**
   - Mọi trường thời gian (`createdAt`, `updatedAt`, `dueAt`, `startAt`, `endAt`, `startedAt`, `expiresAt`, `submittedAt`, `gradedAt`) dùng chuẩn **ISO 8601 có múi giờ `+07:00`** (giờ Việt Nam).
4. **Quy tắc bảo mật mô phỏng:**
   - Không lưu mật khẩu thật hay dữ liệu cá nhân nhạy cảm trong `db.json` / LocalStorage. Tài khoản demo chỉ dùng `demoPasscode` mô phỏng phục vụ biểu mẫu đăng nhập.
5. **Quy tắc đồ thị an toàn:**
   - Không dùng `eval()` cho chuỗi biểu thức người dùng nhập. Đồ thị và mô phỏng tham chiếu theo khóa hàm cố định `presetKey` (ví dụ `x2`, `x3`, `sin`, `cubic`, `riemann-x2`, `polar-rose`, `contour-saddle`, `vector-vortex`).
6. **Quy tắc xóa mềm:**
   - Không xóa cứng bản ghi nghiệp vụ đã phát sinh liên kết; dùng cập nhật `status` (`archived`, `closed`, `cancelled`, `disabled`, `invalidated`).

---

## 2. Giao diện lớp Mock API (`js/api.js`)

```js
await api.list(resource, filters);        // Trả về Array (rỗng => [])
await api.get(resource, id);              // Trả về Object; không thấy => reject { code: 'NOT_FOUND', message }
await api.create(resource, payload);      // Tự sinh id (nếu thiếu), createdAt, updatedAt; trả về Object
await api.update(resource, id, changes);  // Trộn nông (shallow merge), cập nhật updatedAt; trả về Object
await api.resetSeed();                    // Nạp lại dữ liệu gốc từ db.json
```

- **Chế độ kiểm thử trạng thái giao diện:** `api.setMockMode({ latencyMs: 250, forceError: false, forceEmpty: false })` để mọi màn hình kiểm thử được 3 trạng thái **đang tải / rỗng / lỗi** mà không gây lỗi ngẫu nhiên khi demo.
- **Chuẩn lỗi:** Mọi Promise bị từ chối đều trả về `{ code, message }`, với các mã chuẩn: `NOT_FOUND`, `VALIDATION_ERROR`, `FORBIDDEN`, `CONFLICT`, `NETWORK_MOCK_ERROR`.

---

## 3. Quy ước vai trò, trạng thái và tính điểm

### 3.1. Vai trò & Trạng thái

| Thực thể | Trường | Giá trị hợp lệ | Quy tắc nghiệp vụ |
| --- | --- | --- | --- |
| `users` | `role` | `student`, `teacher`, `admin` | Khách là trạng thái chưa đăng nhập (`session === null`). |
| `users` | `status` | `pending`, `active`, `rejected`, `disabled` | Tự đăng ký luôn tạo `role: "student"`, `status: "pending"`. Chỉ `active` được đăng nhập. |
| `courses` | `status` | `active`, `archived` | Khóa `archived` không cho đăng ký mới nhưng vẫn giữ lịch sử điểm/bài nộp. |
| `chapters` | `status` | `active`, `cancelled` | Hiển thị theo trường `order` tăng dần. |
| `lessons` | `status` | `draft`, `published`, `closed` | Sinh viên chỉ thấy `published` (và `closed` ở chế độ chỉ đọc nếu đã học). `draft` chỉ giảng viên/admin thấy. |
| `assignments` | `status` | `open`, `closed`, `cancelled` | Chỉ `open` và chưa quá `dueAt` mới cho nộp mới. |
| `exams` | `status` | `scheduled`, `open`, `closed`, `cancelled` | Bài thi lưu `startedAt` và `expiresAt` để đồng hồ bền khi tải lại trang. |
| `questions` | `status` | `active`, `archived` | `type`: `mcq` (trắc nghiệm) hoặc `essay` (tự luận); `difficulty`: `easy`, `medium`, `hard`. |
| `submissions` | `status` | `draft`, `submitted`, `graded`, `invalidated` | `score: null` khi chưa chấm xong (đặc biệt khi có câu tự luận). Không quy `null` thành `0`. |

### 3.2. Quy tắc điểm & tiến độ
- **Thang điểm:** Quy về **thang 10** (`maxScore: 10`).
- **Chấm tự động vs. Tự luận:**
  - Nếu bài tập/đề chỉ gồm câu `mcq`: hệ thống tính ngay `autoScore`, gán `score = autoScore` và chuyển `status = "graded"`.
  - Nếu bài tập/đề có ít nhất 1 câu `essay`: tính `autoScore` cho phần trắc nghiệm, giữ `manualScore = null`, `score = null`, `status = "submitted"` (hiển thị *"Chờ giảng viên chấm"*) cho đến khi giảng viên chấm xong trên `grading.html`.
- **Chống nộp trùng:** Mỗi bài nộp chỉ gắn **đúng một** đối tượng (`targetType: "assignment"` với `examId: null`, hoặc `targetType: "exam"` với `assignmentId: null`). Không cho sửa đáp án sau khi `status !== "draft"`. Kiểm tra `attemptNumber <= maxAttempts`.
- **Tiến độ học tập:** `completedPublishedLessons / totalPublishedLessons` trong từng khóa học, tách biệt hoàn toàn với điểm trung bình (`avgScore` tính trên các `submissions` có `status === "graded"` và `score !== null`).

---

## 4. Lược đồ 15 thực thể trong `db.json`

| # | Thực thể | Khóa chính | Khóa ngoại / Liên kết | Màn hình sử dụng chính |
| --- | --- | --- | --- | --- |
| 1 | `users` | `id` | — | `login`, `register`, `admin-users`, `profile` |
| 2 | `students` | `id` | `userId` | `my-progress`, `grading`, `class-stats`, `admin-users` |
| 3 | `courses` | `id` | `instructorId` (`users.id`) | `index`, `courses`, `admin-courses`, `admin-dashboard` |
| 4 | `chapters` | `id` | `courseId` | `courses`, `lesson-view`, `lesson-editor`, `admin-courses` |
| 5 | `lessons` | `id` | `courseId`, `chapterId`, `authorId` | `lesson-view`, `lesson-editor`, `my-progress` |
| 6 | `questions` | `id` | `courseId`, `chapterId`, `lessonId` | `question-bank`, `practice`, `exam-taking`, `assignment-manager` |
| 7 | `assignments` | `id` | `courseId`, `chapterId`, `lessonId`, `questionIds[]`, `authorId` | `assignment-manager`, `practice`, `grading` |
| 8 | `exams` | `id` | `courseId`, `questionIds[]`, `authorId` | `assignment-manager`, `exam-taking`, `grading`, `class-stats` |
| 9 | `submissions` | `id` | `studentId`, `assignmentId` / `examId`, `gradedBy` | `practice`, `exam-taking`, `grading`, `my-progress`, `class-stats` |
| 10 | `enrollments` | `id` | `studentId`, `courseId` | `courses`, `my-progress`, `admin-dashboard` |
| 11 | `lessonProgress` | `id` | `studentId`, `courseId`, `lessonId` | `lesson-view`, `my-progress`, `class-stats` |
| 12 | `flashcards` | `id` | `courseId`, `chapterId` | `flashcards` |
| 13 | `graphGallery` | `id` | `courseId`, `chapterId` | `gallery`, `index` |
| 14 | `notifications` | `id` | `recipientUserId` | `notifications`, header badge |
| 15 | `settings` | `id` | Cấu hình hệ thống: `scope: "system"`, `userId: null`; chỉ admin được sửa | `admin-dashboard` |

---

## 5. Tài khoản Demo mặc định trong `db.json`

| Vai trò | Email đăng nhập | Mã demo (`demoPasscode`) | Trạng thái | Mục đích kiểm thử |
| --- | --- | --- | --- | --- |
| Quản trị viên | `admin@tlu.edu.vn` | `admin123` | `active` | Duyệt tài khoản, quản lý khóa/chương, xem dashboard |
| Giảng viên | `gv.hau@tlu.edu.vn` | `teacher123` | `active` | Soạn/xuất bản bài Giải tích 1, giao bài, chấm tự luận |
| Giảng viên | `gv.tho@tlu.edu.vn` | `teacher123` | `active` | Phụ trách Giải tích 2, chấm bài & thống kê lớp |
| Sinh viên | `sv.an@e.tlu.edu.vn` | `student123` | `active` | Luồng mẫu: học đạo hàm → làm/nộp bài → xem điểm |
| Sinh viên | `sv.binh@e.tlu.edu.vn` | `student123` | `active` | Có bài đang chờ chấm & bài đã chấm để demo thống kê |
| Sinh viên (chờ duyệt) | `sv.chi@e.tlu.edu.vn` | `student123` | `pending` | Demo kịch bản Admin duyệt tài khoản trên `admin-users.html` |
| Sinh viên (bị từ chối) | `sv.dung@e.tlu.edu.vn` | `student123` | `rejected` | Demo thông báo từ chối khi đăng nhập |
| Sinh viên (vô hiệu hóa) | `sv.em@e.tlu.edu.vn` | `student123` | `disabled` | Demo trạng thái khóa tài khoản trên `login.html` |

---

## 6. Quy trình thay đổi hợp đồng

Mọi thay đổi về tên trường, giá trị `status` hoặc khóa ngoại phải:
1. Thông báo cho cả 3 thành viên (SV1 — PHAM BA CHUNG, SV2 — NGUYEN PHUONG CHINH, SV3 — NGUYEN VAN TAI).
2. Cập nhật đồng bộ [docs/data-contract.md](data-contract.md) và [db.json](../db.json).
3. Liệt kê rõ các màn hình bị ảnh hưởng trong mô tả Pull Request trước khi merge vào `dev`.

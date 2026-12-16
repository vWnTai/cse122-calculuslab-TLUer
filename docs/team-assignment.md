# Cẩm Nang Phân Công & Hướng Dẫn Triển Khai Toàn Bộ Dự Án — CalculusLab (CSE122)

> **Mục đích tài liệu:** Đây là tài liệu "cầm tay chỉ việc" duy nhất cho cả nhóm 3 thành viên. Bất kỳ thành viên nào chỉ cần mở file này, đọc đúng phần mang tên mình và làm theo từng bước là biết chính xác **mình phải làm gì, làm ở file nào, chạy lệnh gì, kiểm tra ra sao và quay OBS như thế nào** từ ngày đầu tiên đến lúc bảo vệ.

---

## 1. Tổng quan dự án & 5 nguyên tắc bắt buộc

- **Tên dự án:** **CalculusLab** — Hệ thống hỗ trợ giảng dạy và học tập môn Toán cao cấp (Giải tích 1 & 2, ĐH Thủy Lợi).
- **Công nghệ chốt:** HTML5 ngữ nghĩa + CSS3 thuần (Responsive, **chỉ Light Mode**) + JavaScript ES Modules thuần (`type="module"`) + **Canvas 2D** + **LocalStorage & IndexedDB** nạp dữ liệu mẫu ban đầu từ `db.json` (không cần backend thật).
- **Phạm vi:** **24 màn hình** (16 màn hình theo 4 vai trò + 8 màn hình dùng chung), **37 cặp mockup Desktop/Mobile** đã có sẵn tại `design/flow-mockups/`.
- **Thành viên nhóm:**
  - **SV1 — PHAM BA CHUNG**
  - **SV2 — NGUYEN PHUONG CHINH**
  - **SV3 — NGUYEN VAN TAI**

### 5 nguyên tắc sống còn (vi phạm sẽ mất điểm nặng hoặc vỡ code khi ghép)
1. **Lát cắt dọc cho từng người:** Ai phụ trách màn hình nào thì tự làm trọn gói **Mockup Figma → HTML → CSS trang → JS trang → nối API → Responsive → Git/PR → Video OBS** cho màn hình đó. Tuyệt đối không chia kiểu 1 người viết hết HTML, 1 người viết hết JS.
2. **Dùng chung 1 nguồn dữ liệu duy nhất (`js/api.js` + `db.json`):** Mọi trang đọc/ghi đều gọi qua `js/api.js`. Không tự tạo mảng dữ liệu cứng riêng lẻ trong từng file trang.
3. **Không xóa cứng dữ liệu nghiệp vụ:** Khóa học dùng `Lưu trữ (archived)`, Chương dùng `Hủy chương (cancelled)`, Bài giảng/Bài tập dùng `Đóng bài (closed)`, Đề thi dùng `Hủy đề (cancelled)`, Câu hỏi dùng `Lưu trữ (archived)`, Bài nộp/Tài khoản dùng `Vô hiệu hóa (disabled / invalidated)`.
4. **Quy tắc chấm điểm minh bạch:** Chỉ câu **trắc nghiệm** có đáp án cố định mới tính điểm tự động; câu **tự luận** và ảnh bài giải phải để trạng thái `Chờ chấm (submitted)`, `score: null` (không quy thành 0) cho tới khi giảng viên chấm thủ công.
5. **Quy trình Git chuẩn:** Không code thẳng trên `main`. Luôn tách nhánh từ `dev` (`feature/<mã-task>-<mô-tả>`), mở **Pull Request vào `dev`**, nhờ người review chạy thử rồi mới merge.

### Sơ đồ luồng liên vai trò (luồng ghép nối cốt lõi của cả 3 người)

```mermaid
flowchart LR
    A["SV3 (TAI): Duyệt tài khoản & Tạo khóa/chương"] --> B["SV2 (CHINH): Soạn/xuất bản bài giảng & Giao bài tập"]
    B --> C["SV1 (CHUNG): Học bài đồ thị, làm & nộp bài"]
    C --> D["SV2 (CHINH): Chấm tự luận, nhập nhận xét"]
    D --> E["SV1 (CHUNG): Xem điểm, phản hồi & tiến độ"]
    D --> F["SV3 (TAI): Xem báo cáo tổng trên Dashboard"]
```

---

## 2. Bảng phân công tổng thể, sở hữu file & ma trận Review

> **Lưu ý chốt phân công (đã thống nhất theo `strategy.md`):** Chuyển 3 trang Auth (`login.html`, `register.html`, `forgot-password.html`) từ SV1 sang SV3 để SV1 tập trung vào phần đồ thị Canvas, bộ đếm giờ thi, lời giải từng bước và flashcard; đồng thời SV3 làm trọn mạch *Đăng ký → Chờ duyệt → Admin duyệt → Đăng nhập*. *(Nhóm nhớ đồng bộ lại mục 3 trong `README.md` theo bảng này khi chốt bảng kiểm kê.)*

### 2.1. Tổng hợp phạm vi của 3 thành viên

| Thành viên | Vai trò chính | Số màn hình | Danh sách màn hình phụ trách | Nhiệm vụ nền tảng dùng chung | Reviewer chính |
| --- | --- | :---: | --- | --- | --- |
| **SV1 — PHAM BA CHUNG** | Khách + Sinh viên | **8** | `index.html`, `courses.html`, `gallery.html`, `lesson-view.html`, `practice.html`, `exam-taking.html`, `my-progress.html`, `flashcards.html` | Module đồ thị Canvas 2D (`js/graph/*`), Stepper lời giải (`js/ui/stepper.js`), Upload ảnh IndexedDB (`js/images.js`), kiểm tra Responsive Mobile phần học | **SV2 (CHINH)** |
| **SV2 — NGUYEN PHUONG CHINH** | Giảng viên + Thông báo | **6** | `lesson-editor.html`, `assignment-manager.html`, `question-bank.html`, `grading.html`, `class-stats.html`, `notifications.html` | Hợp đồng dữ liệu (`docs/data-contract.md`), dữ liệu mẫu (`db.json`), lớp Mock API (`js/api.js`), quy tắc tính điểm & trạng thái bài nộp | **SV3 (TAI)** |
| **SV3 — NGUYEN VAN TAI** | Quản trị viên + Auth + Tài khoản/Lỗi | **10** | `admin-dashboard.html`, `admin-users.html`, `admin-courses.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `403.html`, `404.html` | Design System & CSS nền (`css/variables.css`, `css/components/*`, `css/responsive.css`), Header/Footer & Shell (`js/ui/shell.js`), Phân quyền mô phỏng (`js/core/permissions.js`), quản trị Repo/Board/Docs & ghép phát hành | **SV1 (CHUNG)** |

### 2.2. Bản đồ sở hữu tệp (để 3 người code song song không bị conflict Git)

| Thư mục / Tệp | Người giữ quyền chỉnh chính | Quy tắc sửa |
| --- | --- | --- |
| `css/variables.css`, `css/reset.css`, `css/layout.css`, `css/components/*`, `css/responsive.css` | **SV3 (TAI)** | SV1/SV2 cần thêm token hoặc sửa CSS chung → nhắn nhóm trước hoặc mở PR nhỏ để SV3 duyệt |
| `js/ui/shell.js`, `js/ui/components.js`, `js/ui/forms.js`, `js/ui/format.js`, `js/core/permissions.js`, `js/main.js` | **SV3 (TAI)** | Nền tảng điều hướng, modal, toast, bảo vệ route theo vai trò |
| `db.json`, `js/api.js`, `docs/data-contract.md` | **SV2 (CHINH)** | SV1/SV3 cần thêm bản ghi hoặc trường mới → gửi đề xuất để SV2 gộp vào 1 chỗ, không 3 người cùng sửa `db.json` một lúc |
| `js/graph/*`, `js/ui/stepper.js`, `js/ui/attachments.js`, `js/images.js` | **SV1 (CHUNG)** | Module đồ thị & ảnh dùng chung (SV2 nhúng vào `lesson-editor.html` và xem ảnh ở `grading.html`) |
| `index.html`, `pages/courses.html`, `gallery.html`, `lesson-view.html`, `practice.html`, `exam-taking.html`, `my-progress.html`, `flashcards.html` + `js/pages/public/*`, `js/pages/student/*` + `css/pages/home.css`, `lesson.css`, `assessment.css` | **SV1 (CHUNG)** | SV1 toàn quyền quản lý |
| `pages/lesson-editor.html`, `assignment-manager.html`, `question-bank.html`, `grading.html`, `class-stats.html`, `notifications.html` + `js/pages/teacher/*` | **SV2 (CHINH)** | SV2 toàn quyền quản lý |
| `pages/admin-*.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `403.html`, `404.html` + `js/pages/admin/*`, `js/pages/common/*` + `css/pages/auth.css` | **SV3 (TAI)** | SV3 toàn quyền quản lý |
| `design/flow-mockups/*.svg`, `design/figma-link.txt`, `docs/screen-list.md`, `docs/project-proposal.md` | **SV3 tổng hợp**, cả 3 góp phần mình | Mỗi người quản lý đúng trang mình trong Figma và điền link OBS của mình vào `docs/screen-list.md` |

---

## 3. Hướng dẫn chi tiết công việc cho từng thành viên

---

### 3.1. Phần việc chi tiết của SV1 — PHAM BA CHUNG (8 màn hình + Học liệu trực quan)

#### A. Danh sách 8 màn hình, file tương ứng và tên video OBS

| STT | Màn hình | File HTML | Mockup SVG có sẵn (`design/flow-mockups/`) | File JS phụ trách | Tên video OBS |
| :-: | --- | --- | --- | --- | --- |
| 1 | Trang chủ | `index.html` | `home-desktop.svg`, `home-mobile.svg` | `js/pages/public/home.js` | `CHUNG-01-home.mp4` |
| 2 | Danh sách khóa học & Đề cương | `pages/courses.html` | `courses-desktop.svg`, `courses-mobile.svg` | `js/pages/public/courses.js`, `course-card.js` | `CHUNG-02-courses.mp4` |
| 3 | Phòng đồ thị công khai | `pages/gallery.html` | `gallery-desktop.svg`, `gallery-mobile.svg` | `js/pages/public/gallery.js` | `CHUNG-03-gallery.mp4` |
| 4 | Học bài tương tác | `pages/lesson-view.html` | `lesson-view-desktop.svg`, `lesson-view-mobile.svg` | `js/pages/student/lesson.js`, `js/graph/*` | `CHUNG-04-lesson-view.mp4` |
| 5 | Làm bài tập & Lời giải từng bước | `pages/practice.html` | `practice-*`, `practice-saved-*`, `solution-1-*`, `solution-2-*`, `submit-confirm-*`, `submitted-*` | `js/pages/student/assessment.js`, `js/ui/stepper.js`, `js/images.js` | `CHUNG-05-practice.mp4` |
| 6 | Làm đề kiểm tra tính giờ | `pages/exam-taking.html` | `exam-desktop.svg`, `exam-mobile.svg` | `js/pages/student/assessment.js` | `CHUNG-06-exam-taking.mp4` |
| 7 | Bảng điểm & Tiến độ | `pages/my-progress.html` | `progress-*`, `progress-pending-*` | `js/pages/student/progress.js` | `CHUNG-07-my-progress.mp4` |
| 8 | Thẻ công thức & Trắc nghiệm nhanh | `pages/flashcards.html` | `flashcards-desktop.svg`, `flashcards-mobile.svg` | `js/pages/student/flashcards.js` | `CHUNG-08-flashcards.mp4` |

#### B. Cách làm từng bước cho SV1

1. **Bước 1 — Hoàn thiện Thiết kế trên Figma (Tuần 1):**
   - Import toàn bộ các cặp SVG ở bảng trên vào Page `02 Guest & Student` của file Figma chung.
   - Đảm bảo đúng chi tiết UI đã chốt:
     - Trang chủ: thẻ Hero nghiêng `ĐẠO HÀM TRONG MỘT HÌNH VẼ` có `f(x) = x²`, tiếp tuyến nét đứt, điểm `f′(a)`; 3 thẻ tính năng (`Đồ thị tương tác`, `Lời giải từng bước`, `Luyện tập có phản hồi`); 2 khóa `MATH101`, `MATH102`.
     - Phòng đồ thị: đúng 4 mô hình 1 biến (`Đạo hàm & Tiếp tuyến trên y = x²`, `Cực trị trên y = x³ − 3x`, `Giới hạn & Cát tuyến trên sin(x)/x`, `Diện tích & Tổng Riemann`).
     - Bài giảng: Sidebar không có ô tìm kiếm; không có dải chip nhảy mục; hộp công thức không có nút `Sao chép`; khung đồ thị chỉ có nút `+ / −`, `↺ Đặt lại` và drawer 6 điều khiển mở sẵn.
   - Nối mũi tên luồng tương tác trong Figma (`Home → Courses → Lesson View → Practice → Submit Confirm → Submitted → My Progress`).

2. **Bước 2 — Xây dựng Module Đồ thị Canvas 2D (`js/graph/`) (Tuần 1–2):**
   - Tách thành 4 file rõ ràng:
     - `js/graph/math.js`: Định nghĩa danh sách hàm mẫu cố định (`x²`, `x³ − 3x`, `sin(x)/x`, `cos(x)`, `e^x`,...) kèm công thức đạo hàm/tính giá trị. **Tuyệt đối không dùng `eval()`**.
     - `js/graph/canvas.js`: Vẽ lưới tọa độ, trục `Ox/Oy`, nhãn số, chuẩn hóa độ phân giải Retina (`devicePixelRatio`).
     - `js/graph/renderers-1d.js`: Vẽ đường cong `y = f(x)` và 3 chế độ minh họa:
       1. `tangent`: Đạo hàm & tiếp tuyến tại `a`.
       2. `limit`: Giới hạn & cát tuyến đi qua `a` và `a + Δx`.
       3. `integral`: Miền tích phân & `n` hình chữ nhật tổng Riemann trên `[a, b]`.
     - `js/graph/widget.js`: Xuất 2 hàm `graphMarkup(id, options)` và `mountGraph(root, config)` để dùng lại trên `lesson-view.html`, `gallery.html` và để **SV2 nhúng vào `lesson-editor.html`**.
   - **Tự kiểm chứng toán học bắt buộc:**
     - Chọn `f(x) = x²`, `a = 1` → hệ số góc tiếp tuyến phải ra đúng `f′(1) = 2.000`, phương trình `y = 2.000(x − 1.00) + 1.000`.
     - Chọn `f(x) = x²`, chế độ `integral`, `[0, 1]` → khi tăng `n`, tổng Riemann tiến sát `1/3 ≈ 0.333`.
     - Kéo chuột di chuyển trục tọa độ, bấm `+ / −` phóng to/thu nhỏ, bấm `↺ Đặt lại` trở về trạng thái ban đầu.

3. **Bước 3 — Xây dựng 8 màn hình Khách & Sinh viên (Tuần 2–4):**
   - **`lesson-view.html`:** Hiển thị danh sách chương/bài của khóa đã chọn ở sidebar, thanh tiến độ hoàn thành khóa, khung đồ thị (chỉ hiện ở các bài có `graphConfig`), khối `Hiểu trong 10 giây`, lý thuyết + hộp công thức + sơ đồ chọn phương pháp + ví dụ lời giải chi tiết (hiển thị thẳng, không làm nút ẩn/hiện từng bước), nút `Đánh dấu đã học` lưu vào `lessonProgress`, nút `← Bài trước` / `Bài tiếp theo →`.
   - **`practice.html`:**
     - Gọi `api.submissionsFor('assignment', targetId)` để lấy lượt làm đang `draft` hoặc đã `submitted/graded`.
     - Hỗ trợ câu trắc nghiệm (radio) + tự luận (textarea) + upload tối đa **3 ảnh JPG/PNG ≤ 5 MB** qua 2 nút `Chọn ảnh bài làm` và `Chụp bằng điện thoại` (lưu binary ảnh vào IndexedDB qua `js/images.js`, chỉ lưu metadata `{id, name, size, type}` trong `submissions.attachments`).
     - Tự động lưu nháp khi nhập + nút `Lưu nháp` + bản đồ câu hỏi bên phải (`1 2 3`).
     - Khi bấm `Nộp bài`: mở hộp thoại xác nhận → lưu trạng thái `submitted` → chuyển sang giao diện thẻ `Bài đã nộp` (hiển thị 2 ô `Điểm tổng: Chờ chấm` và `Điểm trắc nghiệm`).
     - Bên dưới form nháp và trang kết quả đều gắn **`mountSolutionStepper`** (`js/ui/stepper.js`): dropdown `<select>` chọn câu hỏi, khung đề bài, thanh tiến độ, danh sách từng bước (highlight bước đang xem, khóa nội dung bước sau), và đúng 2 nút `← Bước trước` / `Bước tiếp theo →`.
   - **`exam-taking.html`:** Dùng chung nhân `assessment.js` với `kind = 'exam'`. Khác biệt quan trọng:
     - Khi bấm `Bắt đầu làm bài`, lưu mốc `expiresAt = Date.now() + durationMinutes * 60000` vào bản ghi `draft`.
     - Đồng hồ đếm ngược mỗi giây tính từ `expiresAt - Date.now()` → **F5 tải lại trang không bị reset thời gian**.
     - Dưới 60 giây đổi màu cảnh báo; về `00:00` gọi `finishSubmission(true)` tự nộp đúng 1 lần, không cho nộp trùng.
     - Trong lúc đang làm đề thi không hiện gợi ý lời giải từng bước.
   - **`my-progress.html`:** Tính trực tiếp từ `lessonProgress` và `submissions` của sinh viên đang đăng nhập (không dùng số đếm cứng): số bài đã học, số bài đã chấm, điểm trung bình (chỉ tính các bài `status === 'graded'`, bỏ qua bài `submitted` chờ chấm), thanh tiến độ từng khóa và bảng lịch sử bài làm.
   - **`flashcards.html`:** 3 thẻ chỉ số (`Bộ thẻ đang ôn`, `Đã thuộc`, `Câu đố nhanh đúng`), lọc theo chủ đề, `Trộn thẻ`, `Làm mới phiên ôn`, thẻ lật 2 mặt (click hoặc phím `Space`, chuyển thẻ bằng `← / →`), nút `Đánh dấu đã thuộc`, và khối **Trắc nghiệm nhanh ôn cuối kỳ** chấm đúng/sai + giải thích ngay lập tức.
   - **`index.html`, `courses.html`, `gallery.html`:** Trang chủ có Hero card tương tác + danh sách khóa hoạt động; trang Khóa học có tìm kiếm + lọc học kỳ + xem chi tiết đề cương từng chương + nút `Đăng ký học` (cho sinh viên); trang Phòng đồ thị có tìm kiếm + lọc chủ đề + bấm `Khám phá đồ thị` mở modal chạy `mountGraph`.

4. **Bước 4 — Review & Quay OBS (Tuần 5–6):**
   - Review toàn bộ PR của **SV3 (TAI)** (tập trung kiểm tra điều hướng, phân quyền, form đăng ký/đăng nhập, responsive mobile).
   - Tự test các trang mình ở chiều rộng `390px`, `768px`, `1440px` và quay đủ 8 video OBS `CHUNG-01` → `CHUNG-08`.

---

### 3.2. Phần việc chi tiết của SV2 — NGUYEN PHUONG CHINH (6 màn hình + Mock API & Dữ liệu)

#### A. Danh sách 6 màn hình, file tương ứng và tên video OBS

| STT | Màn hình | File HTML | Mockup SVG có sẵn (`design/flow-mockups/`) | File JS phụ trách | Tên video OBS |
| :-: | --- | --- | --- | --- | --- |
| 1 | Soạn & Quản lý bài giảng | `pages/lesson-editor.html` | `lesson-editor-desktop.svg`, `lesson-editor-mobile.svg` | `js/pages/teacher/lesson-editor.js` | `CHINH-01-lesson-editor.mp4` |
| 2 | Quản lý bài tập & Đề kiểm tra | `pages/assignment-manager.html` | `assignments-*`, `assignment-form-*` | `js/pages/teacher/assignments.js` | `CHINH-02-assignment-manager.mp4` |
| 3 | Ngân hàng câu hỏi | `pages/question-bank.html` | `question-bank-desktop.svg`, `question-bank-mobile.svg` | `js/pages/teacher/bank.js` | `CHINH-03-question-bank.mp4` |
| 4 | Chấm bài & Phản hồi | `pages/grading.html` | `grading-*`, `grading-saved-*` | `js/pages/teacher/grading.js` | `CHINH-04-grading.mp4` |
| 5 | Thống kê lớp học | `pages/class-stats.html` | `class-stats-desktop.svg`, `class-stats-mobile.svg` | `js/pages/teacher/stats.js` | `CHINH-05-class-stats.mp4` |
| 6 | Thông báo | `pages/notifications.html` | `notifications-desktop.svg`, `notifications-mobile.svg` | `js/pages/common/account.js` *(phần `notifications`)* | `CHINH-06-notifications.mp4` |

#### B. Cách làm từng bước cho SV2

1. **Bước 1 — Hoàn thiện Thiết kế trên Figma & Hợp đồng dữ liệu (Tuần 1):**
   - Import 6 nhóm SVG ở bảng trên vào Page `03 Teacher` của Figma; nối luồng `Lesson Editor → Assignment Manager → Grading → Grading Saved → Class Stats`.
   - Soạn file `docs/data-contract.md` chốt chuẩn **14 tập dữ liệu** trong `db.json`:
     - Cốt lõi (8): `courses`, `chapters`, `lessons`, `assignments`, `exams`, `questions`, `submissions`, `students`.
     - Bổ sung (6): `users`, `enrollments`, `lessonProgress`, `notifications`, `settings`, `graphGallery`, `flashcards`.
   - Quy ước cứng ghi trong hợp đồng:
     - Mọi `id` đều là **chuỗi** (`usr-sv-1`, `crs-gt1`, `ch-gt1-01`, `les-...`, `q-...`, `sub-...`).
     - Thời gian lưu chuẩn ISO có múi giờ Việt Nam `+07:00` (ví dụ `2026-12-30T23:59:00+07:00`).
     - Mã khóa: `MATH101` (Giải tích 1 — Hàm một biến số), `MATH102` (Giải tích 2 — Hàm nhiều biến số).
     - Danh sách tài khoản demo chuẩn để 3 người cùng test:
       - Sinh viên: `sv.an@e.tlu.edu.vn` (`Trần Văn An`, active), `sv.binh@e.tlu.edu.vn` (`Lê Thị Bình`, active), `sv.chi@e.tlu.edu.vn` (`Phạm Lan Chi`, pending), `sv.dung@e.tlu.edu.vn` (`Hoàng Quốc Dũng`, rejected), `sv.em@e.tlu.edu.vn` (`Vũ Hải Em`, disabled).
       - Giảng viên: `gv.hau@tlu.edu.vn` (`TS. Nguyễn Đức Hậu`), `gv.tho@tlu.edu.vn` (`TS. Nguyễn Hữu Thọ`).
       - Admin: `admin@tlu.edu.vn` (`Nguyễn Minh Quản`).

2. **Bước 2 — Xây dựng `db.json` và Lớp Mock API (`js/api.js`) (Tuần 1–2):**
   - Tạo `db.json` đủ dữ liệu mẫu có ý nghĩa cho Giải tích 1 & 2 (mỗi thực thể cốt lõi ít nhất 5–8 bản ghi, đủ trạng thái `draft`, `published`, `open`, `submitted`, `graded`, `pending`, `active`, `archived`).
   - Xây dựng `js/api.js` làm đầu mối dữ liệu duy nhất cho cả 3 người:
     - `init()`: kiểm tra `localStorage.getItem('calculuslab.db.v1')`; chỉ `fetch('db.json')` khi chưa có dữ liệu (không ghi đè bài làm khi F5).
     - CRUD nền: `list(entity)`, `get(entity, id)`, `changeStatus(entity, id, status)`, `reset()`.
     - Nghiệp vụ Auth & User: `login`, `logout`, `register`, `recover`, `current`, `updateProfile`, `adminUser`.
     - Nghiệp vụ Khóa/Chương/Bài/Câu hỏi: `courseSave`, `chapterSave`, `moveChapter`, `lessonSave`, `questionSave`, `targetSave`.
     - Nghiệp vụ Làm bài & Chấm điểm: `enroll`, `enrolled`, `completeLesson`, `begin`, `saveDraft`, `submit` *(chụp snapshot câu hỏi tại lúc làm, tính `autoScore` cho trắc nghiệm, nếu có tự luận thì đặt `status = 'submitted'`, `score = null`; nếu chỉ có trắc nghiệm thì chấm xong luôn)*, `grade` *(validate `0 <= manualScore <= maxManual`, cập nhật `score = autoScore + manualScore`, `status = 'graded'`, đồng thời tự tạo bản ghi `notifications` gửi cho sinh viên)*, `invalidate`.
   - **Bắt buộc đưa `js/api.js` + `db.json` lên nhánh `dev` sớm nhất (cuối tuần 1 / đầu tuần 2)** để SV1 và SV3 kéo về gọi ngay!

3. **Bước 3 — Xây dựng 6 màn hình Giảng viên & Thông báo (Tuần 2–4):**
   - **`lesson-editor.html`:**
     - Chế độ danh sách: tìm theo tên, lọc trạng thái (`draft / published / closed`), bảng khóa học + thao tác `Sửa` / `Đóng bài`.
     - Chế độ soạn (`?new=1` hoặc `?id=...`): chia 2 cột — trái là form (`Tên bài giảng *`, `Khóa học *`, `Chương *` tự lọc theo khóa, `Mục tiêu`, `Nội dung *`, `Thời gian học`, `Trạng thái`, nút `Lưu bài giảng`, `Xuất bản`, `Xem trước`); phải là hộp `Đồ thị nhúng (tùy chọn)` có checkbox `Đính kèm đồ thị tương tác` và nhúng trực tiếp `graphMarkup` + `mountGraph` của SV1.
   - **`assignment-manager.html`:**
     - Có 2 nút chuyển tab `Bài tập` và `Đề kiểm tra`, tìm kiếm + lọc trạng thái.
     - Nút `Tạo bài tập` / `Tạo đề kiểm tra` mở modal form: chọn khóa học → tự lọc danh sách bài giảng & câu hỏi đang `active` trong khóa đó bằng checkbox → đặt `Hạn nộp` (bài tập) hoặc `Thời lượng + Bắt đầu + Kết thúc` (đề thi) theo giờ Việt Nam → `Lưu và giao bài`.
   - **`question-bank.html`:**
     - Tìm theo nội dung/chủ đề, lọc `Độ khó` (`Dễ / Trung bình / Khó`) & `Loại` (`Trắc nghiệm / Tự luận`).
     - Modal tạo/sửa câu hỏi: tự ẩn/hiện phần đáp án lựa chọn khi đổi loại câu hỏi; ô `Lời giải từng bước` nhập mỗi dòng theo định dạng `Tên bước | Nội dung giải thích` để SV1 hiển thị lên Stepper.
   - **`grading.html`:**
     - Danh sách bài nộp thuộc các khóa giảng viên phụ trách (tìm theo tên/mã SV, lọc `Chờ chấm / Đã chấm / Vô hiệu hóa`).
     - Chi tiết chấm bài (`?id=...`): bên trái hiện câu trả lời từng câu + `<details>Lời giải / gợi ý chấm</details>` + gallery ảnh bài giải đọc từ IndexedDB (bấm phóng to); bên phải hiện điểm trắc nghiệm, điểm tự luận tối đa, form nhập `Điểm tự luận *` + `Nhận xét *`, nút `Lưu điểm & phản hồi` và nút `Vô hiệu hóa bài nộp` (có hộp thoại xác nhận).
   - **`class-stats.html`:** Chọn khóa học → tính thật từ `enrollments` và `submissions` đã chấm: 3 thẻ chỉ số (`Sinh viên đăng ký`, `Điểm trung bình`, `Chờ chấm`), biểu đồ cột 4 khoảng điểm (`0–<5`, `5–<7`, `7–<9`, `9–10`), bảng theo dõi sinh viên (tự gắn tag đỏ `Cần hỗ trợ · dưới 5` nếu TB < 5), bảng tỉ lệ làm đúng từng câu trắc nghiệm.
   - **`notifications.html`:** Hiển thị danh sách thông báo theo `recipientUserId` mới nhất lên đầu, phân biệt badge `Chưa đọc / Đã đọc`, nút `Xem chi tiết` dẫn đúng trang liên quan và nút `Đánh dấu đã đọc` cập nhật số đếm trên Header.

4. **Bước 4 — Review & Quay OBS (Tuần 5–6):**
   - Review toàn bộ PR của **SV1 (CHUNG)** (đối chiếu kỹ logic tính điểm, nộp bài, đồng hồ thi, liên kết ID với `db.json`).
   - Kiểm tra dữ liệu chéo giữa trang Chấm bài của SV2 với trang Tiến độ của SV1, quay đủ 6 video OBS `CHINH-01` → `CHINH-06`.

---

### 3.3. Phần việc chi tiết của SV3 — NGUYEN VAN TAI (10 màn hình + Design System, Auth & Tích hợp)

#### A. Danh sách 10 màn hình, file tương ứng và tên video OBS

| STT | Màn hình | File HTML | Mockup SVG có sẵn (`design/flow-mockups/`) | File JS phụ trách | Tên video OBS |
| :-: | --- | --- | --- | --- | --- |
| 1 | Tổng quan Quản trị | `pages/admin-dashboard.html` | `admin-dashboard-desktop.svg`, `admin-dashboard-mobile.svg` | `js/pages/admin/dashboard.js` | `TAI-01-admin-dashboard.mp4` |
| 2 | Quản lý tài khoản | `pages/admin-users.html` | `users-*`, `user-review-*`, `approved-*`, `user-rejected-*` | `js/pages/admin/users.js` | `TAI-02-admin-users.mp4` |
| 3 | Quản lý khóa học & chương | `pages/admin-courses.html` | `admin-courses-desktop.svg`, `admin-courses-mobile.svg` | `js/pages/admin/courses.js` | `TAI-03-admin-courses.mp4` |
| 4 | Đăng nhập | `pages/login.html` | `login-desktop.svg`, `login-mobile.svg` | `js/pages/common/auth.js` | `TAI-04-login.mp4` |
| 5 | Đăng ký tài khoản | `pages/register.html` | `register-*`, `register-error-*`, `pending-*` | `js/pages/common/auth.js` | `TAI-05-register.mp4` |
| 6 | Quên mật khẩu | `pages/forgot-password.html` | `forgot-password-desktop.svg`, `forgot-password-mobile.svg` | `js/pages/common/auth.js` | `TAI-06-forgot-password.mp4` |
| 7 | Hồ sơ cá nhân | `pages/profile.html` | `profile-desktop.svg`, `profile-mobile.svg` | `js/pages/common/account.js` | `TAI-07-profile.mp4` |
| 8 | Cài đặt & Dữ liệu demo | `pages/settings.html` | `settings-desktop.svg`, `settings-mobile.svg` | `js/pages/common/account.js` | `TAI-08-settings.mp4` |
| 9 | Không có quyền (403) | `pages/403.html` | `error-403-desktop.svg`, `error-403-mobile.svg` | `js/pages/common/error.js` | `TAI-09-403.mp4` |
| 10 | Không tìm thấy (404) | `pages/404.html` | `error-404-desktop.svg`, `error-404-mobile.svg` | `js/pages/common/error.js` | `TAI-10-404.mp4` |

#### B. Cách làm từng bước cho SV3

1. **Bước 1 — Thiết lập hệ thống Design, Repo & Tài liệu (Tuần 1):**
   - Tạo nhánh `dev` trên GitHub từ `main`; thiết lập Board Trello/Jira/Notion 5 cột (`TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`) và mời SV1, SV2 tham gia.
   - Tạo file Figma chung gồm 5 Page; chủ trì vẽ Page `00 Design System` (màu, font, nút, input, card, bảng, badge, modal, header/footer 4 vai trò), Page `01 Sitemap & Flows` (sơ đồ 24 trang + 3 luồng E2E + trạng thái Loading/Empty/Error/Disabled) và import 10 nhóm SVG của mình vào Page `04 Admin & Common`.
   - Tạo các tài liệu khung: `design/figma-link.txt`, `docs/project-proposal.md`, `docs/screen-list.md` (bảng kiểm kê 24 màn hình có sẵn cột gắn link Mockup/PR/OBS).

2. **Bước 2 — Xây dựng Design System CSS & Shell dùng chung (Tuần 1–2):**
   - Viết bộ CSS nền trong `css/`:
     - `variables.css`: Khai báo đúng bảng token Light Mode (`--brand: #4338ca`, `--soft: #eeedfd`, `--ink: #17243b`, `--muted: #5d6b82`, `--bg: #f5f7fb`, `--surface: #fff`, `--line: #dfe5ef`, `--green: #146c52`, `--amber: #8a4b0f`, `--red: #b42336`).
     - `reset.css`, `typography.css`, `layout.css`, `global.css`, `responsive.css`.
     - `components/`: `header.css` *(topbar 1 hàng trên desktop, nút `Menu` thu gọn trên mobile)*, `buttons.css`, `cards.css`, `forms.css`, `tables.css`, `modal.css`, `loading.css`.
   - Viết lõi điều hướng & UI trong `js/`:
     - `js/ui/shell.js`: Render Header đúng vai trò (`Khách / Sinh viên / Giảng viên / Quản trị viên`), đánh dấu trang hiện tại (`aria-current="page"`), hiện số thông báo chưa đọc, xử lý nút `Menu` mobile và nút `Đăng xuất`.
     - `js/ui/components.js`, `forms.js`, `format.js`: Các hàm helper dùng chung `heading`, `metric`, `badge`, `table`, `chart`, `empty`, `modal`, `confirmAction`, `toast`, `bindForm`, `esc`, `mathText`, `date`, `number`.
     - `js/core/permissions.js` & `js/main.js`: Kiểm tra quyền truy cập từng `data-page` (chưa đăng nhập mà vào trang nội bộ → đẩy về `login.html`; sai vai trò → chuyển sang `403.html`; chế độ bảo trì hệ thống → chặn học viên/giảng viên nhưng vẫn cho admin vào), hỗ trợ chế độ giả lập trạng thái rỗng/lỗi từ `sessionStorage` (`calculuslab.simulate`).
   - **Bắt buộc đưa CSS nền + Shell + Auth lên nhánh `dev` sớm (cuối tuần 1 / đầu tuần 2)** để SV1 và SV2 ghép trang luôn.

3. **Bước 3 — Xây dựng 10 màn hình Quản trị, Auth & Dùng chung (Tuần 2–4):**
   - **`login.html`, `register.html`, `forgot-password.html`:** Bố cục 2 cột `.auth-layout` (trái là hộp giới thiệu CalculusLab, phải là form).
     - `login`: kiểm tra rỗng, hiện lỗi rõ nếu sai mật khẩu / tài khoản `pending` / `rejected` / `disabled`; có khối `Tài khoản demo` 3 nút (`Sinh viên`, `Giảng viên`, `Admin`) điền nhanh email + passcode.
     - `register`: validate mật khẩu ≥ 8 ký tự và khớp `Nhập lại mật khẩu`, tạo user ở trạng thái `pending` rồi chuyển sang màn thông báo `Đã nhận đăng ký — đang chờ quản trị viên duyệt`.
     - `forgot-password`: mô phỏng gửi yêu cầu hỗ trợ quản trị viên (ghi rõ không gửi email thật).
   - **`admin-users.html`:** Tìm theo tên/email/mã SV, lọc theo vai trò & trạng thái; modal `Tạo tài khoản` / `Sửa / duyệt` (có ô `Lý do nếu từ chối`), nút `Duyệt` nhanh cho user `pending`, nút `Vô hiệu hóa` / `Kích hoạt` (có xác nhận, không cho tự vô hiệu hóa chính tài khoản admin đang đăng nhập).
   - **`admin-courses.html`:** Bảng quản lý khóa học (tìm kiếm, lọc `Hoạt động / Lưu trữ`, modal `Tạo/Sửa khóa học` chọn giảng viên phụ trách, nút `Lưu trữ / Khôi phục`); bên dưới là bảng `Chương trình học` của khóa đang chọn với đầy đủ nút `Thêm chương`, `Lên`, `Xuống` (đổi thứ tự `order`), `Sửa`, `Hủy chương`.
   - **`admin-dashboard.html`:** 3 thẻ chỉ số lấy thật từ `api.list(...)`, biểu đồ cột tình hình bài làm (`Bản nháp / Chờ chấm / Đã chấm`), form `Cấu hình hệ thống` (`Cho phép sinh viên đăng ký mới`, `Chế độ bảo trì`).
   - **`profile.html`:** 2 cột — form sửa `Họ và tên *`, `Email *`, `Đơn vị / lớp` + thẻ tóm tắt tài khoản bên phải (không chứa phần cài đặt demo).
   - **`settings.html`:** Đúng 1 thẻ duy nhất gồm 3 nút `Xem trạng thái rỗng` / `Xem trạng thái lỗi` / `Bình thường` + khu vực `Khôi phục bản demo` (xóa IndexedDB + gọi `api.reset()` + về trang đăng nhập sau khi xác nhận).
   - **`403.html`, `404.html`:** Hiển thị mã lỗi, giải thích rõ ràng, nút `Về trang chủ` và `Đăng nhập`.

4. **Bước 4 — Review, Ghép tích hợp & Phát hành (Tuần 5–6):**
   - Review toàn bộ PR của **SV2 (CHINH)** (kiểm tra CRUD, trạng thái, giao diện bảng trên mobile, không làm vỡ layout chung).
   - Chủ trì chạy 8 kịch bản kiểm thử tích hợp cuối tuần 5, cập nhật mục 14 trong `README.md` (link GitHub, Demo, Figma, Trello, thư mục OBS), tạo bản ổn định trên `main`, quay đủ 10 video OBS `TAI-01` → `TAI-10`.

---

## 4. Cẩm nang thao tác hàng ngày (Ai cũng làm theo đúng mẫu này)

### 4.1. Cách hoàn thiện Thiết kế trên Figma từ bộ SVG có sẵn
1. SV3 tạo 1 file Figma tên `CalculusLab — CSE122` và cấp quyền **Can edit** cho SV1, SV2.
2. Tạo 5 Page trong Figma:
   - `00 Design System` *(SV3)*
   - `01 Sitemap & User Flows` *(SV3 chủ trì, SV1/SV2 kiểm tra luồng vai trò mình)*
   - `02 Guest & Student` *(SV1)*
   - `03 Teacher & Notifications` *(SV2)*
   - `04 Admin & Auth & Common` *(SV3)*
3. Mỗi thành viên mở thư mục `design/flow-mockups/` trên máy, kéo-thả đúng các file `*-desktop.svg` và `*-mobile.svg` của mình vào Page tương ứng trong Figma.
4. Sắp xếp theo cặp Desktop (trái) – Mobile (phải), thêm chú thích trạng thái (rỗng / lỗi / chờ duyệt / chờ chấm) và nối mũi tên Prototype giữa các màn hình.
5. Dán link Figma chế độ xem công khai (Anyone with the link can view) vào `design/figma-link.txt` và mục 14 của `README.md`.

### 4.2. Cách chạy web cục bộ đúng chuẩn (tránh lỗi Fetch & LocalStorage)
- **Tuyệt đối KHÔNG** nháy đúp file `.html` để mở bằng `file:///` (trình duyệt sẽ chặn `fetch('db.json')` và ES Modules).
- **Cách 1 (khuyên dùng trong VS Code):** Cài extension **Live Server** → bấm chuột phải vào `index.html` → chọn **Open with Live Server** (mặc định `http://127.0.0.1:5500`).
- **Cách 2 (nếu có Node.js):** Chạy `node scripts/serve.mjs` và mở đúng 1 cổng thống nhất cho cả 3 người.
- **Lưu ý khi demo liên vai trò:** Thực hiện tuần tự trên **cùng 1 trình duyệt và cùng 1 địa chỉ cổng** (đăng xuất vai trò này → đăng nhập vai trò kia) để dữ liệu LocalStorage/IndexedDB truyền xuyên suốt giữa Admin → Giảng viên → Sinh viên.

### 4.3. Quy trình Git từng dòng lệnh (copy là chạy được ngay)

> **Trước khi bắt đầu mỗi task mới:**
```powershell
git checkout dev
git pull origin dev
git checkout -b feature/CL-06A-lesson-graph
```
*(Đặt tên nhánh theo mã task trên Trello, ví dụ `feature/CL-04-mock-api`, `feature/CL-05-auth-shell`, `feature/CL-09-practice-stepper`.)*

> **Khi hoàn thành một bước có ý nghĩa (commit đúng chuẩn Conventional Commit):**
```powershell
git status
git add .
git commit -m "feat: them do thi tiep tuyen va keo tham so cho lesson-view"
git push -u origin feature/CL-06A-lesson-graph
```
Các tiền tố commit hợp lệ:
- `feat:` thêm tính năng/màn hình mới
- `fix:` sửa lỗi logic/hiển thị
- `style:` chỉnh CSS, responsive, bố cục
- `refactor:` sắp xếp lại mã nguồn không đổi nghiệp vụ
- `docs:` cập nhật README, mockup, tài liệu `docs/`

*(Cấm đặt tên commit chung chung như `update`, `done`, `final`, `fix code`.)*

> **Mở Pull Request (PR) trên GitHub:**
1. Vào GitHub → bấm **Compare & pull request** → chọn **base: `dev`** ← **compare: `feature/...`**.
2. Điền đúng 4 dòng mô tả PR:
   - **Mã task:** `CL-...`
   - **Màn hình / tệp đã sửa:** `pages/..., js/..., css/...`
   - **Cách test:** bước 1 → bước 2 → kết quả mong đợi (kèm 1 trường hợp lỗi/rỗng)
   - **Ảnh chụp:** 1 ảnh Desktop + 1 ảnh Mobile (nếu có sửa UI)
3. Gắn Reviewer đúng bảng mục 2.1 (`SV1 → SV2`, `SV2 → SV3`, `SV3 → SV1`).
4. Reviewer kéo nhánh về máy chạy thử thực tế → nếu ổn bấm **Approve** và **Merge pull request** vào `dev`.

> **Nếu bị báo `CONFLICT` khi kéo `dev` về nhánh mình:**
```powershell
git fetch origin
git merge origin/dev
```
Mở file báo đỏ trong VS Code, chọn giữ đủ code của cả hai người (tuyệt đối không xóa code người khác cho hết báo lỗi), chạy lại web kiểm tra rồi `git add .` → `git commit -m "fix: xu ly conflict voi dev"` → `git push`.

### 4.4. Cách quản lý Board Trello / Jira / Notion
- Tạo đúng 5 cột: **TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH**.
- Mỗi người tại một thời điểm chỉ để **tối đa 1–2 thẻ** ở cột `ĐANG LÀM`.
- Mẫu nội dung mỗi thẻ task:
```text
Mã task: CL-09A
Màn hình / Tệp: pages/practice.html, js/pages/student/assessment.js
Phụ trách: SV1 (PHAM BA CHUNG) | Reviewer: SV2 (NGUYEN PHUONG CHINH)
Deadline: DD/MM/2026
Đầu ra cần đạt: Lưu nháp bài tập, tải ảnh <= 3 tệp, nộp bài có xác nhận, chạy stepper Tiến/Lùi.
Kiểm chứng: Nhập đáp án -> Lưu nháp -> F5 còn nguyên -> Nộp bài -> Chuyển trạng thái Chờ chấm.
Nhánh Git: feature/CL-09A-practice
Link Mockup Figma: ...
Link PR / Commit: ...
Link Video OBS: CHUNG-05-practice.mp4
```

### 4.5. Kịch bản quay Video OBS chuẩn 30% điểm (mỗi màn hình 1 video, 4–7 phút)
Đặt tên file đúng quy tắc: `CHUNG-01-home.mp4`, `CHINH-01-lesson-editor.mp4`, `TAI-01-admin-dashboard.mp4`.

Mỗi video **bắt buộc đủ 7 phần theo đúng thứ tự**:
1. **Chào & Giới thiệu (15 giây):** Bật webcam góc màn hình (rõ mặt + rõ giọng), nêu họ tên, mã SV, màn hình đang trình bày.
2. **Mở Mockup Figma (30 giây):** Giải thích bố cục Desktop + Mobile và lý do chọn cách trình bày đó.
3. **Demo màn hình chạy thật trên trình duyệt (1 phút):** Chạy luồng chính + ít nhất 1 trường hợp nhập sai/rỗng/lỗi + thu nhỏ màn hình xuống Mobile (`390px`) kiểm tra responsive.
4. **Mở đúng file HTML / CSS / JS trong VS Code (1.5 phút):** Giải thích ngắn gọn: dữ liệu lấy từ hàm nào trong `api.js`, sự kiện nào chạy khi bấm nút, validation chặn ở dòng nào (với SV1 giải thích thêm công thức/logic Canvas hoặc Stepper/Timer; với SV2 giải thích tính điểm/CRUD; với SV3 giải thích phân quyền/shell).
5. **Sửa trực tiếp tại chỗ (1 phút):** Sửa 1 chi tiết nhỏ ngay trước camera (ví dụ: thêm 1 dòng nhãn, đổi màu nút, thêm bộ lọc hoặc thêm kiểm tra điều kiện), lưu file, tải lại trình duyệt để chứng minh thay đổi có hiệu lực thật.
6. **Commit thay đổi lên GitHub (30 giây):** Mở terminal chạy `git status` → `git add` → `git commit -m "..."` → `git push`, nói rõ task và nhánh đang làm.
7. **Ghi nhật ký AI (nếu có dùng AI hỗ trợ màn hình đó):** Cập nhật ngay vào `docs/ai-usage-report.md` (công cụ, prompt, phần tự sửa, cách kiểm chứng, điều học được).

> **Luyện bảo vệ 5–10 phút mỗi tuần:** Cuối tuần, 3 người xoay vòng đặt 1 yêu cầu sửa nhanh cho nhau (ví dụ: *thêm 1 bộ lọc mới, đổi 1 bảng sang card trên mobile, thêm 1 trường + validation, xử lý trạng thái mảng rỗng*) và tự sửa trong 10 phút không nhìn bài giải.

---

## 5. Lộ trình 6 tuần chi tiết & Kiểm thử tích hợp

### 5.1. Lịch làm việc 6 tuần (nhóm điền ngày thật vào cột Thời gian)

| Tuần | Mục tiêu chung | SV1 (PHAM BA CHUNG) | SV2 (NGUYEN PHUONG CHINH) | SV3 (NGUYEN VAN TAI) | Đầu ra nghiệm thu cuối tuần |
| :-: | --- | --- | --- | --- | --- |
| **Tuần 1** | Chốt Thiết kế & Nền tảng | Import & chốt Figma 8 trang Khách/SV; dựng thử `js/graph/*` | Import & chốt Figma 6 trang GV/TB; chốt `docs/data-contract.md`, `db.json`, bản `api.js` tối thiểu | Lập Repo/nhánh `dev`/Board; chốt Figma Design System + Sitemap + 10 trang Admin/Auth; dựng CSS nền + Shell | Cả 3 người duyệt xong Figma; `api.js` + `shell.js` chạy được trên `dev` |
| **Tuần 2** | **Luồng xuyên suốt đầu tiên** | Hoàn thiện `lesson-view.html` (đồ thị 3 chế độ) + `practice.html` bản nháp/nộp bài | Hoàn thiện `lesson-editor.html` (nhúng đồ thị) + `assignment-manager.html` + `grading.html` cơ bản | Hoàn thiện `login.html` + phân quyền `permissions.js` + `admin-courses.html` | **Demo E2E chạy thật:** SV3 tạo khóa/chương → SV2 đăng bài & giao bài → SV1 học & nộp → SV2 chấm → SV1 xem kết quả |
| **Tuần 3** | Mở rộng CRUD & Trực quan | Hoàn thiện `index.html`, `courses.html`, `gallery.html` + Stepper Tiến/Lùi + upload ảnh IndexedDB | Hoàn thiện `question-bank.html` + đầy đủ CRUD bài tập/đề + hoàn chỉnh `lesson-editor.html` | Hoàn thiện `register.html` (pending) + `admin-users.html` (duyệt/từ chối/khóa) + `profile.html` | Đủ CRUD & 2/3 học liệu trực quan (Đồ thị + Stepper); bắt đầu quay OBS các trang đã ổn định |
| **Tuần 4** | **Đủ 24/24 màn hình** | Hoàn thiện `exam-taking.html` (đồng hồ bền) + `flashcards.html` (lật thẻ + câu đố) + `my-progress.html` | Hoàn thiện `grading.html` (xem ảnh phóng to + thông báo) + `class-stats.html` + `notifications.html` | Hoàn thiện `admin-dashboard.html` + `settings.html` (rỗng/lỗi/reset) + `forgot-password.html` + `403/404` | Đủ 24/24 màn hình trên `dev`; đủ 3 hình thức trực quan bắt buộc; toàn bộ luồng khép kín |
| **Tuần 5** | Kiểm thử, Responsive & OBS | Fix responsive mobile + trạng thái rỗng/lỗi 8 trang; quay xong `CHUNG-01..08` | Kiểm tra chéo toàn bộ điểm/trạng thái/ID; quay xong `CHINH-01..06` | Chạy 8 kịch bản tích hợp; cập nhật `README.md`, `docs/screen-list.md`, `docs/ai-usage-report.md`; quay xong `TAI-01..10` | Đủ 24/24 video OBS, đủ PR/Board, 0 lỗi chặn luồng |
| **Tuần 6** | Tổng duyệt & Bảo vệ | Diễn tập giải thích Canvas, Stepper, Timer, Flashcard + sửa nóng 10 phút | Diễn tập giải thích `db.json`, `api.js`, CRUD, chấm tự luận + sửa nóng 10 phút | Diễn tập giải thích Auth, Shell, Admin, ghép `dev → main` + sửa nóng 10 phút | Reset dữ liệu sạch, test lại 1 lượt toàn bộ từ đầu đến cuối, sẵn sàng bảo vệ |

### 5.2. 8 kịch bản kiểm thử tích hợp bắt buộc trước khi merge `dev` → `main`

| # | Kịch bản test | Người chạy | Kết quả bắt buộc phải đúng |
| :-: | --- | --- | --- |
| 1 | `register` (tạo SV mới) → thử `login` → Admin `admin-users` duyệt → `login` lại | SV3 | Lúc chờ duyệt bị chặn có thông báo rõ; sau khi duyệt đăng nhập thành công đúng vai trò Sinh viên |
| 2 | Admin `admin-courses` tạo chương → GV `lesson-editor` xuất bản bài → SV `lesson-view` mở học | SV3 → SV2 → SV1 | Bài ở trạng thái `draft` không hiện với SV; bài `published` hiện ngay đúng chương |
| 3 | SV `practice` nhập đáp án + đính kèm ảnh → `Lưu nháp` → F5 → `Nộp bài` | SV1 | F5 giữ nguyên chữ và ảnh; sau khi nộp đổi thành `Chờ chấm` (`score: null`), không sửa lại được lượt đã nộp |
| 4 | GV `grading` mở bài vừa nộp → xem ảnh phóng to → nhập điểm tự luận & nhận xét → Lưu | SV2 → SV1 | SV mở `notifications` thấy thông báo mới; mở `my-progress` thấy đúng điểm tổng & nhận xét |
| 5 | SV `exam-taking` bấm bắt đầu → F5 tải lại trang → đợi hết giờ | SV1 | Đồng hồ không quay lại từ đầu; về `00:00` tự nộp đúng 1 lần; tự luận vẫn ở trạng thái chờ chấm |
| 6 | SV `lesson-view` kiểm tra đồ thị + `practice` bấm Tiến/Lùi + `flashcards` bấm Space/trắc nghiệm | SV1 | `f(x)=x²` tại `a=1` ra `f'(1)=2.000`; Stepper highlight đúng bước; Flashcard lật mượt và chấm đúng/sai |
| 7 | Admin lưu trữ khóa / GV đóng bài đã có bài nộp | SV3, SV2 | Ngừng nhận bài làm mới nhưng không làm mất lịch sử điểm của sinh viên trong `my-progress` |
| 8 | Vào `settings` bật `Trạng thái rỗng` / `Trạng thái lỗi` → mở trang đích → thu nhỏ màn hình `390px` | Cả 3 | Giao diện hiển thị thông báo rỗng/lỗi sạch sẽ, không vỡ chữ, không tràn ngang, điều hướng bằng phím Tab hoạt động tốt |

### 5.3. Checklist nghiệm thu cuối kỳ (đối chiếu thang điểm đề bài)

- [ ] **Nghiệp vụ & Frontend (30%):** Đủ 24/24 màn hình, đủ 4 vai trò, CRUD có ý nghĩa, tìm kiếm/lọc/validation đầy đủ, responsive Desktop/Tablet/Mobile, trạng thái tải/rỗng/lỗi rõ ràng.
- [ ] **Truyền đạt kiến thức trực quan (25%):** Đủ 3 hình thức bắt buộc hoạt động mượt: (1) Đồ thị động Canvas 2D 3 chế độ, (2) Lời giải từng bước Tiến/Lùi có highlight, (3) Flashcard 2 mặt + Trắc nghiệm nhanh.
- [ ] **Video OBS & Khả năng làm lại (30%):** Đủ 24 video riêng lẻ (`CHUNG-01..08`, `CHINH-01..06`, `TAI-01..10`), mỗi video có đủ 7 phần (mặt/giọng, Figma, code, demo, sửa trực tiếp, commit, làm lại được).
- [ ] **GitHub, Board & Khai báo AI (15%):** Nhánh `main`/`dev`/`feature/*` rõ ràng, PR có review thật từ thành viên khác, Board Trello/Jira/Notion khớp task/PR/OBS, hoàn thiện `docs/ai-usage-report.md` trung thực.

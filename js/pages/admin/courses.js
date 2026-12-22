import * as api from '../../api.js';
import {
    esc,
    link,
    heading,
    input,
    textarea,
    select,
    options,
    states,
    errorBox,
    bindForm,
    toast,
    badge,
    empty,
    on,
    table,
    modal,
    closeModal,
    confirmAction
} from '../../ui.js';

function courseForm(ctx, course) {
    const teachers = api.list('users').filter((user) => {
        return user.role === 'teacher' && user.status === 'active';
    });

    modal(
        course ? 'Sửa khóa học' : 'Tạo khóa học',
        `
            <form id="course-form">
                ${input('title', 'Tên khóa học *', course?.title || '', 'text', 'required')}
                ${input('code', 'Mã khóa học *', course?.code || '', 'text', 'required')}
                ${input('semester', 'Học kỳ *', course?.semester || 'HK1 2026-2027', 'text', 'required')}
                ${textarea('description', 'Mô tả', course?.description || '')}
                ${select('instructorId', 'Giảng viên phụ trách *', options(teachers, course?.instructorId, 'fullName'))}
                ${select('status', 'Trạng thái', states(['active', 'archived'], course?.status || 'active'))}
                ${errorBox()}
                <div class="actions">
                    <button class="primary" type="submit">Lưu khóa học</button>
                </div>
            </form>
        `
    );

    bindForm('course-form', (payload) => {
        api.courseSave(payload, course?.id);
        closeModal();
        toast('Đã lưu khóa học.');
        ctx.refresh();
    });
}

function chapterForm(ctx, course, chapter) {
    modal(
        chapter ? 'Sửa chương' : 'Thêm chương',
        `
            <form id="chapter-form">
                ${input('title', 'Tên chương *', chapter?.title || '', 'text', 'required')}
                ${textarea('summary', 'Mô tả', chapter?.summary || '')}
                ${errorBox()}
                <div class="actions">
                    <button class="primary" type="submit">Lưu chương</button>
                </div>
            </form>
        `
    );

    bindForm('chapter-form', (payload) => {
        api.chapterSave(
            {
                ...payload,
                courseId: course.id,
                status: chapter?.status || 'active'
            },
            chapter?.id
        );
        closeModal();
        toast('Đã lưu chương.');
        ctx.refresh();
    });
}

export function courses(ctx) {
    const items = api.list('courses');

    ctx.html(`
        ${heading(
            'Khóa học & chương',
            'Quản lý chương trình và sắp xếp học liệu.',
            '<button class="primary" id="new-course">Tạo khóa học</button>'
        )}
        <div class="toolbar">
            <input
                id="course-search"
                aria-label="Tìm khóa học"
                placeholder="Tìm tên hoặc mã khóa"
            >
            <select id="course-status" aria-label="Trạng thái">
                <option value="">Tất cả trạng thái</option>
                ${states(['active', 'archived'], '')}
            </select>
        </div>
        <section class="card" id="admin-course-table"></section>
        <section class="card" style="margin-top: 24px" id="chapters-panel"></section>
    `);

    const paint = () => {
        const query = document.getElementById('course-search').value.toLowerCase();
        const state = document.getElementById('course-status').value;

        const filteredCourses = items.filter((course) => {
            const matchesText = (course.title + ' ' + course.code).toLowerCase().includes(query);
            const matchesStatus = !state || course.status === state;

            return matchesText && matchesStatus;
        });

        const rows = filteredCourses.map((course) => {
            const instructor = api.get('users', course.instructorId);
            const nextStatus = course.status === 'active' ? 'archived' : 'active';
            const toggleLabel = course.status === 'active' ? 'Lưu trữ' : 'Khôi phục';

            return [
                `${esc(course.title)}<br><small>${esc(course.code)}</small>`,
                esc(course.semester),
                esc(instructor?.fullName || 'Chưa phân công'),
                badge(course.status),
                `
                    <div class="actions">
                        <button data-edit-course="${esc(course.id)}">Sửa</button>
                        ${link('admin-courses', 'Chương', { id: course.id })}
                        <button data-course-state="${esc(course.id)}" data-status="${nextStatus}">
                            ${toggleLabel}
                        </button>
                    </div>
                `
            ];
        });

        document.getElementById('admin-course-table').innerHTML = table(
            ['Khóa học', 'Học kỳ', 'Giảng viên', 'Trạng thái', 'Thao tác'],
            rows
        );

        on('[data-edit-course]', 'click', (_, button) => {
            courseForm(ctx, api.get('courses', button.dataset.editCourse));
        });

        on('[data-course-state]', 'click', async (_, button) => {
            const confirmed = await confirmAction(
                'Cập nhật trạng thái khóa?',
                'Lưu trữ ngừng nhận đăng ký/lượt làm mới và giữ nguyên lịch sử học tập.'
            );

            if (confirmed) {
                api.changeStatus('courses', button.dataset.courseState, button.dataset.status);
                ctx.refresh();
            }
        });
    };

    on('#new-course', 'click', () => {
        courseForm(ctx);
    });
    on('#course-search', 'input', paint);
    on('#course-status', 'change', paint);
    paint();

    const selectedCourse = items.find((course) => {
        return course.id === ctx.param('id');
    }) || items[0];
    const panel = document.getElementById('chapters-panel');

    if (!selectedCourse) {
        panel.innerHTML = empty('Chưa có khóa học.');
        return;
    }

    const chapters = api.list('chapters')
        .filter((chapter) => {
            return chapter.courseId === selectedCourse.id;
        })
        .sort((a, b) => {
            return a.order - b.order;
        });

    const chapterRows = chapters.map((chapter, index) => {
        const lessonCount = api.list('lessons').filter((lesson) => {
            return lesson.chapterId === chapter.id;
        }).length;
        const nextStatus = chapter.status === 'active' ? 'cancelled' : 'active';
        const toggleLabel = chapter.status === 'active' ? 'Hủy chương' : 'Khôi phục';

        return [
            index + 1,
            esc(chapter.title),
            lessonCount,
            badge(chapter.status),
            `
                <div class="actions">
                    <button
                        aria-label="Đưa chương lên"
                        data-move="${esc(chapter.id)}"
                        data-delta="-1"
                        ${index === 0 ? 'disabled' : ''}
                    >
                        Lên
                    </button>
                    <button
                        aria-label="Đưa chương xuống"
                        data-move="${esc(chapter.id)}"
                        data-delta="1"
                        ${index === chapters.length - 1 ? 'disabled' : ''}
                    >
                        Xuống
                    </button>
                    <button data-edit-chapter="${esc(chapter.id)}">Sửa</button>
                    <button data-chapter-state="${esc(chapter.id)}" data-status="${nextStatus}">
                        ${toggleLabel}
                    </button>
                </div>
            `
        ];
    });

    panel.innerHTML = `
        <div class="page-heading">
            <div>
                <h2>${esc(selectedCourse.title)}</h2>
                <p>Chương trình học</p>
            </div>
            <button id="new-chapter">Thêm chương</button>
        </div>
        ${table(['Thứ tự', 'Chương', 'Bài giảng', 'Trạng thái', 'Thao tác'], chapterRows)}
    `;

    on('#new-chapter', 'click', () => {
        chapterForm(ctx, selectedCourse);
    });

    on('[data-edit-chapter]', 'click', (_, button) => {
        chapterForm(ctx, selectedCourse, api.get('chapters', button.dataset.editChapter));
    });

    on('[data-move]', 'click', (_, button) => {
        api.moveChapter(button.dataset.move, Number(button.dataset.delta));
        ctx.refresh();
    });

    on('[data-chapter-state]', 'click', async (_, button) => {
        const confirmed = await confirmAction(
            'Cập nhật chương?',
            'Không xóa bài giảng hoặc bài nộp liên quan.'
        );

        if (confirmed) {
            api.changeStatus('chapters', button.dataset.chapterState, button.dataset.status);
            ctx.refresh();
        }
    });
}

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
    date,
    number,
    empty,
    on,
    table,
    modal,
    closeModal,
    confirmAction
} from '../../ui.js';
import {
    owned,
    mine,
    courseSelect,
    localDate
} from './helpers.js';

function targetForm(ctx, kind, target) {
    const hasActiveCourse = owned().some((course) => {
        return course.status === 'active';
    });

    if (!hasActiveCourse) {
        throw Error('Chưa có khóa học hoạt động.');
    }

    const isExam = kind === 'exam';
    const nextWeek = new Date(Date.now() + 7 * 86400000);

    const scheduleFields = isExam
        ? `
            ${input('durationMinutes', 'Thời lượng (phút) *', target?.durationMinutes || 45, 'number', 'required min="1" max="240"')}
            <div class="form-row">
                <div>
                    ${input('startAt', 'Bắt đầu · giờ Việt Nam *', localDate(target?.startAt || new Date()), 'datetime-local', 'required')}
                </div>
                <div>
                    ${input('endAt', 'Kết thúc · giờ Việt Nam *', localDate(target?.endAt || nextWeek), 'datetime-local', 'required')}
                </div>
            </div>
        `
        : input('dueAt', 'Hạn nộp · giờ Việt Nam *', localDate(target?.dueAt || nextWeek), 'datetime-local', 'required');

    modal(
        (target ? 'Sửa ' : 'Tạo ') + (isExam ? 'đề kiểm tra' : 'bài tập'),
        `
            <form id="target-form">
                ${input('title', 'Tiêu đề *', target?.title || '', 'text', 'required')}
                ${courseSelect(target?.courseId)}
                ${!isExam ? select('lessonId', 'Bài giảng *', '') : ''}
                ${textarea('description', 'Mô tả', target?.description || '')}
                ${scheduleFields}
                ${input('maxAttempts', 'Số lượt tối đa *', target?.maxAttempts || 1, 'number', 'required min="1" max="10"')}
                <fieldset>
                    <legend style="margin-top: 18px">Chọn câu hỏi trong khóa học</legend>
                    <div id="choose-questions"></div>
                </fieldset>
                ${errorBox()}
                <div class="actions">
                    <button class="primary" type="submit">Lưu và giao bài</button>
                </div>
            </form>
        `
    );

    const form = document.getElementById('target-form');

    const updateDependentFields = () => {
        const selectedCourseId = form.elements.courseId.value;

        if (!isExam) {
            const courseLessons = mine('lessons').filter((lesson) => {
                return lesson.courseId === selectedCourseId && lesson.status !== 'closed';
            });
            form.elements.lessonId.innerHTML = options(courseLessons, target?.lessonId);
        }

        const courseQuestions = mine('questions').filter((question) => {
            return question.courseId === selectedCourseId && question.status === 'active';
        });

        document.getElementById('choose-questions').innerHTML =
            courseQuestions
                .map((question) => {
                    const checked = target?.questionIds.includes(question.id) ? 'checked' : '';
                    const typeText = question.type === 'mcq' ? 'Trắc nghiệm' : 'Tự luận';

                    return `
                        <label class="check">
                            <input
                                type="checkbox"
                                name="questionIds"
                                value="${esc(question.id)}"
                                ${checked}
                            >
                            <span>
                                ${esc(question.prompt)}<br>
                                <small>${esc(typeText)} · Trọng số ${number(question.points)}</small>
                            </span>
                        </label>
                    `;
                })
                .join('') || empty('Chưa có câu hỏi hoạt động.');
    };

    on('#courseId', 'change', updateDependentFields);
    updateDependentFields();

    bindForm('target-form', (payload, formElement) => {
        api.targetSave(
            kind,
            {
                title: payload.title,
                courseId: payload.courseId,
                lessonId: payload.lessonId || null,
                description: payload.description,
                questionIds: new FormData(formElement).getAll('questionIds'),
                maxAttempts: payload.maxAttempts,
                durationMinutes: payload.durationMinutes,
                startAt: payload.startAt ? new Date(payload.startAt + ':00+07:00').toISOString() : null,
                endAt: payload.endAt ? new Date(payload.endAt + ':00+07:00').toISOString() : null,
                dueAt: payload.dueAt ? new Date(payload.dueAt + ':00+07:00').toISOString() : null,
                status: target?.status || 'open'
            },
            target?.id
        );

        closeModal();
        toast('Đã lưu và giao học liệu.');
        ctx.refresh();
    });
}

export function assignments(ctx) {
    const kind = ctx.param('kind') === 'exam' ? 'exam' : 'assignment';
    const isExam = kind === 'exam';
    const entity = isExam ? 'exams' : 'assignments';

    ctx.html(`
        ${heading(
            'Bài tập & đề kiểm tra',
            'Chọn câu hỏi, đặt lịch và theo dõi bài nộp.',
            `<button id="new-target" class="primary">Tạo ${isExam ? 'đề kiểm tra' : 'bài tập'}</button>`
        )}
        <div class="switches">
            ${link('assignment-manager', 'Bài tập', { kind: 'assignment' }, !isExam)}
            ${link('assignment-manager', 'Đề kiểm tra', { kind: 'exam' }, isExam)}
        </div>
        <div class="toolbar">
            <input id="target-search" aria-label="Tìm bài" placeholder="Tìm bài tập hoặc đề">
            <select id="target-status" aria-label="Trạng thái">
                <option value="">Tất cả trạng thái</option>
                ${states(isExam ? ['open', 'cancelled'] : ['open', 'closed'], '')}
            </select>
        </div>
        <section class="card" id="target-table"></section>
    `);

    const paint = () => {
        const query = document.getElementById('target-search').value.toLowerCase();
        const status = document.getElementById('target-status').value;

        const filtered = mine(entity).filter((item) => {
            const matchesTitle = item.title.toLowerCase().includes(query);
            const matchesStatus = !status || item.status === status;

            return matchesTitle && matchesStatus;
        });

        const rows = filtered.map((item) => {
            const nextStatus = item.status === 'open'
                ? (isExam ? 'cancelled' : 'closed')
                : 'open';
            const toggleLabel = item.status === 'open'
                ? (isExam ? 'Hủy đề' : 'Đóng bài')
                : 'Mở lại';

            return [
                esc(item.title),
                `${item.questionIds.length} câu · ${item.maxAttempts || 1} lượt`,
                isExam ? date(item.startAt) + ' – ' + date(item.endAt) : date(item.dueAt),
                badge(item.status),
                `
                    <div class="actions">
                        <button data-edit-target="${esc(item.id)}">Sửa</button>
                        ${link('grading', 'Bài nộp', { target: item.id })}
                        <button data-target-state="${esc(item.id)}" data-status="${nextStatus}">
                            ${toggleLabel}
                        </button>
                    </div>
                `
            ];
        });

        document.getElementById('target-table').innerHTML = table(
            ['Tiêu đề', 'Số câu / lượt', 'Hạn nộp hoặc lịch', 'Trạng thái', 'Thao tác'],
            rows
        );

        on('[data-edit-target]', 'click', (_, button) => {
            targetForm(ctx, kind, api.get(entity, button.dataset.editTarget));
        });

        on('[data-target-state]', 'click', async (_, button) => {
            const confirmed = await confirmAction(
                'Cập nhật trạng thái?',
                'Ngừng nhận bài mới khi đóng/hủy. Lịch sử bài nộp được giữ.'
            );

            if (confirmed) {
                api.changeStatus(entity, button.dataset.targetState, button.dataset.status);
                paint();
            }
        });
    };

    on('#new-target', 'click', () => {
        targetForm(ctx, kind);
    });
    on('#target-search', 'input', paint);
    on('#target-status', 'change', paint);
    paint();
}

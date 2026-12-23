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
    confirmAction
} from '../../ui.js';
import {
    graphMarkup,
    mountGraph
} from '../../graph.js';
import {
    owned,
    mine,
    courseSelect
} from './helpers.js';

function lessonEditor(ctx, lesson) {
    const activeCourses = owned().filter((course) => {
        return course.status === 'active';
    });

    if (!activeCourses.length) {
        ctx.html(empty('Chưa có khóa học hoạt động được phân công.'));
        return;
    }

    ctx.html(`
        ${heading(
            lesson ? 'Chỉnh sửa bài giảng' : 'Soạn bài giảng',
            'Kiểm tra nội dung và đồ thị trước khi xuất bản.',
            link('lesson-editor', 'Về danh sách')
        )}
        <form id="lesson-form">
            <div class="split">
                <section class="card">
                    ${input('title', 'Tên bài giảng *', lesson?.title || '', 'text', 'required maxlength="180"')}
                    <div class="form-row">
                        <div>${courseSelect(lesson?.courseId)}</div>
                        <div>${select('chapterId', 'Chương *', '')}</div>
                    </div>
                    ${input('summary', 'Mục tiêu / tóm tắt', lesson?.summary || '')}
                    ${textarea(
                        'content',
                        'Nội dung bài học * (mỗi đoạn một dòng)',
                        lesson?.contentBlocks?.join('\n') || '',
                        'required'
                    )}
                    ${input(
                        'estimatedMinutes',
                        'Thời gian học (phút)',
                        lesson?.estimatedMinutes || 20,
                        'number',
                        'required min="1" max="240"'
                    )}
                    ${select('status', 'Trạng thái', states(['draft', 'published', 'closed'], lesson?.status || 'draft'))}
                    ${errorBox()}
                    <div class="actions">
                        <button type="submit" class="primary">Lưu bài giảng</button>
                        <button id="publish-lesson" type="button">Xuất bản</button>
                        <button id="preview-lesson" type="button">Xem trước</button>
                    </div>
                </section>

                <section class="card">
                    <h2>Đồ thị nhúng (tùy chọn)</h2>
                    <label class="check" style="margin-bottom: 14px">
                        <input
                            type="checkbox"
                            name="includeGraph"
                            id="include-graph"
                            ${!lesson || lesson.graphConfig ? 'checked' : ''}
                        >
                        Đính kèm đồ thị tương tác cho bài giảng này
                    </label>
                    <div id="editor-graph-wrap">
                        ${graphMarkup('editor-graph')}
                    </div>
                </section>
            </div>
        </form>
    `);

    const form = document.getElementById('lesson-form');

    const updateChapters = () => {
        const previousValue = form.elements.chapterId.value;
        const courseChapters = api.list('chapters').filter((chapter) => {
            return chapter.courseId === form.elements.courseId.value && chapter.status === 'active';
        });

        form.elements.chapterId.innerHTML = options(courseChapters, lesson?.chapterId || previousValue);
    };

    on('#courseId', 'change', updateChapters);
    updateChapters();

    const toggleGraphWrap = () => {
        const wrap = document.getElementById('editor-graph-wrap');
        const checkbox = document.getElementById('include-graph');

        if (wrap && checkbox) {
            wrap.hidden = !checkbox.checked;
        }
    };

    on('#include-graph', 'change', toggleGraphWrap);
    toggleGraphWrap();

    ctx.addCleanup(
        mountGraph(document.querySelector('.graph-widget'), {
            ...lesson?.graphConfig,
            ...lesson?.graphConfig?.params
        })
    );

    bindForm('lesson-form', (payload) => {
        const graphRoot = document.querySelector('.graph-widget');
        const includeGraph = payload.includeGraph === 'on';
        const readControl = (name) => {
            return graphRoot.querySelector(`[name="${name}"]`).value;
        };

        api.lessonSave(
            {
                title: payload.title,
                courseId: payload.courseId,
                chapterId: payload.chapterId,
                summary: payload.summary,
                contentBlocks: payload.content
                    .split('\n')
                    .map((line) => {
                        return line.trim();
                    })
                    .filter(Boolean),
                estimatedMinutes: payload.estimatedMinutes,
                status: payload.status,
                graphConfig: includeGraph
                    ? {
                        mode: readControl('mode'),
                        presetKey: readControl('preset'),
                        zoom: Number(readControl('zoom')),
                        params: {
                            a: Number(readControl('a')),
                            b: Number(readControl('b')),
                            dx: Number(readControl('b')),
                            n: Number(readControl('n')),
                            zoom: Number(readControl('zoom'))
                        }
                    }
                    : null
            },
            lesson?.id
        );

        toast('Đã lưu bài giảng.');
        ctx.setParams({
            id: '',
            new: ''
        });
    });

    on('#publish-lesson', 'click', () => {
        form.elements.status.value = 'published';
        form.requestSubmit();
    });

    on('#preview-lesson', 'click', () => {
        const payload = Object.fromEntries(new FormData(form));
        const dialog = modal(
            payload.title || 'Bài giảng chưa có tên',
            `
                <p>${esc(payload.summary)}</p>
                <div class="lesson-text">${esc(payload.content)}</div>
            `
        );

        dialog.setAttribute('aria-label', 'Xem trước bài giảng');
    });
}

export function lessons(ctx) {
    const allLessons = mine('lessons');
    const record = allLessons.find((item) => {
        return item.id === ctx.param('id');
    });

    if (ctx.param('new') || record) {
        lessonEditor(ctx, record);
        return;
    }

    ctx.html(`
        ${heading(
            'Bài giảng',
            'Soạn học liệu trực quan và xuất bản cho sinh viên.',
            link('lesson-editor', 'Tạo bài giảng', { new: 1 }, true)
        )}
        <div class="toolbar">
            <input id="lesson-search" placeholder="Tìm bài giảng" aria-label="Tìm bài giảng">
            <select id="lesson-status" aria-label="Trạng thái">
                <option value="">Tất cả trạng thái</option>
                ${states(['draft', 'published', 'closed'], '')}
            </select>
        </div>
        <section class="card" id="lesson-table"></section>
    `);

    const paint = () => {
        const search = document.getElementById('lesson-search').value.toLowerCase();
        const status = document.getElementById('lesson-status').value;

        const filtered = allLessons.filter((item) => {
            const matchesTitle = item.title.toLowerCase().includes(search);
            const matchesStatus = !status || item.status === status;

            return matchesTitle && matchesStatus;
        });

        const rows = filtered.map((item) => {
            const nextStatus = item.status === 'closed' ? 'draft' : 'closed';
            const toggleLabel = item.status === 'closed' ? 'Khôi phục nháp' : 'Đóng bài';

            return [
                esc(item.title),
                esc(api.get('courses', item.courseId)?.title),
                badge(item.status),
                `
                    <div class="actions">
                        ${link('lesson-editor', 'Sửa', { id: item.id })}
                        <button data-lesson-status="${esc(item.id)}" data-status="${nextStatus}">
                            ${toggleLabel}
                        </button>
                    </div>
                `
            ];
        });

        document.getElementById('lesson-table').innerHTML = table(
            ['Bài giảng', 'Khóa học', 'Trạng thái', 'Thao tác'],
            rows
        );

        on('[data-lesson-status]', 'click', async (_, button) => {
            const confirmed = await confirmAction(
                'Cập nhật trạng thái bài giảng?',
                'Đóng bài sẽ ẩn khỏi danh sách học mới; lịch sử được giữ.'
            );

            if (confirmed) {
                api.changeStatus('lessons', button.dataset.lessonStatus, button.dataset.status);
                ctx.refresh();
            }
        });
    };

    on('#lesson-search', 'input', paint);
    on('#lesson-status', 'change', paint);
    paint();
}

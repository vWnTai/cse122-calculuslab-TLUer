import * as api from '../../api.js';
import {
    esc,
    heading,
    input,
    textarea,
    select,
    states,
    errorBox,
    bindForm,
    toast,
    badge,
    number,
    on,
    table,
    modal,
    closeModal,
    confirmAction
} from '../../ui.js';
import {
    owned,
    mine,
    courseSelect
} from './helpers.js';

function questionForm(ctx, question) {
    const activeCourses = owned().filter((course) => {
        return course.status === 'active';
    });

    if (!activeCourses.length) {
        throw Error('Chưa có khóa học hoạt động.');
    }

    const formattedSteps = question?.steps
        ?.map((step) => {
            return step.title + ' | ' + step.detail;
        })
        .join('\n') || '';

    modal(
        question ? 'Sửa câu hỏi' : 'Tạo câu hỏi',
        `
            <form id="question-form">
                ${courseSelect(question?.courseId)}
                ${textarea('prompt', 'Nội dung câu hỏi *', question?.prompt || '', 'required')}
                ${input('topic', 'Chủ đề', question?.topic || '')}
                <div class="form-row">
                    <div>
                        ${select('type', 'Loại', states(['mcq', 'essay'], question?.type || 'mcq'))}
                    </div>
                    <div>
                        ${select('difficulty', 'Độ khó', states(['easy', 'medium', 'hard'], question?.difficulty || 'medium'))}
                    </div>
                </div>
                ${input('points', 'Trọng số điểm *', question?.points || 2.5, 'number', 'required min="0.1" step="0.1" max="100"')}
                <div id="mcq-fields">
                    ${textarea('options', 'Lựa chọn (mỗi dòng một đáp án)', question?.options?.join('\n') || '')}
                    ${input('correctAnswer', 'Đáp án chính xác', question?.correctAnswer || '')}
                </div>
                ${textarea('solutionSteps', 'Lời giải từng bước (mỗi dòng: tên bước | giải thích)', formattedSteps)}
                ${errorBox()}
                <div class="actions">
                    <button class="primary" type="submit">Lưu câu hỏi</button>
                </div>
            </form>
        `
    );

    const form = document.getElementById('question-form');

    const toggleMcqFields = () => {
        document.getElementById('mcq-fields').hidden = form.elements.type.value !== 'mcq';
    };

    on('#type', 'change', toggleMcqFields);
    toggleMcqFields();

    bindForm('question-form', (payload) => {
        const parsedOptions = payload.type === 'mcq'
            ? payload.options
                .split('\n')
                .map((value) => {
                    return value.trim();
                })
                .filter(Boolean)
            : [];

        const parsedSteps = payload.solutionSteps
            .split('\n')
            .filter((line) => {
                return line.trim();
            })
            .map((line, index) => {
                const [head, ...rest] = line.split('|');

                return {
                    title: rest.length ? head.trim() : 'Bước ' + (index + 1),
                    detail: rest.length ? rest.join('|').trim() : head.trim()
                };
            });

        api.questionSave(
            {
                ...payload,
                options: parsedOptions,
                steps: parsedSteps
            },
            question?.id
        );

        closeModal();
        toast('Đã lưu câu hỏi.');
        ctx.refresh();
    });
}

export function bank(ctx) {
    ctx.html(`
        ${heading(
            'Ngân hàng câu hỏi',
            'Quản lý câu hỏi, đáp án và lời giải theo từng bước.',
            '<button id="new-question" class="primary">Tạo câu hỏi</button>'
        )}
        <div class="toolbar">
            <input id="q-search" placeholder="Tìm nội dung hoặc chủ đề" aria-label="Tìm câu hỏi">
            <select id="q-difficulty" aria-label="Độ khó">
                <option value="">Tất cả độ khó</option>
                ${states(['easy', 'medium', 'hard'], '')}
            </select>
            <select id="q-type" aria-label="Loại câu hỏi">
                <option value="">Tất cả loại</option>
                ${states(['mcq', 'essay'], '')}
            </select>
        </div>
        <section class="card" id="questions-table"></section>
    `);

    const paint = () => {
        const search = document.getElementById('q-search').value.toLowerCase();
        const difficulty = document.getElementById('q-difficulty').value;
        const type = document.getElementById('q-type').value;

        const filtered = mine('questions').filter((question) => {
            const matchesText = (question.prompt + ' ' + question.topic).toLowerCase().includes(search);
            const matchesDifficulty = !difficulty || question.difficulty === difficulty;
            const matchesType = !type || question.type === type;

            return matchesText && matchesDifficulty && matchesType;
        });

        const rows = filtered.map((question) => {
            const nextStatus = question.status === 'archived' ? 'active' : 'archived';
            const toggleLabel = question.status === 'archived' ? 'Khôi phục' : 'Lưu trữ';

            return [
                esc(question.prompt),
                badge(question.type) + ' ' + badge(question.difficulty),
                number(question.points),
                badge(question.status),
                `
                    <div class="actions">
                        <button data-edit-question="${esc(question.id)}">Sửa</button>
                        <button data-archive-question="${esc(question.id)}" data-status="${nextStatus}">
                            ${toggleLabel}
                        </button>
                    </div>
                `
            ];
        });

        document.getElementById('questions-table').innerHTML = table(
            ['Nội dung', 'Loại / độ khó', 'Trọng số', 'Trạng thái', 'Thao tác'],
            rows
        );

        on('[data-edit-question]', 'click', (_, button) => {
            questionForm(ctx, api.get('questions', button.dataset.editQuestion));
        });

        on('[data-archive-question]', 'click', async (_, button) => {
            const confirmed = await confirmAction(
                'Cập nhật câu hỏi?',
                'Bài đã bắt đầu giữ bản chụp câu hỏi tại thời điểm làm bài.'
            );

            if (confirmed) {
                api.changeStatus('questions', button.dataset.archiveQuestion, button.dataset.status);
                paint();
            }
        });
    };

    on('#q-search', 'input', paint);
    on('#q-difficulty, #q-type', 'change', paint);
    on('#new-question', 'click', () => {
        questionForm(ctx);
    });
    paint();
}

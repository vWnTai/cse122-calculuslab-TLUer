import * as api from '../../api.js';
import {
    esc,
    mathText,
    link,
    heading,
    input,
    textarea,
    states,
    errorBox,
    bindForm,
    toast,
    badge,
    date,
    number,
    on,
    table,
    confirmAction,
    attachmentCards
} from '../../ui.js';
import { ownedSubmissions } from './helpers.js';

async function gradeDetail(ctx, submission) {
    api.ownSubmission(submission.id);

    const questions = api.questionsFor(submission);
    const maxManual = api.maxManualScore(submission);

    const studentRecord = api.get('students', submission.studentId);
    const userRecord = api.get('users', studentRecord?.userId);

    const questionsHtml = questions
        .map((question, index) => {
            const stepsMarkup = question.steps?.length
                ? `
                    <details>
                        <summary>Lời giải / gợi ý chấm</summary>
                        ${question.steps.map((step) => {
                            return `
                                <div class="step">
                                    <strong>${mathText(step.title)}</strong>
                                    <p>${mathText(step.detail)}</p>
                                </div>
                            `;
                        }).join('')}
                    </details>
                `
                : '';

            return `
                <div class="question">
                    <h3>Câu ${index + 1}. ${mathText(question.prompt)}</h3>
                    <p>${badge(question.type)} · Trọng số ${number(question.points)}</p>
                    <div class="answer-text">
                        ${esc(submission.answers?.[question.id] || 'Không có câu trả lời bằng chữ.')}
                    </div>
                    ${question.type === 'mcq' ? `<p class="muted">Đáp án: ${mathText(question.correctAnswer)}</p>` : ''}
                    ${stepsMarkup}
                </div>
            `;
        })
        .join('');

    const isInvalidated = submission.status === 'invalidated';

    ctx.html(`
        ${heading(
            'Bài làm của ' + (userRecord?.fullName || submission.studentId),
            studentRecord?.studentCode || '',
            link('grading', 'Về danh sách')
        )}
        <div class="split">
            <section class="card">
                <h2>Câu trả lời</h2>
                ${badge(submission.status)}
                ${questionsHtml}
                <h3 style="margin-top: 24px">Ảnh bài giải đính kèm</h3>
                <div id="grading-images" class="attachments"></div>
                ${!submission.attachments?.length ? '<p class="muted">Không có ảnh đính kèm.</p>' : ''}
            </section>

            <aside class="card">
                <h2>Chấm tự luận</h2>
                <p>Trắc nghiệm: <strong>${number(submission.autoScore || 0)} / 10</strong></p>
                <p>Điểm tự luận tối đa: ${number(maxManual)}</p>
                <form id="grading-form">
                    ${input(
                        'manualScore',
                        'Điểm tự luận *',
                        submission.manualScore ?? 0,
                        'number',
                        `required min="0" max="${maxManual}" step="0.01"`
                    )}
                    ${textarea('feedback', 'Nhận xét *', submission.feedback || '', 'required maxlength="3000"')}
                    ${errorBox()}
                    <div class="actions">
                        <button class="primary" type="submit" ${isInvalidated ? 'disabled' : ''}>
                            Lưu điểm & phản hồi
                        </button>
                    </div>
                </form>
                <p class="muted" style="margin-top: 18px">
                    Giảng viên tự đọc bài và ảnh. Không có tính năng AI chấm ảnh.
                </p>
                <button id="invalidate-submission" class="danger" ${isInvalidated ? 'disabled' : ''}>
                    Vô hiệu hóa bài nộp
                </button>
            </aside>
        </div>
    `);

    await attachmentCards(
        document.getElementById('grading-images'),
        submission.attachments || [],
        false,
        null,
        ctx
    );

    bindForm('grading-form', (payload) => {
        api.grade(submission.id, payload.manualScore, payload.feedback);
        toast('Đã lưu điểm và gửi thông báo cho sinh viên.');
        ctx.refresh();
    });

    on('#invalidate-submission', 'click', async () => {
        const confirmed = await confirmAction(
            'Vô hiệu hóa bài nộp?',
            'Bài này sẽ không tính vào thống kê điểm. Lịch sử vẫn được giữ.'
        );

        if (confirmed) {
            api.invalidate(submission.id);
            ctx.refresh();
        }
    });
}

export async function grading(ctx) {
    const submissions = ownedSubmissions();
    const selected = submissions.find((item) => {
        return item.id === ctx.param('id');
    });

    if (selected) {
        await gradeDetail(ctx, selected);
        return;
    }

    ctx.html(`
        ${heading('Chấm bài', 'Đọc câu trả lời, xem ảnh và chấm tự luận thủ công.')}
        <div class="toolbar">
            <input id="grading-search" aria-label="Tìm sinh viên" placeholder="Tên hoặc mã sinh viên">
            <select id="grading-status" aria-label="Trạng thái bài nộp">
                <option value="">Tất cả trạng thái</option>
                ${states(['submitted', 'graded', 'invalidated'], '')}
            </select>
        </div>
        <section class="card" id="grading-table"></section>
    `);

    const paint = () => {
        const query = document.getElementById('grading-search').value.toLowerCase();
        const status = document.getElementById('grading-status').value;
        const targetFilter = ctx.param('target');

        const filtered = submissions.filter((submission) => {
            const studentRecord = api.get('students', submission.studentId);
            const userRecord = api.get('users', studentRecord?.userId);
            const matchesTarget =
                !targetFilter ||
                submission.assignmentId === targetFilter ||
                submission.examId === targetFilter;
            const matchesStatus = !status || submission.status === status;
            const matchesText = (userRecord?.fullName + ' ' + studentRecord?.studentCode)
                .toLowerCase()
                .includes(query);

            return matchesTarget && matchesStatus && matchesText;
        });

        const rows = filtered.map((submission) => {
            const studentRecord = api.get('students', submission.studentId);
            const userRecord = api.get('users', studentRecord?.userId);
            const entity = submission.targetType === 'exam' ? 'exams' : 'assignments';
            const target = api.get(entity, submission.examId || submission.assignmentId);

            return [
                esc(userRecord?.fullName || studentRecord?.studentCode || submission.studentId),
                esc(target?.title),
                date(submission.submittedAt),
                badge(submission.status),
                submission.status === 'graded' ? number(submission.score) : '—',
                link('grading', 'Mở bài', { id: submission.id })
            ];
        });

        document.getElementById('grading-table').innerHTML = table(
            ['Sinh viên', 'Bài làm', 'Ngày nộp', 'Trạng thái', 'Điểm', 'Thao tác'],
            rows
        );
    };

    on('#grading-search', 'input', paint);
    on('#grading-status', 'change', paint);
    paint();
}

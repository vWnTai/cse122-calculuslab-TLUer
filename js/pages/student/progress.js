import * as api from '../../api.js';
import {
    esc,
    link,
    heading,
    badge,
    empty,
    number,
    metric,
    table
} from '../../ui.js';
import { studentCourses } from './helpers.js';

export function progress(ctx) {
    const currentStudent = api.student();
    const courses = studentCourses();
    const completed = api.list('lessonProgress').filter((item) => {
        return item.studentId === currentStudent.id && item.completed;
    });
    const submissions = api.list('submissions').filter((item) => {
        return item.studentId === currentStudent.id;
    });
    const graded = submissions.filter((item) => {
        return item.status === 'graded';
    });

    const averageScore = graded.length
        ? number(
            graded.reduce((sum, item) => {
                return sum + Number(item.score);
            }, 0) / graded.length
        ) + '/10'
        : 'Chưa có điểm';

    const courseProgressCards = courses
        .map((course) => {
            const courseLessons = api.list('lessons').filter((item) => {
                return item.courseId === course.id && item.status === 'published';
            });
            const completedCount = courseLessons.filter((item) => {
                return completed.some((prog) => {
                    return prog.lessonId === item.id;
                });
            }).length;
            const percent = courseLessons.length
                ? Math.round((completedCount / courseLessons.length) * 100)
                : 0;

            return `
                <section class="card">
                    <h2>${esc(course.title)}</h2>
                    <p>${completedCount}/${courseLessons.length} bài · ${percent}%</p>
                    <div
                        class="progress"
                        role="progressbar"
                        aria-valuenow="${percent}"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-label="Tiến độ ${esc(course.title)}"
                    >
                        <span style="width: ${percent}%"></span>
                    </div>
                    ${link('lesson-view', 'Tiếp tục học', { course: course.id })}
                </section>
            `;
        })
        .join('');

    const historyRows = submissions.map((item) => {
        const entity = item.targetType === 'exam' ? 'exams' : 'assignments';
        const target = api.get(entity, item.examId || item.assignmentId);
        const pageName = item.targetType === 'exam' ? 'exam-taking' : 'practice';
        const actionText = item.status === 'draft' ? 'Làm tiếp' : 'Xem bài';

        return [
            esc(target?.title || 'Học liệu đã lưu trữ'),
            item.targetType === 'exam' ? 'Kiểm tra' : 'Bài tập',
            badge(item.status),
            item.status === 'graded' ? number(item.score) : 'Chưa có điểm tổng',
            esc(item.feedback || '—'),
            link(pageName, actionText, { id: target?.id, submission: item.id })
        ];
    });

    ctx.html(`
        ${heading('Tiến độ của tôi', 'Mỗi bước học đều được ghi nhận.')}
        <div class="grid">
            ${metric('Bài đã học', completed.length)}
            ${metric('Bài đã được chấm', graded.length)}
            ${metric('Điểm trung bình', averageScore)}
        </div>

        <div class="grid two" style="margin-top: 24px">
            ${courseProgressCards || empty('Bạn chưa đăng ký khóa học.', link('courses', 'Đăng ký học'))}
        </div>

        <section class="card" style="margin-top: 24px">
            <h2>Lịch sử bài làm</h2>
            ${table(['Bài làm', 'Loại', 'Trạng thái', 'Điểm / 10', 'Phản hồi', 'Thao tác'], historyRows)}
        </section>
    `);
}

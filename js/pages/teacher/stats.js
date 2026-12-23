import * as api from '../../api.js';
import {
    esc,
    heading,
    options,
    number,
    empty,
    on,
    table,
    metric,
    chart
} from '../../ui.js';
import {
    owned,
    mine,
    ownedSubmissions
} from './helpers.js';

export function stats(ctx) {
    const courses = owned();
    const selected = courses.find((course) => {
        return course.id === ctx.param('course');
    }) || courses[0];

    if (!selected) {
        ctx.html(empty('Chưa có khóa học được phân công.'));
        return;
    }

    const allOwnedSubmissions = ownedSubmissions();

    const belongsToSelectedCourse = (submission) => {
        const entity = submission.targetType === 'exam' ? 'exams' : 'assignments';
        const target = api.get(entity, submission.examId || submission.assignmentId);

        return target?.courseId === selected.id;
    };

    const gradedSubs = allOwnedSubmissions.filter((item) => {
        return item.status === 'graded' && belongsToSelectedCourse(item);
    });
    const pendingSubs = allOwnedSubmissions.filter((item) => {
        return item.status === 'submitted' && belongsToSelectedCourse(item);
    });
    const enrollments = api.list('enrollments').filter((item) => {
        return item.courseId === selected.id && item.status === 'active';
    });

    const classAverage = gradedSubs.length
        ? number(
            gradedSubs.reduce((sum, item) => {
                return sum + Number(item.score);
            }, 0) / gradedSubs.length
        )
        : '—';

    const scoreBuckets = [
        {
            label: '0–<5',
            value: gradedSubs.filter((item) => {
                return item.score < 5;
            }).length
        },
        {
            label: '5–<7',
            value: gradedSubs.filter((item) => {
                return item.score >= 5 && item.score < 7;
            }).length
        },
        {
            label: '7–<9',
            value: gradedSubs.filter((item) => {
                return item.score >= 7 && item.score < 9;
            }).length
        },
        {
            label: '9–10',
            value: gradedSubs.filter((item) => {
                return item.score >= 9;
            }).length
        }
    ];

    const studentRows = enrollments.map((enrollment) => {
        const studentRecord = api.get('students', enrollment.studentId);
        const userRecord = api.get('users', studentRecord?.userId);
        const studentGraded = gradedSubs.filter((item) => {
            return item.studentId === enrollment.studentId;
        });
        const avg = studentGraded.length
            ? studentGraded.reduce((sum, item) => {
                return sum + Number(item.score);
            }, 0) / studentGraded.length
            : null;

        let evaluation;

        if (avg === null) {
            evaluation = 'Chưa đủ dữ liệu';
        } else if (avg < 5) {
            evaluation = '<span class="tag rejected">Cần hỗ trợ · dưới 5</span>';
        } else {
            evaluation = '<span class="tag active">Đang tiến bộ</span>';
        }

        return [
            esc(userRecord?.fullName || studentRecord?.studentCode),
            studentGraded.length,
            number(avg),
            evaluation
        ];
    });

    const mcqQuestions = mine('questions').filter((question) => {
        return question.courseId === selected.id && question.type === 'mcq';
    });

    const questionRows = mcqQuestions.map((question) => {
        const attempts = allOwnedSubmissions.filter((submission) => {
            return (
                submission.status !== 'invalidated' &&
                api.questionsFor(submission).some((item) => {
                    return item.id === question.id;
                })
            );
        });

        const correctCount = attempts.filter((submission) => {
            const snapshotQuestion = api.questionsFor(submission).find((item) => {
                return item.id === question.id;
            });
            return submission.answers?.[question.id] === snapshotQuestion?.correctAnswer;
        }).length;

        const rateText = attempts.length
            ? number((correctCount / attempts.length) * 100) + '%'
            : 'Chưa đủ dữ liệu';

        return [esc(question.prompt), attempts.length, rateText];
    });

    ctx.html(`
        ${heading('Thống kê lớp học', 'Điểm và phản hồi được tổng hợp từ bài nộp thực tế trong dữ liệu demo.')}
        <div class="toolbar">
            <select id="stats-course" aria-label="Khóa học">
                ${options(courses, selected.id)}
            </select>
        </div>

        <div class="grid">
            ${metric('Sinh viên đăng ký', enrollments.length)}
            ${metric('Điểm trung bình', classAverage)}
            ${metric('Chờ chấm', pendingSubs.length)}
        </div>

        <section class="card" style="margin-top: 24px">
            <h2>Phân bố điểm bài đã chấm</h2>
            ${gradedSubs.length ? chart(scoreBuckets) : empty('Chưa có điểm để thống kê.')}
        </section>

        <section class="card" style="margin-top: 24px">
            <h2>Theo dõi sinh viên</h2>
            ${table(['Sinh viên', 'Bài đã chấm', 'Điểm trung bình', 'Đánh giá'], studentRows)}
        </section>

        <section class="card" style="margin-top: 24px">
            <h2>Tỉ lệ đúng câu hỏi trắc nghiệm</h2>
            ${table(['Câu hỏi', 'Lượt đã nộp', 'Tỉ lệ đúng'], questionRows)}
        </section>
    `);

    on('#stats-course', 'change', (_, selectEl) => {
        ctx.setParams({ course: selectEl.value });
    });
}

import {
    AppError,
    now,
    uid,
    fail,
    requireValue,
    save,
    list,
    get,
    current,
    student,
    auth,
    put,
    notify
} from './store.js';
import {
    ownCourse,
    enrolled
} from './course.service.js';

export function questionSave(payload, id) {
    ownCourse(payload.courseId);

    const old = get('questions', id);

    if (old) {
        ownCourse(old.courseId);
    }

    requireValue(payload.prompt, 'Nhập nội dung câu hỏi.');

    if (!['mcq', 'essay'].includes(payload.type)) {
        fail('Loại câu hỏi không hợp lệ.');
    }

    if (!(Number(payload.points) > 0)) {
        fail('Trọng số điểm phải lớn hơn 0.');
    }

    if (
        payload.type === 'mcq' &&
        (!payload.options || payload.options.length < 2 || !payload.options.includes(payload.correctAnswer))
    ) {
        fail('Cần ít nhất hai lựa chọn và đáp án nằm trong các lựa chọn.');
    }

    if (!['easy', 'medium', 'hard'].includes(payload.difficulty)) {
        fail('Độ khó không hợp lệ.');
    }

    const result = put('questions', {
        ...old,
        ...payload,
        id: id || uid('q'),
        points: Number(payload.points),
        status: payload.status || 'active'
    });

    save();
    return result;
}

export function targetSave(kind, payload, id) {
    const entity = kind === 'exam' ? 'exams' : 'assignments';
    const me = auth(['teacher', 'admin']);

    ownCourse(payload.courseId);

    const old = get(entity, id);

    if (old) {
        ownCourse(old.courseId);
    }

    requireValue(payload.title, 'Nhập tiêu đề.');

    if (!payload.questionIds?.length) {
        fail('Chọn ít nhất một câu hỏi.');
    }

    for (const questionId of payload.questionIds) {
        const question = get('questions', questionId);

        if (!question || question.courseId !== payload.courseId || question.status !== 'active') {
            fail('Câu hỏi phải đang hoạt động và thuộc cùng khóa học.');
        }
    }

    if (kind === 'assignment' && get('lessons', payload.lessonId)?.courseId !== payload.courseId) {
        fail('Chọn bài giảng thuộc khóa học.');
    }

    if (!(Number(payload.maxAttempts) >= 1)) {
        fail('Số lượt làm phải từ 1 trở lên.');
    }

    if (kind === 'exam') {
        if (!(Number(payload.durationMinutes) > 0)) {
            fail('Thời lượng phải lớn hơn 0.');
        }

        if (!payload.startAt || !payload.endAt || new Date(payload.startAt) >= new Date(payload.endAt)) {
            fail('Thời điểm kết thúc phải sau bắt đầu.');
        }
    } else if (!payload.dueAt || !Number.isFinite(Date.parse(payload.dueAt))) {
        fail('Cần hạn nộp hợp lệ.');
    }

    const result = put(entity, {
        ...old,
        ...payload,
        id: id || uid(kind === 'exam' ? 'exm' : 'asg'),
        authorId: old?.authorId || me.id,
        maxAttempts: Number(payload.maxAttempts),
        durationMinutes: Number(payload.durationMinutes) || null
    });

    save();
    return result;
}

function accessibleTarget(kind, id) {
    auth(['student']);

    const target = get(kind === 'exam' ? 'exams' : 'assignments', id);
    const course = target ? get('courses', target.courseId) : null;

    if (!target || !enrolled(target.courseId) || course?.status !== 'active') {
        fail('Bạn chưa đăng ký khóa hoặc khóa học đã lưu trữ.');
    }

    return target;
}

export function submissionsFor(kind, id) {
    const currentStudent = student();
    const field = kind === 'exam' ? 'examId' : 'assignmentId';

    return list('submissions').filter((item) => {
        return (
            item.studentId === currentStudent?.id &&
            item[field] === id &&
            item.status !== 'invalidated'
        );
    });
}

function verifyOpen(kind, target) {
    if (target.status !== 'open') {
        fail('Bài đã đóng hoặc bị hủy.');
    }

    const currentTime = Date.now();

    if (kind === 'exam') {
        if (currentTime < Date.parse(target.startAt)) {
            fail('Chưa đến giờ mở đề.');
        }

        if (currentTime >= Date.parse(target.endAt)) {
            fail('Đề kiểm tra đã kết thúc.');
        }
    } else if (currentTime > Date.parse(target.dueAt)) {
        fail('Đã hết hạn nộp bài.');
    }
}

export function begin(kind, id) {
    const target = accessibleTarget(kind, id);

    verifyOpen(kind, target);

    const existing = submissionsFor(kind, id);
    const draft = existing.find((item) => {
        return item.status === 'draft';
    });

    if (draft) {
        return draft;
    }

    const completedAttempts = existing.filter((item) => {
        return item.status !== 'draft';
    }).length;

    if (completedAttempts >= Number(target.maxAttempts || 1)) {
        fail('Bạn đã dùng hết lượt làm bài.');
    }

    const questions = target.questionIds
        .map((questionId) => {
            return get('questions', questionId);
        })
        .filter(Boolean);

    if (!questions.length) {
        fail('Bài chưa có câu hỏi.');
    }

    const timestamp = now();
    const expiresAt = kind === 'exam'
        ? new Date(
            Math.min(
                Date.now() + target.durationMinutes * 60000,
                Date.parse(target.endAt)
            )
        ).toISOString()
        : null;

    const result = put('submissions', {
        id: uid('sub'),
        studentId: student().id,
        targetType: kind,
        assignmentId: kind === 'assignment' ? id : null,
        examId: kind === 'exam' ? id : null,
        courseId: target.courseId,
        attemptNumber: existing.length + 1,
        answers: {},
        attachments: [],
        questionsSnapshot: questions,
        startedAt: timestamp,
        expiresAt,
        status: 'draft',
        score: null
    });

    save();
    return result;
}

export function ownSubmission(id) {
    const submission = get('submissions', id);
    const me = current();

    if (!submission) {
        fail('Bài nộp không tồn tại.');
    }

    if (me?.role === 'student') {
        auth(['student']);

        if (submission.studentId !== student()?.id) {
            throw new AppError('Không có quyền đọc bài nộp.', 'FORBIDDEN');
        }
    } else {
        auth(['teacher', 'admin']);

        const entity = submission.targetType === 'exam' ? 'exams' : 'assignments';
        const target = get(entity, submission.examId || submission.assignmentId);

        ownCourse(target?.courseId);
    }

    return submission;
}

export function saveDraft(id, answers, attachments) {
    const submission = ownSubmission(id);

    auth(['student']);

    if (submission.status !== 'draft') {
        fail('Bài đã nộp không thể sửa.');
    }

    if (submission.expiresAt && Date.now() >= Date.parse(submission.expiresAt)) {
        fail('Đã hết thời gian; vui lòng nộp bài.');
    }

    if (attachments?.length > 3) {
        fail('Mỗi bài tối đa 3 ảnh.');
    }

    put('submissions', {
        ...submission,
        answers,
        attachments: attachments || submission.attachments || []
    });

    save();
}

export function questionsFor(submission) {
    const entity = submission.targetType === 'exam' ? 'exams' : 'assignments';
    const target = get(entity, submission.examId || submission.assignmentId);

    if (submission.questionsSnapshot) {
        return submission.questionsSnapshot;
    }

    if (!target) {
        return [];
    }

    return target.questionIds
        .map((questionId) => {
            return get('questions', questionId);
        })
        .filter(Boolean);
}

export function maxManualScore(submission) {
    const questions = questionsFor(submission);
    const totalPoints = questions.reduce((sum, question) => {
        return sum + Number(question.points || 1);
    }, 0);

    if (!totalPoints) {
        return 0;
    }

    const essayPoints = questions
        .filter((question) => {
            return question.type !== 'mcq';
        })
        .reduce((sum, question) => {
            return sum + Number(question.points || 1);
        }, 0);

    const byWeight = Math.round(((essayPoints / totalPoints) * 10) * 100) / 100;
    const remaining = Math.max(0, Math.round((10 - Number(submission.autoScore || 0)) * 100) / 100);

    return Math.min(byWeight, remaining);
}

export function submit(id, answers, attachments = [], auto = false) {
    const submission = ownSubmission(id);

    auth(['student']);

    if (submission.status !== 'draft') {
        return submission;
    }

    const kind = submission.targetType;
    const target = accessibleTarget(kind, submission.examId || submission.assignmentId);

    if (kind === 'assignment') {
        verifyOpen(kind, target);
    } else if (target.status !== 'open') {
        fail('Đề đã bị hủy.');
    }

    const isExpired = Boolean(submission.expiresAt && Date.now() >= Date.parse(submission.expiresAt));

    if (isExpired && !auto) {
        fail('Đã hết thời gian làm bài; không thể nộp đáp án mới sau khi hết giờ.');
    }

    const finalAnswers = isExpired ? (submission.answers || {}) : (answers || {});
    const finalAttachments = isExpired ? (submission.attachments || []) : (attachments || []);
    const questions = questionsFor(submission);

    if (finalAttachments.length > 3) {
        fail('Mỗi bài tối đa 3 ảnh.');
    }

    const allAnswered = questions.every((question) => {
        const hasText = Boolean(String(finalAnswers[question.id] || '').trim());
        const hasEssayPhoto = question.type === 'essay' && finalAttachments.length > 0;
        return hasText || hasEssayPhoto;
    });

    if (kind === 'assignment' && !allAnswered) {
        fail('Vui lòng trả lời đủ câu hỏi hoặc nộp ảnh cho phần tự luận.');
    }

    const totalPoints = questions.reduce((sum, question) => {
        return sum + Number(question.points || 1);
    }, 0);

    const objective = questions.filter((question) => {
        return question.type === 'mcq';
    });

    const essay = questions.filter((question) => {
        return question.type !== 'mcq';
    });

    const earnedObjective = objective.reduce((sum, question) => {
        const isCorrect =
            String(finalAnswers[question.id] || '').trim() ===
            String(question.correctAnswer).trim();

        return sum + (isCorrect ? Number(question.points || 1) : 0);
    }, 0);

    const normalizedAuto = Math.round(((earnedObjective / totalPoints) * 10) * 100) / 100;

    const result = put('submissions', {
        ...submission,
        questionsSnapshot: submission.questionsSnapshot || questions,
        answers: finalAnswers,
        attachments: finalAttachments,
        autoScore: normalizedAuto,
        manualScore: essay.length ? null : 0,
        score: essay.length ? null : normalizedAuto,
        maxScore: 10,
        status: essay.length ? 'submitted' : 'graded',
        submittedAt: now(),
        autoSubmitted: Boolean(auto || isExpired),
        gradedAt: essay.length ? null : now()
    });

    if (target.authorId) {
        notify(
            target.authorId,
            'Bài nộp mới',
            'Có bài làm mới cần xem xét.',
            'grading.html'
        );
    }

    save();
    return result;
}

export function grade(id, manualScore, feedback) {
    auth(['teacher', 'admin']);

    const submission = ownSubmission(id);

    if (!['submitted', 'graded'].includes(submission.status)) {
        fail('Bài chưa nộp hoặc đã vô hiệu hóa.');
    }

    const questions = questionsFor(submission);
    const maxManual = maxManualScore(submission);
    const numericScore = Number(manualScore);

    if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > maxManual + 0.0001) {
        fail('Điểm tự luận cần nằm từ 0 đến ' + maxManual.toFixed(2) + '.');
    }

    requireValue(feedback, 'Vui lòng nhập nhận xét.');

    const totalScore = Math.min(10, Math.round((Number(submission.autoScore || 0) + numericScore) * 100) / 100);

    const result = put('submissions', {
        ...submission,
        questionsSnapshot: submission.questionsSnapshot || questions,
        manualScore: numericScore,
        score: totalScore,
        status: 'graded',
        feedback,
        gradedBy: current().id,
        gradedAt: now()
    });

    const studentUserId = get('students', submission.studentId)?.userId;

    if (studentUserId) {
        notify(
            studentUserId,
            'Bài làm đã được chấm',
            'Điểm: ' + result.score + '/10. ' + feedback
        );
    }

    save();
    return result;
}

export function invalidate(id) {
    auth(['teacher', 'admin']);

    const submission = ownSubmission(id);

    put('submissions', {
        ...submission,
        status: 'invalidated'
    });

    save();
}

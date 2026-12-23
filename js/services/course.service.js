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
    put
} from './store.js';

export function teacherCourses() {
    const user = current();

    return list('courses').filter((course) => {
        return user?.role === 'admin' || course.instructorId === user?.id;
    });
}

export function ownCourse(id) {
    const user = auth(['teacher', 'admin']);
    const course = get('courses', id);

    if (!course || (user.role !== 'admin' && course.instructorId !== user.id)) {
        throw new AppError('Khóa học không thuộc quyền quản lý của bạn.', 'FORBIDDEN');
    }

    return course;
}

export function enrolled(courseId) {
    const currentStudent = student();

    if (!currentStudent) {
        return false;
    }

    return list('enrollments').some((item) => {
        return (
            item.studentId === currentStudent.id &&
            item.courseId === courseId &&
            item.status === 'active'
        );
    });
}

export function enroll(courseId) {
    auth(['student']);

    const course = get('courses', courseId);

    if (course?.status !== 'active') {
        fail('Khóa học không nhận đăng ký.');
    }

    if (enrolled(courseId)) {
        fail('Bạn đã đăng ký khóa học.');
    }

    put('enrollments', {
        id: uid('enr'),
        studentId: student().id,
        courseId,
        status: 'active',
        enrolledAt: now()
    });

    save();
}

export function completeLesson(id) {
    auth(['student']);

    const lesson = get('lessons', id);
    const course = lesson ? get('courses', lesson.courseId) : null;

    if (!lesson || lesson.status !== 'published' || !enrolled(lesson.courseId) || course?.status !== 'active') {
        fail('Bạn cần đăng ký khóa học đang hoạt động để học bài này.');
    }

    const old = list('lessonProgress').find((item) => {
        return item.studentId === student().id && item.lessonId === id;
    });

    put('lessonProgress', {
        ...old,
        id: old?.id || uid('prg'),
        studentId: student().id,
        lessonId: id,
        courseId: lesson.courseId,
        completed: true,
        completedAt: now(),
        lastViewedAt: now()
    });

    save();
}

export function courseSave(payload, id) {
    auth(['admin']);

    requireValue(payload.title, 'Nhập tên khóa học.');
    requireValue(payload.code, 'Nhập mã khóa học.');

    const duplicateCode = list('courses').some((item) => {
        return item.id !== id && item.code === payload.code;
    });

    if (duplicateCode) {
        fail('Mã khóa học đã tồn tại.');
    }

    if (get('users', payload.instructorId)?.role !== 'teacher') {
        fail('Chọn giảng viên hợp lệ.');
    }

    if (!['active', 'archived'].includes(payload.status)) {
        fail('Trạng thái khóa học không hợp lệ.');
    }

    const result = put('courses', {
        ...get('courses', id),
        ...payload,
        id: id || uid('crs')
    });

    save();
    return result;
}

export function chapterSave(payload, id) {
    auth(['admin']);

    if (!get('courses', payload.courseId)) {
        fail('Không tìm thấy khóa học.');
    }

    requireValue(payload.title, 'Nhập tên chương.');

    const old = get('chapters', id);

    if (old && old.courseId !== payload.courseId) {
        fail('Không thể chuyển chương sang khóa khác.');
    }

    const courseChapterCount = list('chapters').filter((item) => {
        return item.courseId === payload.courseId;
    }).length;

    const result = put('chapters', {
        ...old,
        ...payload,
        id: id || uid('ch'),
        order: Number(payload.order) || courseChapterCount + 1,
        status: payload.status || 'active'
    });

    save();
    return result;
}

export function moveChapter(id, delta) {
    auth(['admin']);

    const chapter = get('chapters', id);

    if (!chapter) {
        fail('Chương không tồn tại.');
    }

    const ordered = list('chapters')
        .filter((item) => {
            return item.courseId === chapter.courseId;
        })
        .sort((a, b) => {
            return a.order - b.order;
        });

    const currentIndex = ordered.findIndex((item) => {
        return item.id === id;
    });
    const targetIndex = currentIndex + delta;

    if (targetIndex < 0 || targetIndex >= ordered.length) {
        return;
    }

    [ordered[currentIndex], ordered[targetIndex]] = [ordered[targetIndex], ordered[currentIndex]];

    ordered.forEach((item, index) => {
        put('chapters', {
            ...item,
            order: index + 1
        });
    });

    save();
}

export function lessonSave(payload, id) {
    const me = auth(['teacher', 'admin']);

    ownCourse(payload.courseId);

    const old = get('lessons', id);

    if (old) {
        ownCourse(old.courseId);
    }

    if (get('chapters', payload.chapterId)?.courseId !== payload.courseId) {
        fail('Chương phải thuộc khóa đã chọn.');
    }

    requireValue(payload.title, 'Nhập tên bài giảng.');

    if (!['draft', 'published', 'closed'].includes(payload.status)) {
        fail('Trạng thái bài học không hợp lệ.');
    }

    const hasContent = payload.contentBlocks?.some((line) => {
        return line.trim();
    });

    if (payload.status === 'published' && !hasContent) {
        fail('Cần nội dung trước khi xuất bản.');
    }

    const result = put('lessons', {
        ...old,
        ...payload,
        id: id || uid('les'),
        authorId: old?.authorId || me.id,
        estimatedMinutes: Math.max(1, Number(payload.estimatedMinutes) || 20)
    });

    save();
    return result;
}

export function changeStatus(entity, id, status) {
    const record = get(entity, id);

    if (!record) {
        fail('Không tìm thấy bản ghi.');
    }

    const allowed = {
        courses: ['active', 'archived'],
        chapters: ['active', 'cancelled'],
        lessons: ['draft', 'published', 'closed'],
        questions: ['active', 'archived'],
        assignments: ['open', 'closed'],
        exams: ['open', 'cancelled']
    };

    if (!allowed[entity]?.includes(status)) {
        fail('Trạng thái không hợp lệ.');
    }

    if (['courses', 'chapters'].includes(entity)) {
        auth(['admin']);
    } else {
        ownCourse(record.courseId);
    }

    put(entity, {
        ...record,
        status
    });

    save();
}

export function markRead(id) {
    const me = auth(['student', 'teacher', 'admin']);
    const notification = get('notifications', id);

    if (notification?.recipientUserId !== me.id) {
        fail('Thông báo không thuộc tài khoản.');
    }

    put('notifications', {
        ...notification,
        read: true
    });

    save();
}

export function settingsSave(payload) {
    auth(['admin']);
    const old = list('settings').find((item) => {
        return item.scope === 'system';
    });

    put('settings', {
        ...old,
        ...payload,
        id: old?.id || uid('set'),
        scope: 'system',
        userId: null
    });

    save();
}

import * as api from '../../api.js';
import {
    select,
    options
} from '../../ui.js';

export function owned() {
    return api.teacherCourses();
}

export function mine(entity) {
    const ownedCourses = owned();

    return api.list(entity).filter((item) => {
        return ownedCourses.some((course) => {
            return course.id === item.courseId;
        });
    });
}

export function courseSelect(selectedId) {
    const activeCourses = owned().filter((course) => {
        return course.status === 'active';
    });

    return select('courseId', 'Khóa học *', options(activeCourses, selectedId));
}

export function localDate(value) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(new Date(value));

    const getPart = (type) => {
        return parts.find((part) => {
            return part.type === type;
        }).value;
    };

    return `${getPart('year')}-${getPart('month')}-${getPart('day')}T${getPart('hour')}:${getPart('minute')}`;
}

export function ownedSubmissions() {
    const ownedCourses = owned();

    return api.list('submissions').filter((submission) => {
        const entity = submission.targetType === 'exam' ? 'exams' : 'assignments';
        const target = api.get(entity, submission.examId || submission.assignmentId);

        return (
            target &&
            ownedCourses.some((course) => {
                return course.id === target.courseId;
            }) &&
            submission.status !== 'draft'
        );
    });
}

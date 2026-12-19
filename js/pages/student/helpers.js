import * as api from '../../api.js';

export function studentCourses() {
    return api.list('courses').filter((course) => {
        return course.status === 'active' && api.enrolled(course.id);
    });
}

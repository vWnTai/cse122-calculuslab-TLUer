export const permissions = {
    student: [
        'lesson-view',
        'practice',
        'exam-taking',
        'my-progress',
        'flashcards'
    ],
    teacher: [
        'lesson-editor',
        'assignment-manager',
        'question-bank',
        'grading',
        'class-stats'
    ],
    admin: [
        'admin-users',
        'admin-courses',
        'admin-dashboard'
    ],
    shared: [
        'profile',
        'settings',
        'notifications'
    ]
};

export function requiredRoleFor(page) {
    return Object.entries(permissions).find(([, pages]) => {
        return pages.includes(page);
    })?.[0] || null;
}

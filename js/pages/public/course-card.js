import {
    esc,
    link,
    badge
} from '../../ui.js';

export function courseCard(course) {
    return `
        <article class="card">
            <div class="course-visual">
                <span>${esc(course.code)}</span>
                <span>∫</span>
            </div>
            ${badge(course.status)}
            <h2 style="margin-top: 16px">${esc(course.title)}</h2>
            <p class="muted">${esc(course.description)}</p>
            <small>${esc(course.semester)}</small>
            <div class="actions">
                ${link('courses', 'Xem chương trình', { id: course.id }, true)}
            </div>
        </article>
    `;
}

import * as api from '../../api.js';
import {
    esc,
    link,
    heading,
    empty,
    on,
    toast
} from '../../ui.js';
import { courseCard } from './course-card.js';

export function courses(ctx) {
    const allCourses = api.list('courses').filter((course) => {
        return course.status === 'active';
    });

    const selected = ctx.param('id') ? api.get('courses', ctx.param('id')) : null;

    if (selected && selected.status === 'active') {
        const chapters = api.list('chapters')
            .filter((chapter) => {
                return chapter.courseId === selected.id && chapter.status === 'active';
            })
            .sort((a, b) => {
                return a.order - b.order;
            });

        const user = api.current();
        const isEnrolled = user?.role === 'student' && api.enrolled(selected.id);

        let ctaHtml;

        if (user?.role === 'student') {
            ctaHtml = isEnrolled
                ? link('lesson-view', 'Vào bài giảng', { course: selected.id }, true)
                : '<button id="enroll" class="primary">Đăng ký học</button>';
        } else {
            ctaHtml = link('login', 'Đăng nhập để đăng ký', {}, true);
        }

        const chaptersHtml = chapters
            .map((chapter) => {
                const lessons = api.list('lessons')
                    .filter((lesson) => {
                        return lesson.chapterId === chapter.id && lesson.status === 'published';
                    })
                    .sort((a, b) => {
                        return a.order - b.order;
                    });

                const lessonsHtml = lessons.length
                    ? `
                        <div class="stack" style="gap: 10px; margin-top: 14px">
                            ${lessons.map((lesson) => {
                                return `
                                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid var(--line); border-radius: 10px">
                                        <div>
                                            <strong>${esc(lesson.title)}</strong>
                                            <div class="muted" style="font-size: 0.86rem">
                                                ${esc(lesson.summary || '')}
                                            </div>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0">
                                            <small>${lesson.estimatedMinutes || 20} phút</small>
                                            ${isEnrolled ? link('lesson-view', 'Bài giảng', { course: selected.id, id: lesson.id }) : ''}
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `
                    : '<p class="muted">Chưa có bài giảng xuất bản trong chương này.</p>';

                return `
                    <section class="card">
                        <h2>${esc(chapter.title)}</h2>
                        ${chapter.summary ? `<p class="muted">${esc(chapter.summary)}</p>` : ''}
                        ${lessonsHtml}
                    </section>
                `;
            })
            .join('');

        ctx.html(`
            <div style="margin-bottom: 16px">
                ${link('courses', '← Tất cả khóa học')}
            </div>
            ${heading(
                selected.title,
                `${selected.code} · ${selected.semester}`,
                `<div class="actions" style="margin-top: 0">${ctaHtml}</div>`
            )}
            <section class="card" style="margin-bottom: 24px">
                <p>${esc(selected.description)}</p>
            </section>
            <div class="stack">
                ${chaptersHtml || empty('Chưa có chương.')}
            </div>
        `);

        on('#enroll', 'click', () => {
            api.enroll(selected.id);
            toast('Đã đăng ký khóa học.');
            ctx.refresh();
        });

        return;
    }

    const semesterOptions = [...new Set(allCourses.map((course) => {
        return course.semester;
    }))]
        .map((semester) => {
            return `<option>${esc(semester)}</option>`;
        })
        .join('');

    ctx.html(`
        ${heading('Khóa học', 'Tìm lộ trình phù hợp và khám phá chương trình học.')}
        <div class="toolbar">
            <input
                id="search"
                type="search"
                placeholder="Tìm tên hoặc mã khóa học"
                aria-label="Tìm khóa học"
            >
            <select id="semester" aria-label="Học kỳ">
                <option value="">Tất cả học kỳ</option>
                ${semesterOptions}
            </select>
        </div>
        <div id="course-list" class="grid"></div>
    `);

    const renderList = () => {
        const query = document.getElementById('search').value.toLocaleLowerCase('vi');
        const semester = document.getElementById('semester').value;

        const filtered = allCourses.filter((course) => {
            const matchesText = (course.title + ' ' + course.code)
                .toLocaleLowerCase('vi')
                .includes(query);
            const matchesSemester = !semester || course.semester === semester;

            return matchesText && matchesSemester;
        });

        document.getElementById('course-list').innerHTML =
            filtered.map(courseCard).join('') || empty('Không tìm thấy khóa học.');
    };

    on('#search', 'input', renderList);
    on('#semester', 'change', renderList);
    renderList();
}

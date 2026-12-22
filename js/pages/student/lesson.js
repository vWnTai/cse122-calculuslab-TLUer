import * as api from '../../api.js';
import {
    esc,
    mathText,
    url,
    link,
    heading,
    empty,
    options,
    on,
    toast
} from '../../ui.js';
import {
    graphMarkup,
    mountGraph
} from '../../graph.js';
import { studentCourses } from './helpers.js';

function formatLessonBody(text) {
    const lines = String(text || '')
        .split('\n')
        .map((line) => {
            return line.trim();
        })
        .filter(Boolean);

    const blocks = [];
    let listItems = [];

    const flushList = () => {
        if (listItems.length) {
            blocks.push(`<ul class="lesson-points">${listItems.join('')}</ul>`);
            listItems = [];
        }
    };

    const highlightTerm = (content) => {
        const colonIndex = content.indexOf(':');

        if (colonIndex > 0 && colonIndex < 72) {
            const lead = content.slice(0, colonIndex + 1);
            const rest = content.slice(colonIndex + 1);
            return `<strong class="lesson-term">${mathText(lead)}</strong>${mathText(rest)}`;
        }

        return mathText(content);
    };

    lines.forEach((line) => {
        if (line.startsWith('• ')) {
            listItems.push(`<li>${highlightTerm(line.slice(2).trim())}</li>`);
        } else if (line.startsWith('– ') || line.startsWith('- ')) {
            listItems.push(`<li class="lesson-subpoint">${highlightTerm(line.slice(2).trim())}</li>`);
        } else {
            flushList();
            blocks.push(`<p class="lesson-text">${mathText(line)}</p>`);
        }
    });

    flushList();
    return blocks.join('');
}

export function lesson(ctx) {
    const courses = studentCourses();
    const lessons = api.list('lessons').filter((item) => {
        return (
            item.status === 'published' &&
            courses.some((course) => {
                return course.id === item.courseId;
            })
        );
    });

    const requestedId = ctx.param('id') || ctx.param('lesson');
    const selected =
        lessons.find((item) => {
            return item.id === requestedId;
        }) ||
        lessons.find((item) => {
            return item.courseId === ctx.param('course');
        }) ||
        lessons[0];

    if (!selected) {
        ctx.html(
            heading('Bài giảng', 'Chọn một khóa học để bắt đầu.') +
            empty('Chưa có bài giảng phù hợp.', link('courses', 'Khám phá khóa học', {}, true))
        );
        return;
    }

    const completedProgress = api.list('lessonProgress').filter((item) => {
        return item.studentId === api.student().id && item.completed;
    });
    const isCompleted = completedProgress.some((item) => {
        return item.lessonId === selected.id;
    });

    const chapters = api.list('chapters')
        .filter((chapter) => {
            return chapter.courseId === selected.courseId && chapter.status === 'active';
        })
        .sort((a, b) => {
            return a.order - b.order;
        });

    const courseLessons = chapters.flatMap((chapter) => {
        return lessons
            .filter((item) => {
                return item.chapterId === chapter.id;
            })
            .sort((a, b) => {
                return a.order - b.order;
            });
    });

    const currentIndex = courseLessons.findIndex((item) => {
        return item.id === selected.id;
    });
    const prevLesson = courseLessons[currentIndex - 1];
    const nextLesson = courseLessons[currentIndex + 1];

    const currentCourse = api.get('courses', selected.courseId);
    const currentChapter = chapters.find((chapter) => {
        return chapter.id === selected.chapterId;
    });
    const courseCompletedCount = courseLessons.filter((item) => {
        return completedProgress.some((prog) => {
            return prog.lessonId === item.id;
        });
    }).length;
    const coursePercent = courseLessons.length
        ? Math.round((courseCompletedCount / courseLessons.length) * 100)
        : 0;

    const sectionsHtml = selected.sections?.length
        ? selected.sections
            .map((section, sectionIdx) => {
                const formulaMarkup = section.formula
                    ? `
                        <div class="formula-box">
                            <div class="formula-head">
                                <span>Công thức trọng tâm</span>
                            </div>
                            <div class="formula">${mathText(section.formula)}</div>
                        </div>
                    `
                    : '';

                return `
                    <div class="lesson-section" id="lesson-sec-${sectionIdx}">
                        <h3>${mathText(section.heading)}</h3>
                        ${formatLessonBody(section.body)}
                        ${formulaMarkup}
                        ${section.note ? `<div class="notice"><strong>Lưu ý:</strong> ${mathText(section.note)}</div>` : ''}
                    </div>
                `;
            })
            .join('')
        : (selected.contentBlocks || [selected.summary || ''])
            .map((paragraph) => {
                return `<p class="lesson-text">${mathText(paragraph)}</p>`;
            })
            .join('');

    const examples = selected.examples || [];
    const examplesHtml = examples.length
        ? `
            <section class="card" id="lesson-examples">
                <h2>Ví dụ trực quan & Lời giải chi tiết</h2>
                <div class="stack">
                    ${examples.map((example, idx) => {
                        const stepsHtml = (example.steps || [])
                            .map((step) => {
                                return `<li>${mathText(step)}</li>`;
                            })
                            .join('');

                        return `
                            <article class="example-card">
                                <h3>${mathText(example.title)}</h3>
                                <p><strong>Đề bài:</strong> ${mathText(example.problem)}</p>
                                <ol class="example-steps">
                                    ${stepsHtml}
                                </ol>
                                ${example.conclusion
                                    ? `<div class="notice success"><strong>Kết luận:</strong> ${mathText(example.conclusion)}</div>`
                                    : ''
                                }
                                ${example.graphConfig
                                    ? `
                                        <div class="example-graph" data-ex-graph="${idx}">
                                            <p class="muted" style="margin-bottom: 8px">
                                                <strong>Đồ thị minh họa ví dụ:</strong>
                                                ${esc(example.graphConfig.altText || '')}
                                            </p>
                                            ${graphMarkup('ex-graph-' + idx, { collapsed: true })}
                                        </div>
                                    `
                                    : ''
                                }
                            </article>
                        `;
                    }).join('')}
                </div>
            </section>
        `
        : '';

    const intuitionHtml = selected.intuition
        ? `
            <div class="intuition-box" id="lesson-intuition">
                <div class="intuition-badge">Hiểu trong 10 giây</div>
                <p class="intuition-analogy">${mathText(selected.intuition.analogy)}</p>
                ${selected.intuition.engineering
                    ? `<p class="intuition-engineering"><strong>Ứng dụng kỹ thuật:</strong> ${mathText(selected.intuition.engineering)}</p>`
                    : ''
                }
            </div>
        `
        : '';

    const decisionGuideHtml = selected.decisionGuide?.branches?.length
        ? `
            <section class="card decision-card" id="lesson-decision">
                <div class="decision-header">
                    <span class="tag">Sơ đồ chọn phương pháp</span>
                    <h2>${mathText(selected.decisionGuide.title || 'Nhìn đề chọn ngay phương pháp')}</h2>
                </div>
                <div class="decision-grid">
                    ${selected.decisionGuide.branches.map((branch, branchIdx) => {
                        return `
                            <article class="decision-branch">
                                <div class="decision-clue">
                                    <span class="decision-step-num">${branchIdx + 1}</span>
                                    <div>
                                        <small>Khi gặp dấu hiệu</small>
                                        <p>${mathText(branch.clue)}</p>
                                    </div>
                                </div>
                                <div class="decision-method">
                                    <span class="decision-arrow" aria-hidden="true">→</span>
                                    <div>
                                        <small>Phương pháp nên chọn</small>
                                        <strong>${mathText(branch.method)}</strong>
                                    </div>
                                </div>
                                ${branch.tip ? `<p class="decision-tip"><strong>Mẹo:</strong> ${mathText(branch.tip)}</p>` : ''}
                            </article>
                        `;
                    }).join('')}
                </div>
            </section>
        `
        : '';

    const hasGraph = Boolean(selected.graphConfig);

    const sidebarChaptersHtml = chapters
        .map((chapter) => {
            const chapterLessonsHtml = lessons
                .filter((item) => {
                    return item.chapterId === chapter.id;
                })
                .sort((a, b) => {
                    return a.order - b.order;
                })
                .map((item) => {
                    const isDone = completedProgress.some((prog) => {
                        return prog.lessonId === item.id;
                    });
                    const activeClass = item.id === selected.id ? 'active' : '';

                    return `
                        <a
                            class="${activeClass}"
                            href="${url('lesson-view', { id: item.id })}"
                        >
                            ${isDone ? '✓ ' : ''}${esc(item.title)}
                        </a>
                    `;
                })
                .join('');

            return `
                <div class="outline-group">
                    <h3>${esc(chapter.title)}</h3>
                    ${chapterLessonsHtml}
                </div>
            `;
        })
        .join('');

    const breadcrumbHtml = `
        <nav class="breadcrumb" aria-label="Đường dẫn bài giảng">
            <a href="${url('courses')}">Khóa học</a>
            <span aria-hidden="true">›</span>
            <a href="${url('courses', { id: selected.courseId })}">${esc(currentCourse?.title || '')}</a>
            ${currentChapter
                ? `
                    <span aria-hidden="true">›</span>
                    <span>${esc(currentChapter.title)}</span>
                `
                : ''
            }
            <span aria-hidden="true">›</span>
            <span aria-current="page">${esc(selected.title)}</span>
        </nav>
    `;

    ctx.html(`
        <div class="reading-progress" aria-hidden="true">
            <span id="reading-progress-fill"></span>
        </div>
        <div class="split lesson-layout">
            <aside class="card chapter-list" id="course-outline">
                <h2>Nội dung khóa học</h2>
                <select id="course-select" class="outline-course-select" aria-label="Khóa học">
                    ${options(courses, selected.courseId)}
                </select>
                <div class="outline-progress">
                    <div class="outline-progress-meta">
                        <span>Tiến độ khóa</span>
                        <strong>${courseCompletedCount}/${courseLessons.length} bài (${coursePercent}%)</strong>
                    </div>
                    <div
                        class="progress"
                        role="progressbar"
                        aria-valuenow="${coursePercent}"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-label="Tiến độ hoàn thành khóa học"
                    >
                        <span style="width: ${coursePercent}%"></span>
                    </div>
                </div>
                <div id="outline-list">
                    ${sidebarChaptersHtml}
                </div>
            </aside>

            <div class="stack lesson-main">
                <div>
                    ${breadcrumbHtml}
                    ${heading(
                        selected.title,
                        currentCourse?.title,
                        hasGraph ? '' : `<span class="tag">${selected.estimatedMinutes || 20} phút</span>`
                    )}
                </div>

                ${hasGraph
                    ? `
                        <section class="card" id="lesson-graph">
                            <div class="page-heading">
                                <div>
                                    <h2>Khám phá trực quan bằng đồ thị</h2>
                                    ${selected.graphConfig?.altText ? `<p>${esc(selected.graphConfig.altText)}</p>` : ''}
                                </div>
                                <span class="tag">${selected.estimatedMinutes || 20} phút</span>
                            </div>
                            ${graphMarkup('main-graph')}
                        </section>
                    `
                    : ''
                }

                <section class="card" id="lesson-body">
                    <h2>Nội dung bài giảng</h2>
                    ${selected.summary ? `<p class="muted" style="margin-bottom: 18px">${mathText(selected.summary)}</p>` : ''}
                    ${intuitionHtml}
                    ${sectionsHtml}
                </section>

                ${decisionGuideHtml}

                ${examplesHtml}

                <section class="card">
                    <div class="lesson-nav">
                        <div class="actions" style="margin-top: 0">
                            <button id="complete-lesson" class="primary" ${isCompleted ? 'disabled' : ''}>
                                ${isCompleted ? '✓ Đã hoàn thành bài' : 'Đánh dấu đã học'}
                            </button>
                            ${link('practice', 'Luyện tập bài này', { lesson: selected.id })}
                        </div>
                        <div class="actions" style="margin-top: 0">
                            ${prevLesson ? link('lesson-view', '← Bài trước', { id: prevLesson.id }) : ''}
                            ${nextLesson ? link('lesson-view', 'Bài tiếp theo →', { id: nextLesson.id }, true) : ''}
                        </div>
                    </div>
                </section>
            </div>
        </div>

        <button
            type="button"
            id="back-to-top"
            class="back-to-top"
            aria-label="Lên đầu trang"
            title="Lên đầu trang"
        >
            ↑
        </button>
    `);

    const courseOutline = document.getElementById('course-outline');
    const activeOutlineLink = courseOutline?.querySelector('a.active');

    if (courseOutline && activeOutlineLink) {
        const targetTop = activeOutlineLink.offsetTop - courseOutline.clientHeight / 2;
        courseOutline.scrollTop = Math.max(0, targetTop);
    }

    const backToTopButton = document.getElementById('back-to-top');
    const readingFill = document.getElementById('reading-progress-fill');
    const handleScroll = () => {
        if (backToTopButton) {
            backToTopButton.classList.toggle('visible', window.scrollY > 360);
        }

        if (readingFill) {
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = scrollHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollHeight) * 100)) : 0;
            readingFill.style.width = `${ratio.toFixed(1)}%`;
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    ctx.addCleanup(() => {
        window.removeEventListener('scroll', handleScroll);
    });

    backToTopButton?.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    if (hasGraph) {
        ctx.addCleanup(
            mountGraph(document.querySelector('[data-graph="main-graph"]'), {
                ...selected.graphConfig,
                ...selected.graphConfig?.params
            })
        );
    }

    examples.forEach((example, idx) => {
        if (example.graphConfig) {
            const container = document.querySelector(`[data-graph="ex-graph-${idx}"]`);

            if (container) {
                ctx.addCleanup(
                    mountGraph(container, {
                        ...example.graphConfig,
                        ...example.graphConfig.params
                    })
                );
            }
        }
    });

    on('#complete-lesson', 'click', () => {
        api.completeLesson(selected.id);
        toast('Đã ghi nhận vào tiến độ học.');
        ctx.refresh();
    });

    on('#course-select', 'change', (_, selectEl) => {
        ctx.setParams({
            id: '',
            course: selectEl.value
        });
    });
}

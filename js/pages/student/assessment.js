import * as api from '../../api.js';
import {
    putImage,
    deleteImage
} from '../../images.js';
import {
    esc,
    mathText,
    link,
    heading,
    badge,
    empty,
    options,
    on,
    toast,
    number,
    date,
    metric,
    confirmAction,
    attachmentCards,
    mountSolutionStepper,
    showSolutionModal
} from '../../ui.js';
import { studentCourses } from './helpers.js';

function resultMarkup(submission) {
    const questions = api.questionsFor(submission);
    const title = submission.status === 'draft'
        ? 'Bản nháp'
        : submission.autoSubmitted
            ? 'Bài đã tự nộp khi hết giờ'
            : 'Bài đã nộp';

    const questionsHtml = questions
        .map((question, index) => {
            return `
                <div class="question">
                    <h3>Câu ${index + 1}. ${mathText(question.prompt)}</h3>
                    <div class="answer-text">
                        ${esc(submission.answers?.[question.id] || 'Không có câu trả lời bằng chữ.')}
                    </div>
                </div>
            `;
        })
        .join('');

    return `
        <section class="card">
            <div class="page-heading">
                <div>
                    <h2>${title}</h2>
                    <p>${date(submission.submittedAt || submission.updatedAt)}</p>
                </div>
                ${badge(submission.status)}
            </div>

            <div class="grid two">
                ${metric(
                    'Điểm tổng',
                    submission.status === 'graded' ? number(submission.score) + ' / 10' : 'Chờ chấm',
                    'Tự luận do giảng viên chấm thủ công'
                )}
                ${metric(
                    'Điểm trắc nghiệm',
                    number(submission.autoScore || 0),
                    'Điểm tạm thời trước khi chấm tự luận'
                )}
            </div>

            ${submission.feedback
                ? `
                    <div class="notice">
                        <strong>Nhận xét của giảng viên</strong>
                        <p>${esc(submission.feedback)}</p>
                    </div>
                `
                : ''
            }

            ${questionsHtml}
            <div id="result-images" class="attachments"></div>

            <div class="actions">
                <button id="open-solution" class="primary">Mở lời giải toàn màn hình</button>
                ${link('my-progress', 'Xem tiến độ')}
            </div>
        </section>

        <section class="card" style="margin-top: 24px">
            <h2>Lời giải từng bước (Tiến / Lùi)</h2>
            <p class="muted">Bấm Bước tiếp theo / Bước trước hoặc chọn trực tiếp số bước để theo dõi lập luận.</p>
            <div id="inline-solution-stepper"></div>
        </section>
    `;
}

async function historical(ctx, kind) {
    const id = ctx.param('submission');

    if (!id) {
        return false;
    }

    const submission = api.ownSubmission(id);

    if (submission.targetType !== kind) {
        throw Error('Loại bài nộp không khớp trang.');
    }

    if (submission.status === 'draft') {
        return false;
    }

    ctx.html(
        heading(
            'Chi tiết bài làm',
            'Lịch sử được giữ cả khi học liệu đã đóng hoặc khóa đã lưu trữ.'
        ) + resultMarkup(submission)
    );

    const submittedQuestions = api.questionsFor(submission);
    ctx.addCleanup(
        mountSolutionStepper(
            document.getElementById('inline-solution-stepper'),
            submittedQuestions
        )
    );

    on('#open-solution', 'click', () => {
        showSolutionModal(submittedQuestions);
    });

    await attachmentCards(
        document.getElementById('result-images'),
        submission.attachments || [],
        false,
        null,
        ctx
    );

    return true;
}

async function taking(ctx, kind) {
    if (await historical(ctx, kind)) {
        return;
    }

    const courses = studentCourses();
    let targets = api.list(kind === 'exam' ? 'exams' : 'assignments').filter((item) => {
        return courses.some((course) => {
            return course.id === item.courseId;
        });
    });

    if (ctx.param('lesson')) {
        const lessonParam = ctx.param('lesson');
        const lessonRecord = api.get('lessons', lessonParam);
        const byLesson = targets.filter((item) => {
            return item.lessonId === lessonParam;
        });

        if (byLesson.length) {
            targets = byLesson;
        } else if (lessonRecord) {
            const byChapter = targets.filter((item) => {
                return item.chapterId === lessonRecord.chapterId;
            });

            if (byChapter.length) {
                targets = byChapter;
            } else {
                const byCourse = targets.filter((item) => {
                    return item.courseId === lessonRecord.courseId;
                });

                if (byCourse.length) {
                    targets = byCourse;
                }
            }
        }
    }

    const target =
        targets.find((item) => {
            return item.id === ctx.param('id');
        }) ||
        targets.find((item) => {
            const hasSubmitted = api.submissionsFor(kind, item.id).some((sub) => {
                return sub.status !== 'draft';
            });
            return !hasSubmitted && item.status === 'open';
        }) ||
        targets[0];

    const pageTitle = kind === 'exam' ? 'Đề kiểm tra' : 'Luyện tập';
    const contentShell = !targets.length
        ? empty('Chưa có bài phù hợp.', link('courses', 'Xem khóa học'))
        : `
            <div class="toolbar">
                <select id="target-select" aria-label="Chọn bài">
                    ${options(targets, target.id)}
                </select>
            </div>
            <div id="taking-content"></div>
        `;

    ctx.html(
        heading(pageTitle, 'Làm bài trực tuyến hoặc nộp ảnh bài giải trên giấy.') + contentShell
    );

    if (!target) {
        return;
    }

    on('#target-select', 'change', (_, selectEl) => {
        ctx.setParams({
            id: selectEl.value,
            submission: '',
            lesson: ''
        });
    });

    const records = api.submissionsFor(kind, target.id).sort((a, b) => {
        return (b.createdAt || '').localeCompare(a.createdAt || '');
    });

    const selected =
        records.find((item) => {
            return item.id === ctx.param('submission');
        }) ||
        records.find((item) => {
            return item.status === 'draft';
        }) ||
        records[0];

    const holder = document.getElementById('taking-content');

    if (selected && selected.status !== 'draft') {
        const usedAttempts = records.filter((item) => {
            return item.status !== 'draft';
        }).length;
        const canRetry = usedAttempts < (target.maxAttempts || 1) && target.status === 'open';

        holder.innerHTML = `
            ${resultMarkup(selected)}
            <div class="actions">
                <button id="new-attempt" ${canRetry ? '' : 'disabled'}>Làm lượt mới</button>
            </div>
        `;

        const selectedQuestions = api.questionsFor(selected);
        ctx.addCleanup(
            mountSolutionStepper(
                document.getElementById('inline-solution-stepper'),
                selectedQuestions
            )
        );

        on('#open-solution', 'click', () => {
            showSolutionModal(selectedQuestions);
        });

        on('#new-attempt', 'click', () => {
            api.begin(kind, target.id);
            ctx.refresh();
        });

        await attachmentCards(
            document.getElementById('result-images'),
            selected.attachments || [],
            false,
            null,
            ctx
        );
        return;
    }

    if (!selected) {
        const scheduleInfo = kind === 'exam'
            ? `Thời lượng: ${target.durationMinutes} phút. Mở: ${date(target.startAt)} – ${date(target.endAt)}`
            : `Hạn nộp: ${date(target.dueAt)}`;

        const ruleNotice = kind === 'exam'
            ? 'Đồng hồ bắt đầu khi bấm vào làm. Tải lại trang không đặt lại thời gian. Bài tự nộp khi hết giờ.'
            : 'Có thể lưu nháp để làm tiếp. Sau khi nộp không thể sửa đáp án của lượt này.';

        const previewQuestions = (target.questionIds || [])
            .map((qid) => {
                return api.get('questions', qid);
            })
            .filter(Boolean);

        const practiceStepperSection = kind === 'assignment' && previewQuestions.some((q) => {
            return q.steps?.length;
        })
            ? `
                <section class="card" style="margin-top: 24px">
                    <h2>Lời giải từng bước có điều khiển Tiến / Lùi</h2>
                    <p class="muted">Mỗi bài tự luận được tách thành từng bước lập luận; bấm Bước tiếp theo / Bước trước để theo dõi highlight tại bước đang xem.</p>
                    <div id="inline-solution-stepper"></div>
                </section>
            `
            : '';

        holder.innerHTML = `
            <section class="card">
                <h2>${esc(target.title)}</h2>
                <p>${esc(target.description)}</p>
                <p>
                    ${badge(target.status)} · ${target.questionIds.length} câu · Tối đa ${target.maxAttempts || 1} lượt
                </p>
                <p>${scheduleInfo}</p>
                <div class="notice">${ruleNotice}</div>
                <button id="begin-taking" class="primary" ${target.status !== 'open' ? 'disabled' : ''}>
                    Bắt đầu làm bài
                </button>
            </section>
            ${practiceStepperSection}
        `;

        if (practiceStepperSection) {
            ctx.addCleanup(
                mountSolutionStepper(
                    document.getElementById('inline-solution-stepper'),
                    previewQuestions
                )
            );
        }

        on('#begin-taking', 'click', () => {
            api.begin(kind, target.id);
            ctx.refresh();
        });
        return;
    }

    const draft = selected;
    const questions = api.questionsFor(draft);
    let attachments = draft.attachments || [];
    let submitting = false;
    let uploading = false;

    const questionsMarkup = questions
        .map((question, index) => {
            const answerControl = question.type === 'mcq'
                ? (question.options || [])
                    .map((option) => {
                        const checked = draft.answers?.[question.id] === option ? 'checked' : '';

                        return `
                            <label class="check answer-option">
                                <input
                                    type="radio"
                                    name="${esc(question.id)}"
                                    value="${esc(option)}"
                                    ${checked}
                                >
                                <span>${mathText(option)}</span>
                            </label>
                        `;
                    })
                    .join('')
                : `
                    <label class="sr-only" for="answer-${esc(question.id)}">Câu trả lời câu ${index + 1}</label>
                    <textarea
                        id="answer-${esc(question.id)}"
                        name="${esc(question.id)}"
                        placeholder="Nhập lập luận hoặc nộp ảnh bài giải bên dưới"
                    >${esc(draft.answers?.[question.id] || '')}</textarea>
                `;

            const stepHintBtn = kind === 'assignment' && question.steps?.length
                ? `
                    <div class="actions" style="margin-top: 10px">
                        <button type="button" data-step-hint="${esc(question.id)}">
                            Xem lời giải từng bước (${question.steps.length} bước)
                        </button>
                    </div>
                `
                : '';

            return `
                <fieldset class="question" id="question-item-${index}">
                    <legend>Câu ${index + 1}. ${mathText(question.prompt)}</legend>
                    <p>${badge(question.type)} <small>Trọng số: ${number(question.points)}</small></p>
                    ${answerControl}
                    ${stepHintBtn}
                </fieldset>
            `;
        })
        .join('');

    const hasEssay = questions.some((question) => {
        return question.type !== 'mcq';
    });

    const uploadSection = hasEssay
        ? `
            <section class="upload">
                <h3>Ảnh bài giải tự luận</h3>
                <p class="muted">
                    Chọn ảnh có sẵn hoặc chụp bằng điện thoại trên thiết bị hỗ trợ. Tối đa 3 ảnh JPG/PNG, mỗi ảnh tối đa 5 MB.
                </p>
                <label for="answer-files">Chọn ảnh bài làm</label>
                <input id="answer-files" type="file" accept="image/jpeg,image/png" multiple>
                <label for="camera-file">Chụp bằng điện thoại</label>
                <input id="camera-file" type="file" accept="image/jpeg,image/png" capture="environment">
                <div id="draft-images" class="attachments"></div>
                <p id="upload-status" aria-live="polite"></p>
            </section>
        `
        : '';

    const questionMapHtml = questions
        .map((question, index) => {
            const hasAnswer = Boolean(String(draft.answers?.[question.id] || '').trim());
            return `
                <a
                    class="q-pill${hasAnswer ? ' answered' : ''}"
                    href="#question-item-${index}"
                    data-q-pill="${esc(question.id)}"
                    aria-label="Đi tới câu ${index + 1}"
                >
                    ${index + 1}
                </a>
            `;
        })
        .join('');

    const draftPracticeStepper = kind === 'assignment' && questions.some((q) => {
        return q.steps?.length;
    })
        ? `
            <section class="card" style="margin-top: 24px">
                <h2>Lời giải từng bước có điều khiển Tiến / Lùi</h2>
                <p class="muted">Mỗi bài tự luận được tách thành từng bước lập luận; bấm Bước tiếp theo / Bước trước để theo dõi highlight tại bước đang xem.</p>
                <div id="inline-solution-stepper"></div>
            </section>
        `
        : '';

    holder.innerHTML = `
        <div class="split">
            <section class="card">
                <h2>${esc(target.title)}</h2>
                <form id="answers-form">
                    ${questionsMarkup}
                    ${uploadSection}
                    <div class="form-error" role="alert"></div>
                    <div class="actions">
                        <button type="submit" class="primary">Nộp bài</button>
                        <button type="button" id="save-draft">Lưu nháp</button>
                    </div>
                    <p id="save-status" class="muted" aria-live="polite"></p>
                </form>
            </section>

            <aside class="card taking-aside">
                <h2>Thông tin lượt làm</h2>
                ${badge('draft')}
                <p>Lượt ${draft.attemptNumber} / ${target.maxAttempts || 1}</p>
                ${kind === 'exam'
                    ? '<div id="timer" class="timer" role="timer" aria-label="Thời gian còn lại"></div>'
                    : `<p>Hạn nộp: ${date(target.dueAt)}</p>`
                }
                <p id="answered-count" class="muted"></p>
                <nav class="question-map" aria-label="Bản đồ câu hỏi">
                    ${questionMapHtml}
                </nav>
                <p class="muted">Tự luận được chấm thủ công. Bài chờ chấm chưa có điểm tổng.</p>
            </aside>
        </div>
        ${draftPracticeStepper}
    `;

    if (draftPracticeStepper) {
        ctx.addCleanup(
            mountSolutionStepper(
                document.getElementById('inline-solution-stepper'),
                questions
            )
        );
    }

    const form = document.getElementById('answers-form');
    const formError = form.querySelector('.form-error');

    const collectAnswers = () => {
        const data = new FormData(form);
        return Object.fromEntries(
            questions.map((question) => {
                return [question.id, String(data.get(question.id) || '')];
            })
        );
    };

    const updateQuestionMap = () => {
        const currentAnswers = collectAnswers();
        let answeredTotal = 0;

        questions.forEach((question) => {
            const filled = Boolean(String(currentAnswers[question.id] || '').trim());

            if (filled) {
                answeredTotal++;
            }

            const pill = document.querySelector(`[data-q-pill="${question.id}"]`);
            pill?.classList.toggle('answered', filled);
        });

        const countEl = document.getElementById('answered-count');

        if (countEl) {
            countEl.textContent = `Đã trả lời: ${answeredTotal} / ${questions.length} câu`;
        }
    };

    updateQuestionMap();

    const saveCurrentDraft = () => {
        api.saveDraft(draft.id, collectAnswers(), attachments);
        document.getElementById('save-status').textContent =
            'Đã lưu nháp lúc ' + new Date().toLocaleTimeString('vi-VN');
    };

    const paintImages = () => {
        return attachmentCards(
            document.getElementById('draft-images'),
            attachments,
            true,
            async (imageId) => {
                const nextAttachments = attachments.filter((item) => {
                    return item.id !== imageId;
                });

                api.saveDraft(draft.id, collectAnswers(), nextAttachments);
                attachments = nextAttachments;
                await deleteImage(imageId);
                await paintImages();
            },
            ctx
        );
    };

    await paintImages();

    const addImageFiles = async (files) => {
        if (!files.length || uploading || submitting) {
            return;
        }

        formError.textContent = '';

        if (attachments.length + files.length > 3) {
            throw Error('Mỗi bài chỉ được đính kèm tối đa 3 ảnh.');
        }

        uploading = true;
        const added = [];

        try {
            document.getElementById('upload-status').textContent = 'Đang lưu ảnh…';

            for (const file of files) {
                added.push(await putImage(file));
            }

            const nextAttachments = [...attachments, ...added];
            api.saveDraft(draft.id, collectAnswers(), nextAttachments);
            attachments = nextAttachments;
            await paintImages();
            document.getElementById('upload-status').textContent = 'Ảnh đã được lưu trên trình duyệt.';
        } catch (error) {
            await Promise.all(
                added.map((item) => {
                    return deleteImage(item.id);
                })
            );
            formError.textContent = error.message;
            document.getElementById('upload-status').textContent = 'Chưa lưu ảnh. Vui lòng thử lại.';
        } finally {
            uploading = false;
        }
    };

    let draftTimer = null;

    ctx.addCleanup(() => {
        clearTimeout(draftTimer);
    });

    on('#save-draft', 'click', saveCurrentDraft);

    on('[data-step-hint]', 'click', (_, button) => {
        showSolutionModal(questions, button.dataset.stepHint);
    });

    on('#answers-form textarea, #answers-form input[type=radio]', 'input', () => {
        updateQuestionMap();
        clearTimeout(draftTimer);
        draftTimer = setTimeout(() => {
            try {
                saveCurrentDraft();
            } catch {
            }
        }, 400);
    });

    on('#answers-form textarea, #answers-form input[type=radio]', 'change', () => {
        updateQuestionMap();

        try {
            saveCurrentDraft();
        } catch (error) {
            formError.textContent = error.message;
        }
    });

    on('#answer-files, #camera-file', 'change', async (_, fileInput) => {
        const files = [...fileInput.files];
        fileInput.value = '';
        await addImageFiles(files);
    });

    const finishSubmission = async (automatic) => {
        if (submitting) {
            return;
        }

        if (uploading) {
            formError.textContent = 'Ảnh đang lưu. Vui lòng đợi.';
            return;
        }

        if (!automatic) {
            const confirmed = await confirmAction(
                'Nộp bài làm?',
                'Sau khi nộp bạn không thể chỉnh sửa lượt làm này.'
            );

            if (!confirmed) {
                return;
            }
        }

        submitting = true;

        try {
            api.submit(draft.id, collectAnswers(), attachments, automatic);
            toast(automatic ? 'Đã tự nộp khi hết giờ.' : 'Đã nộp bài làm.');
            ctx.refresh();
        } catch (error) {
            formError.textContent = error.message;
            submitting = false;
        }
    };

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        finishSubmission(false);
    });

    if (kind === 'exam') {
        const tick = () => {
            const seconds = Math.max(0, Math.ceil((Date.parse(draft.expiresAt) - Date.now()) / 1000));
            const timerEl = document.getElementById('timer');

            if (!timerEl) {
                return;
            }

            const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
            const secs = String(seconds % 60).padStart(2, '0');

            timerEl.textContent = `${mins}:${secs}`;
            timerEl.classList.toggle('urgent', seconds < 60);

            if (!seconds) {
                finishSubmission(true);
            }
        };

        const intervalId = setInterval(tick, 1000);
        ctx.addCleanup(() => {
            clearInterval(intervalId);
        });
        tick();
    }
}

export function practice(ctx) {
    return taking(ctx, 'assignment');
}

export function exam(ctx) {
    return taking(ctx, 'exam');
}

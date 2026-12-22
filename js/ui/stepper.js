import {
    esc,
    mathText
} from './format.js';
import {
    badge,
    empty,
    modal
} from './components.js';

export function mountSolutionStepper(container, questions, options = {}) {
    if (!container) {
        return () => {};
    }

    const withSteps = (questions || [])
        .map((question, idx) => {
            return {
                question,
                number: idx + 1,
                steps: question.steps || []
            };
        })
        .filter((entry) => {
            return entry.steps.length > 0;
        });

    if (!withSteps.length) {
        container.innerHTML = empty('Chưa có lời giải từng bước cho bài này.');
        return () => {};
    }

    const preferredIdx = options.initialQuestionId
        ? Math.max(0, withSteps.findIndex((item) => {
            return item.question.id === options.initialQuestionId;
        }))
        : Math.max(0, withSteps.findIndex((item) => {
            return item.question.type === 'essay';
        }));

    let questionIndex = preferredIdx >= 0 ? preferredIdx : 0;
    let stepIndex = 0;

    const paint = () => {
        const currentEntry = withSteps[questionIndex];
        const steps = currentEntry.steps;
        const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);

        const questionSelect = withSteps.length > 1
            ? `
                <label>
                    Chọn câu hỏi xem lời giải
                    <select data-stepper-question>
                        ${withSteps.map((entry, idx) => `
                            <option value="${idx}" ${idx === questionIndex ? 'selected' : ''}>
                                Câu ${entry.number}${entry.question.type === 'essay' ? ' (Tự luận)' : ''}
                            </option>
                        `).join('')}
                    </select>
                </label>
            `
            : '';

        const stepsListHtml = steps
            .map((step, idx) => {
                const isCurrent = idx === stepIndex;
                const isDone = idx < stepIndex;
                const isLocked = idx > stepIndex;
                const stateClass = isCurrent
                    ? ' current'
                    : isDone
                        ? ' done'
                        : ' upcoming';
                const statusTag = isCurrent
                    ? '<span class="tag stepper-now">Đang xem</span>'
                    : isDone
                        ? '<span class="tag active">Đã qua</span>'
                        : '<span class="tag">Bước tiếp theo</span>';

                return `
                    <article
                        class="step${stateClass}"
                        data-step-item="${idx}"
                        aria-current="${isCurrent ? 'step' : 'false'}"
                    >
                        <div class="step-head">
                            <h4>${mathText(step.title)}</h4>
                            ${statusTag}
                        </div>
                        <p class="lesson-text">${isLocked ? 'Bấm “Bước tiếp theo” để mở lập luận bước này.' : mathText(step.detail)}</p>
                    </article>
                `;
            })
            .join('');

        container.innerHTML = `
            <div class="stepper-box">
                ${questionSelect}
                <div class="stepper-prompt">
                    <div class="stepper-prompt-meta">
                        ${badge(currentEntry.question.type)}
                        <span class="tag">Bước ${stepIndex + 1} / ${steps.length}</span>
                        ${currentEntry.question.topic ? `<small>${esc(currentEntry.question.topic)}</small>` : ''}
                    </div>
                    <p><strong>Câu ${currentEntry.number}:</strong> ${mathText(currentEntry.question.prompt)}</p>
                </div>
                <div class="stepper-bar">
                    <div
                        class="progress"
                        role="progressbar"
                        aria-valuenow="${progressPercent}"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-label="Tiến độ lời giải từng bước"
                    >
                        <span style="width: ${progressPercent}%"></span>
                    </div>
                </div>
                <div class="stepper-list" aria-live="polite">
                    ${stepsListHtml}
                </div>
                <div class="actions stepper-controls">
                    <button type="button" data-stepper-prev ${stepIndex === 0 ? 'disabled' : ''}>
                        ← Bước trước
                    </button>
                    <button type="button" data-stepper-next class="primary" ${stepIndex === steps.length - 1 ? 'disabled' : ''}>
                        Bước tiếp theo →
                    </button>
                </div>
            </div>
        `;

        const questionSelectEl = container.querySelector('[data-stepper-question]');
        if (questionSelectEl) {
            questionSelectEl.onchange = () => {
                questionIndex = Number(questionSelectEl.value);
                stepIndex = 0;
                paint();
            };
        }

        const prevBtn = container.querySelector('[data-stepper-prev]');
        const nextBtn = container.querySelector('[data-stepper-next]');

        if (prevBtn) {
            prevBtn.onclick = () => {
                if (stepIndex > 0) {
                    stepIndex--;
                    paint();
                }
            };
        }

        if (nextBtn) {
            nextBtn.onclick = () => {
                if (stepIndex < steps.length - 1) {
                    stepIndex++;
                    paint();
                }
            };
        }

    };

    const handleKey = (event) => {
        if (!options.enableKeys) {
            return;
        }

        const tag = event.target?.tagName;

        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
            return;
        }

        const steps = withSteps[questionIndex].steps;

        if (event.key === 'ArrowLeft' && stepIndex > 0) {
            event.preventDefault();
            stepIndex--;
            paint();
        } else if (event.key === 'ArrowRight' && stepIndex < steps.length - 1) {
            event.preventDefault();
            stepIndex++;
            paint();
        }
    };

    if (options.enableKeys) {
        document.addEventListener('keydown', handleKey);
    }

    paint();

    return () => {
        if (options.enableKeys) {
            document.removeEventListener('keydown', handleKey);
        }
    };
}

export function showSolutionModal(questions, initialQuestionId = null) {
    const dialog = modal(
        'Lời giải từng bước',
        '<div id="modal-solution-stepper"></div>'
    );

    const cleanup = mountSolutionStepper(
        dialog.querySelector('#modal-solution-stepper'),
        questions,
        {
            initialQuestionId,
            enableKeys: true
        }
    );

    dialog.addEventListener('close', cleanup, { once: true });
    return dialog;
}

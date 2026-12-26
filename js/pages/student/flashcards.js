import * as api from '../../api.js';
import {
    esc,
    mathText,
    heading,
    empty,
    on,
    metric
} from '../../ui.js';

export function flashcards(ctx) {
    const enrolledCards = api.list('flashcards').filter((card) => {
        return card.status === 'active' && api.enrolled(card.courseId);
    });
    const cards = enrolledCards.length
        ? enrolledCards
        : api.list('flashcards').filter((card) => {
            return card.status === 'active';
        });

    let index = 0;
    let showingBack = false;
    let filtered = [...cards];
    const masteredIds = new Set();
    const quizAnswers = new Map();

    const topicOptions = [...new Set(cards.map((card) => {
        return card.topic;
    }))]
        .map((topic) => {
            return `<option value="${esc(topic)}">${esc(topic)}</option>`;
        })
        .join('');

    ctx.html(`
        ${heading(
            'Thẻ công thức & Trắc nghiệm nhanh',
            'Lật thẻ hai mặt (công thức + ví dụ) và làm câu đố nhanh để ôn tập cuối kỳ.'
        )}
        <div class="grid" id="flash-metrics"></div>
        <div class="toolbar" style="margin-top: 20px">
            <select id="flash-topic" aria-label="Chủ đề">
                <option value="">Tất cả chủ đề (${cards.length} thẻ)</option>
                ${topicOptions}
            </select>
            <button type="button" id="shuffle-cards">Trộn thẻ</button>
            <button type="button" id="reset-session">Làm mới phiên ôn</button>
        </div>
        <div id="flash-content"></div>
    `);

    const paintMetrics = () => {
        let correctTotal = 0;
        quizAnswers.forEach((result) => {
            if (result.correct) {
                correctTotal++;
            }
        });

        document.getElementById('flash-metrics').innerHTML = `
            ${metric('Bộ thẻ đang ôn', filtered.length, 'Giải tích 1 & Giải tích 2')}
            ${metric('Đã thuộc', `${masteredIds.size} / ${cards.length}`, 'Đánh dấu khi nhớ vững công thức')}
            ${metric('Câu đố nhanh đúng', `${correctTotal} / ${quizAnswers.size}`, 'Tự kiểm tra tức thì')}
        `;
    };

    const paint = () => {
        paintMetrics();

        const card = filtered[index];
        const container = document.getElementById('flash-content');

        if (!card) {
            container.innerHTML = empty('Chưa có thẻ trong chủ đề này.');
            return;
        }

        const answered = quizAnswers.get(card.id);
        const isMastered = masteredIds.has(card.id);
        const progressPercent = Math.round(((index + 1) / filtered.length) * 100);

        const quizButtonsHtml = (card.quizOptions || [])
            .map((option, optIdx) => {
                let extraClass = '';

                if (answered) {
                    if (option === card.quizAnswer) {
                        extraClass = ' is-correct';
                    } else if (option === answered.chosen && !answered.correct) {
                        extraClass = ' is-wrong';
                    }
                }

                return `
                    <button
                        type="button"
                        class="quiz-option${extraClass}"
                        data-quiz="${optIdx}"
                    >
                        ${mathText(option)}
                    </button>
                `;
            })
            .join('');

        const quizResultMarkup = answered
            ? `
                <div class="notice ${answered.correct ? 'success' : 'warning'}" id="quiz-result" aria-live="polite">
                    <strong>${answered.correct ? 'Chính xác!' : 'Chưa đúng.'}</strong>
                    ${card.quizExplain ? ` ${mathText(card.quizExplain)}` : ' Hãy lật thẻ để xem lại công thức.'}
                </div>
            `
            : '<p id="quiz-result" class="muted" aria-live="polite">Chọn một đáp án để kiểm tra nhanh.</p>';

        container.innerHTML = `
            <div class="flashcard-progress">
                <div class="flashcard-progress-meta">
                    <span class="tag">${esc(card.topic)}</span>
                    <strong>Thẻ ${index + 1} / ${filtered.length}</strong>
                </div>
                <div
                    class="progress"
                    role="progressbar"
                    aria-valuenow="${progressPercent}"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label="Tiến độ ôn thẻ công thức"
                >
                    <span style="width: ${progressPercent}%"></span>
                </div>
            </div>

            <div class="flashcard-scene">
                <button
                    type="button"
                    class="flashcard${showingBack ? ' is-flipped' : ''}"
                    id="flip-card"
                    aria-pressed="${showingBack}"
                >
                    <span class="flashcard-face flashcard-front">
                        <small>Mặt trước · Khái niệm / Công thức cần nhớ (bấm hoặc nhấn Space để lật)</small>
                        <strong class="flashcard-title">${mathText(card.front)}</strong>
                    </span>
                    <span class="flashcard-face flashcard-back">
                        <small>Mặt sau · Công thức đầy đủ & Ví dụ áp dụng</small>
                        <strong class="flashcard-formula">${mathText(card.back)}</strong>
                        ${card.example
                            ? `<span class="flashcard-example"><strong>Ví dụ:</strong> ${mathText(card.example)}</span>`
                            : ''
                        }
                    </span>
                </button>
            </div>

            <div class="actions flashcard-actions">
                <button type="button" id="prev-card" ${index === 0 ? 'disabled' : ''}>← Thẻ trước</button>
                <button type="button" id="toggle-flip" class="primary">Lật thẻ</button>
                <button type="button" id="next-card" ${index === filtered.length - 1 ? 'disabled' : ''}>Thẻ tiếp theo →</button>
                <button type="button" id="toggle-mastered" class="${isMastered ? 'primary' : ''}">
                    ${isMastered ? '✓ Đã thuộc thẻ này' : 'Đánh dấu đã thuộc'}
                </button>
            </div>
            <p class="flashcard-shortcuts">Phím tắt: Space để lật thẻ · ← / → để chuyển thẻ.</p>

            <section class="card" style="margin-top: 24px">
                <div class="page-heading">
                    <div>
                        <h2>Trắc nghiệm nhanh ôn cuối kỳ</h2>
                        <p>${mathText(card.quizPrompt)}</p>
                    </div>
                    <span class="tag">${answered ? (answered.correct ? 'Đã đúng' : 'Cần ôn lại') : 'Chưa làm'}</span>
                </div>
                <div class="quiz-grid">
                    ${quizButtonsHtml}
                </div>
                ${quizResultMarkup}
            </section>
        `;

        const toggleFlip = () => {
            showingBack = !showingBack;
            const cardBtn = document.getElementById('flip-card');

            if (cardBtn) {
                cardBtn.classList.toggle('is-flipped', showingBack);
                cardBtn.setAttribute('aria-pressed', String(showingBack));
            }
        };

        on('#flip-card, #toggle-flip', 'click', toggleFlip);

        on('#prev-card', 'click', () => {
            if (index > 0) {
                index--;
                showingBack = false;
                paint();
            }
        });

        on('#next-card', 'click', () => {
            if (index < filtered.length - 1) {
                index++;
                showingBack = false;
                paint();
            }
        });

        on('#toggle-mastered', 'click', () => {
            if (masteredIds.has(card.id)) {
                masteredIds.delete(card.id);
            } else {
                masteredIds.add(card.id);
            }

            paint();
        });

        on('[data-quiz]', 'click', (_, button) => {
            const chosen = card.quizOptions[Number(button.dataset.quiz)];
            const isCorrect = chosen === card.quizAnswer;

            quizAnswers.set(card.id, {
                chosen,
                correct: isCorrect
            });
            paint();
        });
    };

    const handleCardKeys = (event) => {
        const tag = event.target?.tagName;

        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !filtered.length) {
            return;
        }

        if (event.code === 'Space') {
            event.preventDefault();
            document.getElementById('flip-card')?.click();
        } else if (event.key === 'ArrowLeft' && index > 0) {
            event.preventDefault();
            index--;
            showingBack = false;
            paint();
        } else if (event.key === 'ArrowRight' && index < filtered.length - 1) {
            event.preventDefault();
            index++;
            showingBack = false;
            paint();
        }
    };

    document.addEventListener('keydown', handleCardKeys);
    ctx.addCleanup(() => {
        document.removeEventListener('keydown', handleCardKeys);
    });

    on('#flash-topic', 'change', (_, selectEl) => {
        filtered = cards.filter((card) => {
            return !selectEl.value || card.topic === selectEl.value;
        });
        index = 0;
        showingBack = false;
        paint();
    });

    on('#shuffle-cards', 'click', () => {
        filtered = [...filtered].sort(() => {
            return Math.random() - 0.5;
        });
        index = 0;
        showingBack = false;
        paint();
    });

    on('#reset-session', 'click', () => {
        masteredIds.clear();
        quizAnswers.clear();
        index = 0;
        showingBack = false;
        paint();
    });

    paint();
}

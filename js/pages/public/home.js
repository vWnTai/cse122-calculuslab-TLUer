import * as api from '../../api.js';
import { link } from '../../ui.js';
import { courseCard } from './course-card.js';

export function home(ctx) {
    const courses = api.list('courses').filter((course) => {
        return course.status === 'active';
    });

    const features = [
        [
            '∂',
            'Đồ thị tương tác',
            'Kéo tham số, xem tiếp tuyến và tổng Riemann thay đổi theo từng thao tác.'
        ],
        [
            '≡',
            'Lời giải từng bước',
            'Đi từ công thức đến lập luận. Chủ động tiến và lùi qua từng bước giải.'
        ],
        [
            '∫',
            'Luyện tập có phản hồi',
            'Làm bài trực tuyến hoặc nộp ảnh bài giải trên giấy để giảng viên chấm.'
        ]
    ];

    const featureCardsHtml = features
        .map(([icon, title, description]) => {
            return `
                <article class="card">
                    <div class="feature-number">${icon}</div>
                    <h2>${title}</h2>
                    <p class="muted">${description}</p>
                </article>
            `;
        })
        .join('');

    ctx.html(`
        <section class="hero">
            <div>
                <p class="eyebrow">Không gian học Giải tích</p>
                <h1>Nhìn thấy toán học.<br>Hiểu sâu từng bước.</h1>
                <p class="lead">
                    Khám phá ý nghĩa của giới hạn, đạo hàm và tích phân qua đồ thị tương tác.
                    Luyện tập, nhận phản hồi và theo dõi từng tiến bộ.
                </p>
                <div class="actions">
                    ${link('courses', 'Khám phá khóa học', {}, true)}
                    ${link('gallery', 'Thử phòng đồ thị')}
                </div>
                <p class="muted" style="margin-top: 24px">
                    Giải tích 1 & 2 · Dành cho sinh viên đại học
                </p>
            </div>

            <div class="hero-art" id="hero-art-card">
                <div class="eyebrow">Đạo hàm trong một hình vẽ</div>
                <svg
                    id="hero-tangent-svg"
                    viewBox="0 0 520 300"
                    role="img"
                    aria-label="Parabol y=x bình phương và tiếp tuyến tại điểm a"
                >
                    <defs>
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M40 0H0V40" fill="none" class="hero-grid-line" />
                        </pattern>
                    </defs>
                    <rect width="520" height="300" fill="url(#grid)" />
                    <path d="M30 240H500M260 15V285" fill="none" class="hero-axis" />
                    <text x="492" y="256" class="hero-axis-label" text-anchor="end">x</text>
                    <text x="270" y="27" class="hero-axis-label">y</text>
                    <text x="247" y="256" class="hero-axis-label" text-anchor="end">O</text>
                    <path
                        d="M100 15Q260 465 420 15"
                        fill="none"
                        class="hero-curve"
                        stroke-width="4"
                        stroke-linecap="round"
                    />
                    <g class="hero-fn-badge">
                        <rect x="148" y="22" width="100" height="28" rx="9" />
                        <text x="198" y="41" text-anchor="middle">f(x) = x²</text>
                    </g>
                    <line
                        id="hero-tangent-line"
                        x1="276"
                        y1="273.75"
                        x2="404"
                        y2="93.75"
                        class="hero-tangent"
                        stroke-width="3"
                        stroke-dasharray="8 6"
                        stroke-linecap="round"
                    />
                    <circle id="hero-dot-halo" cx="340" cy="183.75" r="14" class="hero-dot-halo" />
                    <circle id="hero-dot" cx="340" cy="183.75" r="6" class="hero-dot" />
                    <text id="hero-label" x="356" y="178" class="hero-label">f′(a)</text>
                </svg>
                <div class="caption">
                    <span class="tag">Học bằng khám phá</span>
                    <small id="hero-art-meta">f(x) = x² · Tiếp tuyến</small>
                </div>
            </div>
        </section>

        <div class="grid">
            ${featureCardsHtml}
        </div>

        <div class="section-head">
            <div>
                <p class="eyebrow">Lộ trình học tập</p>
                <h2>Bắt đầu từ nền tảng</h2>
            </div>
            ${link('courses', 'Tất cả khóa học')}
        </div>

        <div class="grid">
            ${courses.map(courseCard).join('')}
        </div>
    `);

}

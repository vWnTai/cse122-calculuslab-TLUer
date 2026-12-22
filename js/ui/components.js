import {
    labels,
    esc,
    url
} from './format.js';

export function link(page, text, params = {}, primary = false) {
    const variant = primary ? ' primary' : '';

    return `<a class="button${variant}" href="${esc(url(page, params))}">${esc(text)}</a>`;
}

export function badge(status) {
    return `<span class="tag ${esc(status)}">${esc(labels[status] || status)}</span>`;
}

export function heading(title, subtitle = '', actions = '') {
    return `
        <div class="page-heading">
            <div>
                <h1>${esc(title)}</h1>
                <p>${esc(subtitle)}</p>
            </div>
            ${actions}
        </div>
    `;
}

export function empty(text = 'Chưa có dữ liệu.', action = '') {
    return `
        <div class="empty">
            <h2>${esc(text)}</h2>
            <p>Hãy thử thay đổi bộ lọc hoặc quay lại sau.</p>
            ${action}
        </div>
    `;
}

export function metric(label, value, detail = '') {
    return `
        <div class="card">
            <div class="metric-label">${esc(label)}</div>
            <div class="metric">${esc(value)}</div>
            <small>${esc(detail)}</small>
        </div>
    `;
}

export function table(headers, rows) {
    if (!rows.length) {
        return empty();
    }

    const headHtml = headers.map((header) => {
        return `<th scope="col">${esc(header)}</th>`;
    }).join('');

    const bodyHtml = rows.map((cells) => {
        const rowCells = cells.map((cell) => {
            return `<td>${cell}</td>`;
        }).join('');
        return `<tr>${rowCells}</tr>`;
    }).join('');

    return `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>${headHtml}</tr>
                </thead>
                <tbody>
                    ${bodyHtml}
                </tbody>
            </table>
        </div>
    `;
}

export function chart(buckets, title = 'Phân bố điểm') {
    const max = Math.max(1, ...buckets.map((item) => {
        return item.value;
    }));

    const ariaText = title + ': ' + buckets.map((item) => {
        return item.label + ' ' + item.value;
    }).join(', ');

    const barsHtml = buckets.map((bucket, index) => {
        const width = 500 / buckets.length;
        const x = 60 + index * width;
        const height = (bucket.value / max) * 160;

        return `
            <rect
                x="${x + 12}"
                y="${190 - height}"
                width="${width - 24}"
                height="${height}"
                rx="6"
                fill="#6556da"
            />
            <text
                x="${x + width / 2}"
                y="${180 - height}"
                text-anchor="middle"
                fill="currentColor"
                font-size="15"
            >
                ${bucket.value}
            </text>
            <text
                x="${x + width / 2}"
                y="220"
                text-anchor="middle"
                fill="currentColor"
                font-size="14"
            >
                ${esc(bucket.label)}
            </text>
        `;
    }).join('');

    return `
        <svg
            viewBox="0 0 600 250"
            class="bar-chart"
            role="img"
            aria-label="${esc(ariaText)}"
        >
            <title>${esc(title)}</title>
            ${barsHtml}
        </svg>
    `;
}

export function toast(text) {
    const el = document.getElementById('toast');

    el.textContent = text;
    el.classList.add('visible');

    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
        el.classList.remove('visible');
    }, 4500);
}

export function closeModal() {
    const dialog = document.getElementById('modal');

    if (dialog.open && dialog.close) {
        dialog.close();
    } else {
        dialog.removeAttribute('open');
    }

    dialog.replaceChildren();
}

export function modal(title, body) {
    const dialog = document.getElementById('modal');

    dialog.innerHTML = `
        <div class="dialog-heading">
            <h2 id="modal-title">${esc(title)}</h2>
            <button type="button" aria-label="Đóng hộp thoại" data-close-modal>×</button>
        </div>
        ${body}
    `;

    dialog.querySelector('[data-close-modal]').onclick = closeModal;

    if (!dialog.open) {
        if (dialog.showModal) {
            dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
    }

    return dialog;
}

export function confirmAction(title, message) {
    return new Promise((resolve) => {
        const dialog = modal(
            title,
            `
                <p>${esc(message)}</p>
                <div class="actions">
                    <button type="button" data-yes class="primary">Xác nhận</button>
                    <button type="button" data-no>Hủy</button>
                </div>
            `
        );

        const finish = (accepted) => {
            closeModal();
            resolve(accepted);
        };

        dialog.querySelector('[data-yes]').onclick = () => {
            finish(true);
        };

        dialog.querySelector('[data-no]').onclick = () => {
            finish(false);
        };

        dialog.querySelector('[data-close-modal]').onclick = () => {
            finish(false);
        };

        dialog.addEventListener(
            'cancel',
            () => {
                resolve(false);
            },
            { once: true }
        );
    });
}

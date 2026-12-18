import * as api from '../../api.js';
import {
    esc,
    heading,
    empty,
    on,
    modal
} from '../../ui.js';
import {
    graphMarkup,
    mountGraph
} from '../../graph.js';

export function gallery(ctx) {
    const items = api.list('graphGallery').filter((item) => {
        return item.status === 'published';
    });

    const categoryOptions = [...new Set(items.map((item) => {
        return item.category;
    }))]
        .map((category) => {
            return `<option>${esc(category)}</option>`;
        })
        .join('');

    const graphSymbols = {
        integral: '∫',
        limit: 'lim',
        tangent: 'f′(x)'
    };

    ctx.html(`
        ${heading('Phòng đồ thị', 'Tự tay khám phá các khái niệm Giải tích.')}
        <div class="toolbar">
            <input
                id="gallery-search"
                aria-label="Tìm đồ thị"
                placeholder="Tìm đồ thị…"
            >
            <select id="category" aria-label="Chủ đề">
                <option value="">Tất cả chủ đề</option>
                ${categoryOptions}
            </select>
        </div>
        <div id="gallery-list" class="grid"></div>
    `);

    const renderGallery = () => {
        const query = document.getElementById('gallery-search').value.toLowerCase();
        const category = document.getElementById('category').value;

        const filtered = items.filter((item) => {
            const matchesTitle = item.title.toLowerCase().includes(query);
            const matchesCategory = !category || category === item.category;

            return matchesTitle && matchesCategory;
        });

        document.getElementById('gallery-list').innerHTML =
            filtered
                .map((item) => {
                    const symbol = graphSymbols[item.graphType] || 'f′(x)';

                    return `
                        <article class="card">
                            <div class="course-visual">${symbol}</div>
                            <span class="tag">${esc(item.category)}</span>
                            <h2 style="margin-top: 16px">${esc(item.title)}</h2>
                            <p class="muted">${esc(item.description)}</p>
                            <button data-open-graph="${esc(item.id)}" class="primary">
                                Khám phá đồ thị
                            </button>
                        </article>
                    `;
                })
                .join('') || empty();

        on('[data-open-graph]', 'click', (_, button) => {
            const selected = items.find((item) => {
                return item.id === button.dataset.openGraph;
            });

            const dialog = modal(selected.title, graphMarkup('modal-graph'));
            const cleanup = mountGraph(dialog.querySelector('.graph-widget'), {
                ...selected.presetConfig,
                mode: selected.graphType
            });

            dialog.addEventListener('close', cleanup, { once: true });
        });
    };

    on('#gallery-search', 'input', renderGallery);
    on('#category', 'change', renderGallery);
    renderGallery();
}

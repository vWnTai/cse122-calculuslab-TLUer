import {
    presets,
    normalizeMode
} from './math.js';
import { renderFunctionGraph } from './renderers-1d.js';

export function graphMarkup(id = 'graph', options = {}) {
    const drawerAttr = options.collapsed ? '' : ' open';
    const presetOptions = Object.entries(presets)
        .map(([key, item]) => {
            return `<option value="${key}">${item.label}</option>`;
        })
        .join('');

    return `
        <div class="graph-widget" data-graph="${id}">
            <div class="graph-stage">
                <canvas
                    class="graph-canvas"
                    aria-label="Đồ thị hàm số tương tác y = f(x), tiếp tuyến và miền tích phân."
                    role="img"
                ></canvas>
                <div
                    class="graph-zoom-tools"
                    role="group"
                    aria-label="Phóng to thu nhỏ đồ thị"
                >
                    <button
                        type="button"
                        data-zoom-in
                        aria-label="Phóng to đồ thị"
                        title="Phóng to (+)"
                    >
                        +
                    </button>
                    <button
                        type="button"
                        data-zoom-out
                        aria-label="Thu nhỏ đồ thị"
                        title="Thu nhỏ (−)"
                    >
                        −
                    </button>
                </div>
            </div>
            <div class="graph-bar">
                <output class="graph-summary" aria-live="polite"></output>
                <div class="graph-mini-actions">
                    <button type="button" data-reset-graph aria-label="Đặt lại đồ thị" title="Đặt lại đồ thị">
                        ↺ Đặt lại
                    </button>
                </div>
            </div>
            <details class="graph-drawer"${drawerAttr}>
                <summary>Thay đổi hàm số & kéo tham số</summary>
                <div class="graph-controls">
                    <label>
                        <span class="graph-field-head">Hàm số y = f(x)</span>
                        <select name="preset">
                            ${presetOptions}
                        </select>
                    </label>
                    <label>
                        <span class="graph-field-head">Chế độ minh họa</span>
                        <select name="mode">
                            <option value="tangent">Đạo hàm & tiếp tuyến</option>
                            <option value="limit">Giới hạn & cát tuyến</option>
                            <option value="integral">Miền tích phân & diện tích</option>
                        </select>
                    </label>
                    <label>
                        <span class="graph-field-head">
                            <span data-label="a">Điểm a</span>
                            <output data-output="a"></output>
                        </span>
                        <input type="range" name="a" min="-2.5" max="2.5" step=".05" value="1">
                    </label>
                    <label>
                        <span class="graph-field-head">
                            <span data-label="b">Độ lệch Δx</span>
                            <output data-output="b"></output>
                        </span>
                        <input type="range" name="b" min="-2" max="3" step=".05" value="1">
                    </label>
                    <label>
                        <span class="graph-field-head">
                            <span data-label="n">Số đoạn chia n</span>
                            <output data-output="n"></output>
                        </span>
                        <input type="range" name="n" min="1" max="60" value="10">
                    </label>
                    <label>
                        <span class="graph-field-head">
                            <span>Phóng to</span>
                            <output data-output="zoom">100%</output>
                        </span>
                        <input type="range" name="zoom" min=".4" max="5" step=".05" value="1">
                    </label>
                </div>
            </details>
        </div>
    `;
}

export function mountGraph(root, config = {}) {
    if (!root) {
        return () => {};
    }

    const canvas = root.querySelector('canvas');
    const summary = root.querySelector('.graph-summary');
    const controls = root.querySelectorAll('select, input');

    const BASE_ZOOM_SCALE = 0.4;
    let cx = 0;
    let cy = 0;
    let drag = null;

    const byName = (name) => {
        return root.querySelector(`[name="${name}"]`);
    };

    const presetKey = presets[config.presetKey] ? config.presetKey : 'x2';
    const initMode = normalizeMode(config.mode);

    const initial = {
        preset: presetKey,
        mode: initMode,
        a:
            config.a ??
            config.params?.a ??
            config.x0 ??
            config.params?.x0 ??
            config.xApproach ??
            config.params?.xApproach ??
            (initMode === 'integral' ? 0 : 1),
        b:
            config.b ??
            config.params?.b ??
            config.dx ??
            config.params?.dx ??
            1,
        n: config.n ?? config.params?.n ?? 10,
        zoom: config.zoom ?? config.params?.zoom ?? 1
    };

    function syncLabels(mode) {
        const labelA = root.querySelector('[data-label="a"]');
        const labelB = root.querySelector('[data-label="b"]');
        const labelN = root.querySelector('[data-label="n"]');

        if (!labelA) {
            return;
        }

        if (mode === 'integral') {
            labelA.textContent = 'Cận trái a';
            labelB.textContent = 'Cận phải b';
            labelN.textContent = 'Số hình chữ nhật n';
        } else if (mode === 'limit') {
            labelA.textContent = 'Điểm x₀';
            labelB.textContent = 'Khoảng cách Δx';
            labelN.textContent = 'Số đoạn chia n';
        } else {
            labelA.textContent = 'Điểm tiếp xúc a';
            labelB.textContent = 'Độ lệch Δx';
            labelN.textContent = 'Số đoạn chia n';
        }
    }

    function restore() {
        for (const [key, value] of Object.entries(initial)) {
            byName(key).value = value;
        }

        cx = 0;
        cy = 0;
        draw();
    }

    function draw() {
        const selectedKey = byName('preset').value;
        const preset = presets[selectedKey] || presets.x2;
        const mode = normalizeMode(byName('mode').value);

        syncLabels(mode);

        const a = Number(byName('a').value);
        const b = Number(byName('b').value);
        const n = Number(byName('n').value);
        const zoom = Number(byName('zoom').value);

        for (const key of ['a', 'b', 'n']) {
            root.querySelector(`[data-output="${key}"]`).textContent = byName(key).value;
        }

        const zoomOutput = root.querySelector('[data-output="zoom"]');

        if (zoomOutput) {
            zoomOutput.textContent = Math.round(zoom * 100) + '%';
        }

        const zoomInBtn = root.querySelector('[data-zoom-in]');
        const zoomOutBtn = root.querySelector('[data-zoom-out]');

        if (zoomInBtn) {
            zoomInBtn.disabled = zoom >= 4.99;
        }

        if (zoomOutBtn) {
            zoomOutBtn.disabled = zoom <= 0.41;
        }

        const width = canvas.clientWidth || 640;
        const height = canvas.clientHeight || 340;
        const scale = Math.min(width / 8, height / 6.5) * zoom * BASE_ZOOM_SCALE;
        const toScreen = (x, y) => {
            return [width / 2 + (x - cx) * scale, height / 2 - (y - cy) * scale];
        };

        renderFunctionGraph({
            canvas,
            summary,
            preset,
            mode,
            a,
            b,
            n,
            width,
            height,
            scale,
            cx,
            toScreen
        });
    }

    const MIN_ZOOM = 0.4;
    const MAX_ZOOM = 5.0;
    function applyZoom(nextZoom) {
        const zoomInput = byName('zoom');
        const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
        zoomInput.value = String(Math.round(clamped * 100) / 100);
        draw();
    }

    controls.forEach((element) => {
        element.addEventListener('input', draw);
    });

    root.querySelector('[data-reset-graph]').addEventListener('click', () => {
        restore();
    });

    root.querySelector('[data-zoom-in]')?.addEventListener('click', () => {
        const currentZoom = Number(byName('zoom').value) || 1;
        applyZoom(currentZoom * 1.25);
    });

    root.querySelector('[data-zoom-out]')?.addEventListener('click', () => {
        const currentZoom = Number(byName('zoom').value) || 1;
        applyZoom(currentZoom / 1.25);
    });

    canvas.addEventListener('pointerdown', (event) => {
        drag = {
            x: event.clientX,
            y: event.clientY,
            cx,
            cy
        };
        canvas.setPointerCapture?.(event.pointerId);
    });

    canvas.addEventListener('pointermove', (event) => {
        if (!drag) {
            return;
        }

        const scale =
            Math.min((canvas.clientWidth || 640) / 8, (canvas.clientHeight || 340) / 6.5) *
            Number(byName('zoom').value) *
            BASE_ZOOM_SCALE;

        cx = drag.cx - (event.clientX - drag.x) / scale;
        cy = drag.cy + (event.clientY - drag.y) / scale;
        draw();
    });

    canvas.addEventListener('pointerup', () => {
        drag = null;
    });

    canvas.addEventListener('pointercancel', () => {
        drag = null;
    });

    const resizeObserver = typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(draw);

    resizeObserver?.observe(canvas);
    restore();

    return () => {
        resizeObserver?.disconnect();
    };
}

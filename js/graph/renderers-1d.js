import {
    prepareCanvas,
    graphPalette,
    drawAxes,
    drawCurve
} from './canvas.js';

export function renderFunctionGraph({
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
}) {
    const dx = Math.abs(b) < 0.02 ? 0.05 : b;
    const rectCount = Math.max(1, n);
    const areaStep = (b - a) / rectCount;
    let area = 0;

    for (let i = 0; i < rectCount; i++) {
        area += preset.f(a + (i + 0.5) * areaStep) * areaStep;
    }

    if (mode === 'integral') {
        const exactText = preset.exactInt
            ? ` | Diện tích chính xác Newton–Leibniz = ${preset.exactInt(a, b).toFixed(4)} (sai số ≈ ${Math.abs(area - preset.exactInt(a, b)).toFixed(4)})`
            : '';

        summary.textContent = `Miền tích phân ${preset.label} trên [${a.toFixed(2)}, ${b.toFixed(2)}] với n = ${n}: tổng Riemann ≈ ${area.toFixed(4)}${exactText}.`;
    } else if (mode === 'limit') {
        const secantSlope = (preset.f(a + dx) - preset.f(a)) / dx;
        summary.textContent = `${preset.label}: f(${a.toFixed(2)}) = ${preset.f(a).toFixed(3)}; f′(${a.toFixed(2)}) = ${preset.d(a).toFixed(3)}. Cát tuyến Δx = ${dx.toFixed(2)} có hệ số góc ≈ ${secantSlope.toFixed(3)} → tiến về tiếp tuyến khi Δx → 0.`;
    } else {
        summary.textContent = `${preset.label}: f(${a.toFixed(2)}) = ${preset.f(a).toFixed(3)}; đạo hàm f′(${a.toFixed(2)}) = ${preset.d(a).toFixed(3)}. Tiếp tuyến: y = ${preset.d(a).toFixed(3)}(x − ${a.toFixed(2)}) + ${preset.f(a).toFixed(3)}.`;
    }

    const ctx = prepareCanvas(canvas, width, height);

    if (!ctx) {
        return;
    }

    const palette = graphPalette();
    drawAxes(ctx, width, height, toScreen, palette);

    const plot = (fn, color, dashed = false, jumpAt = null) => {
        drawCurve(ctx, width, height, scale, cx, toScreen, fn, color, dashed, jumpAt);
    };

    if (mode === 'integral') {
        ctx.fillStyle = palette.curveFill;
        ctx.strokeStyle = palette.curveStroke;
        ctx.lineWidth = 1;

        for (let i = 0; i < rectCount; i++) {
            const left = a + i * areaStep;
            const right = left + areaStep;
            const value = preset.f((left + right) / 2);
            const [xPos, yPos] = toScreen(left, value);
            const [rightPos, zeroPos] = toScreen(right, 0);

            ctx.fillRect(xPos, yPos, rightPos - xPos, zeroPos - yPos);
            ctx.strokeRect(xPos, yPos, rightPos - xPos, zeroPos - yPos);
        }
    }

    plot(preset.f, palette.curve, false, preset.jumpAt ?? null);

    if (preset.holeAt !== undefined) {
        const [hx, hy] = toScreen(preset.holeAt, preset.f(preset.holeAt));
        ctx.fillStyle = palette.holeFill;
        ctx.strokeStyle = palette.curve;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    if (preset.jumpAt !== undefined) {
        const [lx, ly] = toScreen(preset.jumpAt, 0);
        const [rx, ry] = toScreen(preset.jumpAt, 1);

        ctx.fillStyle = palette.holeFill;
        ctx.strokeStyle = palette.curve;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = palette.curve;
        ctx.beginPath();
        ctx.arc(rx, ry, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    if (mode !== 'integral') {
        plot((x) => {
            return preset.d(a) * (x - a) + preset.f(a);
        }, palette.tangent, true);

        if (mode === 'limit') {
            const secantSlope = (preset.f(a + dx) - preset.f(a)) / dx;

            plot((x) => {
                return secantSlope * (x - a) + preset.f(a);
            }, palette.secondary, true);

            ctx.fillStyle = palette.secondary;
            ctx.beginPath();
            ctx.arc(...toScreen(a + dx, preset.f(a + dx)), 5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = palette.curve;
        ctx.beginPath();
        ctx.arc(...toScreen(a, preset.f(a)), 5.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

export function prepareCanvas(canvas, width, height) {
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        return null;
    }

    const dpr = globalThis.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    return ctx;
}

export function graphPalette() {
    return {
        grid: '#e0e6f0',
        axis: '#8d9cb5',
        label: '#5d6b82',
        curve: '#4338ca',
        curveFill: '#4338ca28',
        curveStroke: '#4338ca77',
        tangent: '#b56813',
        secondary: '#146c52',
        holeFill: '#fff'
    };
}

export function drawAxes(ctx, width, height, toScreen, palette = graphPalette()) {
    ctx.font = '12px Segoe UI';
    ctx.lineWidth = 1;

    const origin = toScreen(0, 0);
    const pxPerUnit = Math.max(1, Math.abs(toScreen(1, 0)[0] - origin[0]));
    const rawStep = 34 / pxPerUnit;
    const step = rawStep <= 1 ? 1 : rawStep <= 2 ? 2 : rawStep <= 5 ? 5 : 10;

    const minX = Math.floor((-origin[0] / pxPerUnit) / step) * step - step;
    const maxX = Math.ceil(((width - origin[0]) / pxPerUnit) / step) * step + step;
    const minY = Math.floor((-(height - origin[1]) / pxPerUnit) / step) * step - step;
    const maxY = Math.ceil((origin[1] / pxPerUnit) / step) * step + step;

    for (let xVal = minX; xVal <= maxX; xVal += step) {
        const [x] = toScreen(xVal, 0);
        ctx.strokeStyle = palette.grid;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();

        if (xVal !== 0 && x > 10 && x < width - 16) {
            ctx.fillStyle = palette.label;
            const labelY = Math.min(height - 8, Math.max(15, origin[1] + 15));
            ctx.fillText(xVal, x + 3, labelY);
        }
    }

    for (let yVal = minY; yVal <= maxY; yVal += step) {
        const [, y] = toScreen(0, yVal);
        ctx.strokeStyle = palette.grid;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        if (yVal !== 0 && y > 12 && y < height - 10) {
            ctx.fillStyle = palette.label;
            const labelX = Math.min(width - 26, Math.max(6, origin[0] + 6));
            ctx.fillText(yVal, labelX, y - 3);
        }
    }

    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, origin[1]);
    ctx.lineTo(width, origin[1]);
    ctx.moveTo(origin[0], 0);
    ctx.lineTo(origin[0], height);
    ctx.stroke();

    ctx.fillStyle = palette.label;
    ctx.fillText('x', width - 14, Math.min(height - 10, Math.max(15, origin[1] - 8)));
    ctx.fillText('y', Math.min(width - 14, Math.max(10, origin[0] + 8)), 15);
}

export function drawCurve(ctx, width, height, scale, cx, toScreen, fn, color, dashed = false, jumpAt = null) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.setLineDash(dashed ? [7, 5] : []);
    ctx.beginPath();

    let started = false;
    let prevX = null;

    for (let px = 0; px <= width; px += 2) {
        const x = (px - width / 2) / scale + cx;

        if (jumpAt !== null && prevX !== null && prevX < jumpAt && x >= jumpAt) {
            ctx.stroke();
            ctx.beginPath();
            started = false;
        }

        prevX = x;

        const y = fn(x);
        const py = toScreen(x, y)[1];

        if (!Number.isFinite(py) || Math.abs(py) > height * 10) {
            started = false;
            continue;
        }

        if (!started) {
            ctx.moveTo(px, py);
            started = true;
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.stroke();
    ctx.setLineDash([]);
}

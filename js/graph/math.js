export const presets = {
    x2: {
        label: 'f(x) = x²',
        f: (x) => {
            return x * x;
        },
        d: (x) => {
            return 2 * x;
        },
        exactInt: (a, b) => {
            return (b ** 3 - a ** 3) / 3;
        }
    },
    x3: {
        label: 'f(x) = x³',
        f: (x) => {
            return x ** 3;
        },
        d: (x) => {
            return 3 * x * x;
        },
        exactInt: (a, b) => {
            return (b ** 4 - a ** 4) / 4;
        }
    },
    cubic: {
        label: 'f(x) = x³ − 3x',
        f: (x) => {
            return x ** 3 - 3 * x;
        },
        d: (x) => {
            return 3 * x * x - 3;
        },
        exactInt: (a, b) => {
            return (b ** 4 / 4 - 1.5 * b * b) - (a ** 4 / 4 - 1.5 * a * a);
        }
    },
    sin: {
        label: 'f(x) = sin(x)',
        f: Math.sin,
        d: Math.cos,
        exactInt: (a, b) => {
            return -Math.cos(b) + Math.cos(a);
        }
    },
    cos: {
        label: 'f(x) = cos(x)',
        f: Math.cos,
        d: (x) => {
            return -Math.sin(x);
        },
        exactInt: (a, b) => {
            return Math.sin(b) - Math.sin(a);
        }
    },
    sinc: {
        label: 'f(x) = sin(x)/x',
        f: (x) => {
            return Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x;
        },
        d: (x) => {
            return Math.abs(x) < 1e-5
                ? 0
                : (x * Math.cos(x) - Math.sin(x)) / (x * x);
        },
        holeAt: 0
    },
    exp: {
        label: 'f(x) = eˣ',
        f: Math.exp,
        d: Math.exp,
        exactInt: (a, b) => {
            return Math.exp(b) - Math.exp(a);
        }
    },
    piecewise: {
        label: 'Hàm phân nhánh (x < 0: x²; x ≥ 0: x + 1)',
        f: (x) => {
            return x < 0 ? x * x : x + 1;
        },
        d: (x) => {
            return x < 0 ? 2 * x : 1;
        },
        jumpAt: 0
    }
};

export function normalizeMode(mode) {
    const normalized = String(mode || '').toLowerCase();

    if (normalized.includes('integral') || normalized.includes('riemann')) {
        return 'integral';
    }

    if (normalized.includes('limit')) {
        return 'limit';
    }

    return 'tangent';
}

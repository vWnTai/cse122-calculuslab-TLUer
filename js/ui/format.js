export const labels = {
    active: 'Hoạt động',
    archived: 'Lưu trữ',
    published: 'Đã xuất bản',
    draft: 'Bản nháp',
    closed: 'Đã đóng',
    cancelled: 'Đã hủy',
    pending: 'Chờ duyệt',
    rejected: 'Bị từ chối',
    disabled: 'Vô hiệu hóa',
    open: 'Đang mở',
    submitted: 'Chờ chấm',
    graded: 'Đã chấm',
    invalidated: 'Vô hiệu hóa',
    student: 'Sinh viên',
    teacher: 'Giảng viên',
    admin: 'Quản trị viên',
    easy: 'Dễ',
    medium: 'Trung bình',
    hard: 'Khó',
    mcq: 'Trắc nghiệm',
    essay: 'Tự luận'
};

const base = new URL('../../', import.meta.url);

export function esc(value) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    };

    return String(value ?? '').replace(/[&<>"']/g, (char) => {
        return map[char];
    });
}

export function mathText(value) {
    let text = esc(value);

    text = text.replace(/∫\[([^\]]+?)\.\.([^\]]+?)\]/g, '<span class="math-op">∫<sub>$1</sub><sup>$2</sup></span>');
    text = text.replace(/∫\[([^\]]+?)\.\.([^)]+?)\)/g, '<span class="math-op">∫<sub>$1</sub><sup>$2</sup></span>');
    text = text.replace(/Σ\(([^)]+?)\.\.([^)]+?)\)/g, '<span class="math-op">Σ<sub>$1</sub><sup>$2</sup></span>');
    text = text.replace(/\blim\(((?:[^()]|\([^()]*\))+)\)/g, '<span class="math-lim">lim<sub>$1</sub></span>');
    text = text.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');
    text = text.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
    text = text.replace(/\^\(((?:[^()]|\([^()]*\))+)\)/g, '<sup>$1</sup>');
    text = text.replace(/_\(([^()]+)\)/g, '<sub>$1</sub>');
    text = text.replace(/\^([0-9a-zA-Zαβγλθφ∞+\-−′']+)/g, '<sup>$1</sup>');
    text = text.replace(/([A-Za-zÀ-ỹ∫∬∮Δ∇Σ]|&#39;|′)_([A-Za-z0-9À-ỹαβγλθφρ]+)(?![A-Za-z0-9_])/g, '$1<sub>$2</sub>');

    return text;
}

export function url(page, params = {}) {
    const targetPath = page === 'index' ? 'index.html' : 'pages/' + page + '.html';
    const resolved = new URL(targetPath, base);

    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
            resolved.searchParams.set(key, value);
        }
    });

    return resolved.href;
}

export function date(value) {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        dateStyle: 'short',
        timeStyle: 'short'
    });
}

export function number(value) {
    if (value == null) {
        return '—';
    }

    return Number(value).toLocaleString('vi-VN', {
        maximumFractionDigits: 2
    });
}

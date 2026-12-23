export const KEY = 'calculuslab.app.v10';
export const SESSION = 'calculuslab.session';

let db;

export const clone = (value) => {
    return JSON.parse(JSON.stringify(value));
};

export const now = () => {
    return new Date().toISOString();
};

export const uid = (prefix) => {
    return prefix + '-' + crypto.randomUUID();
};

export class AppError extends Error {
    constructor(message, code = 'VALIDATION') {
        super(message);
        this.code = code;
    }
}

export function fail(message) {
    throw new AppError(message);
}

export function requireValue(value, message) {
    const trimmed = String(value ?? '').trim();

    if (!trimmed) {
        fail(message);
    }

    return trimmed;
}

export function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
        throw new AppError(
            'Không lưu được dữ liệu. Bộ nhớ trình duyệt có thể đã đầy.',
            'STORAGE'
        );
    }
}

export async function init() {
    const stored = localStorage.getItem(KEY);

    if (stored) {
        try {
            db = JSON.parse(stored);

            if (!Array.isArray(db.users) || !Array.isArray(db.courses)) {
                throw Error();
            }
        } catch {
            throw new AppError(
                'Dữ liệu cục bộ không hợp lệ. Dùng nút khôi phục dữ liệu mẫu.',
                'STORAGE'
            );
        }
    } else {
        const response = await fetch(new URL('../../db.json', import.meta.url));

        if (!response.ok) {
            throw new AppError(
                'Không tải được dữ liệu mẫu. Hãy chạy ứng dụng qua npm start.',
                'NETWORK'
            );
        }

        db = await response.json();
        save();
    }

    return snapshot();
}

export function snapshot() {
    return clone(db);
}

export function list(entity) {
    return clone(db?.[entity] || []);
}

export function get(entity, id) {
    const found = (db?.[entity] || []).find((item) => {
        return item.id === id;
    });

    return clone(found || null);
}

export function current() {
    return get('users', sessionStorage.getItem(SESSION));
}

export function student() {
    return list('students').find((item) => {
        return item.userId === current()?.id;
    }) || null;
}

export function auth(roles) {
    const user = current();

    if (!user || user.status !== 'active' || !roles.includes(user.role)) {
        throw new AppError('Bạn không có quyền thực hiện thao tác này.', 'FORBIDDEN');
    }

    return user;
}

export function put(entity, record) {
    db[entity] ??= [];

    const index = db[entity].findIndex((item) => {
        return item.id === record.id;
    });

    record.updatedAt = now();

    if (index < 0) {
        record.createdAt ??= now();
        db[entity].push(record);
    } else {
        db[entity][index] = record;
    }

    return clone(record);
}

export function notify(recipientUserId, title, message, link = 'my-progress.html') {
    put('notifications', {
        id: uid('ntf'),
        recipientUserId,
        title,
        message,
        link,
        type: 'system',
        read: false,
        createdAt: now()
    });
}

export async function reset() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(SESSION);
    await init();
}

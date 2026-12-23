import {
    SESSION,
    uid,
    fail,
    requireValue,
    save,
    list,
    get,
    auth,
    put,
    notify
} from './store.js';

export function login(identifier, pass) {
    const normalized = String(identifier).trim().toLowerCase();
    const user = list('users').find((item) => {
        return [item.email, item.username].some((value) => {
            return value?.toLowerCase() === normalized;
        });
    });

    if (!user || user.demoPasscode !== pass) {
        fail('Tên đăng nhập hoặc mật khẩu không đúng.');
    }

    if (user.status !== 'active') {
        const statusMessages = {
            pending: 'Tài khoản đang chờ quản trị viên duyệt.',
            rejected: 'Tài khoản bị từ chối. ' + (user.rejectionReason || 'Vui lòng liên hệ giảng viên.'),
            disabled: 'Tài khoản đã bị vô hiệu hóa.'
        };

        fail(statusMessages[user.status] || 'Tài khoản chưa hoạt động.');
    }

    sessionStorage.setItem(SESSION, user.id);
    return user;
}

export function logout() {
    sessionStorage.removeItem(SESSION);
}

function validateUser(payload, id) {
    requireValue(payload.fullName, 'Vui lòng nhập họ tên.');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email || '')) {
        fail('Email không đúng định dạng.');
    }

    const emailTaken = list('users').some((item) => {
        return item.id !== id && item.email.toLowerCase() === payload.email.toLowerCase();
    });

    if (emailTaken) {
        fail('Email này đã được sử dụng.');
    }

    if (!id && String(payload.demoPasscode || '').length < 8) {
        fail('Mật khẩu cần ít nhất 8 ký tự.');
    }

    if (!['student', 'teacher', 'admin'].includes(payload.role)) {
        fail('Vai trò không hợp lệ.');
    }
}

export function register(payload) {
    const systemSetting = list('settings').find((item) => {
        return item.scope === 'system';
    });

    if (systemSetting?.allowSelfRegistration === false) {
        fail('Đăng ký tài khoản đang tạm đóng.');
    }

    const normalized = {
        ...payload,
        role: 'student'
    };

    validateUser(normalized);

    const code = requireValue(normalized.studentCode, 'Vui lòng nhập mã sinh viên.');
    const codeExists = list('students').some((item) => {
        return item.studentCode === code;
    });

    if (codeExists) {
        fail('Mã sinh viên đã tồn tại.');
    }

    const user = put('users', {
        id: uid('usr'),
        username: normalized.email,
        fullName: normalized.fullName.trim(),
        email: normalized.email.trim(),
        demoPasscode: normalized.demoPasscode,
        role: 'student',
        status: 'pending'
    });

    put('students', {
        id: uid('std'),
        userId: user.id,
        studentCode: code,
        className: normalized.className || '',
        status: 'pending'
    });

    const admins = list('users').filter((item) => {
        return item.role === 'admin';
    });

    for (const adminUserRecord of admins) {
        notify(
            adminUserRecord.id,
            'Đăng ký mới',
            user.fullName + ' đang chờ duyệt.',
            'admin-users.html'
        );
    }

    save();
    return user;
}

export function recover(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail('Email không đúng định dạng.');
    }

    return 'Đã ghi nhận yêu cầu mô phỏng. Nếu tài khoản tồn tại, hãy liên hệ quản trị viên để đặt lại mật khẩu. Không có email thật được gửi.';
}

export function updateProfile(payload) {
    const user = auth(['student', 'teacher', 'admin']);

    validateUser({ ...user, ...payload }, user.id);

    put('users', {
        ...user,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        department: payload.department || ''
    });

    save();
}

export function adminUser(payload, id) {
    const me = auth(['admin']);
    const old = id ? get('users', id) : null;

    if (id && !old) {
        fail('Không tìm thấy tài khoản.');
    }

    const merged = {
        ...old,
        ...payload
    };

    validateUser(merged, id);

    if (!['pending', 'active', 'rejected', 'disabled'].includes(merged.status)) {
        fail('Trạng thái tài khoản không hợp lệ.');
    }

    if (id === me.id && (merged.role !== 'admin' || merged.status !== 'active')) {
        fail('Không thể tự hạ quyền hoặc vô hiệu hóa tài khoản đang dùng.');
    }

    const activeAdminCount = list('users').filter((item) => {
        return item.role === 'admin' && item.status === 'active';
    }).length;

    if (
        old?.role === 'admin' &&
        (merged.role !== 'admin' || merged.status !== 'active') &&
        activeAdminCount <= 1
    ) {
        fail('Cần giữ ít nhất một quản trị viên hoạt động.');
    }

    if (merged.status === 'rejected') {
        requireValue(merged.rejectionReason, 'Cần nhập lý do từ chối.');
    }

    const userId = id || uid('usr');
    let studentRecord = list('students').find((item) => {
        return item.userId === userId;
    });

    if (merged.role === 'student' && !studentRecord) {
        const studentCode = requireValue(
            payload.studentCode,
            'Tài khoản sinh viên mới cần mã sinh viên.'
        );

        const codeExists = list('students').some((item) => {
            return item.studentCode === studentCode;
        });

        if (codeExists) {
            fail('Mã sinh viên đã tồn tại.');
        }

        studentRecord = {
            id: uid('std'),
            userId,
            studentCode,
            className: payload.className || ''
        };
    }

    const result = put('users', {
        ...merged,
        id: userId,
        username: merged.username || merged.email
    });

    if (result.role === 'student') {
        put('students', {
            ...studentRecord,
            className: payload.className ?? studentRecord.className,
            status: result.status
        });
    }

    notify(
        result.id,
        'Cập nhật tài khoản',
        'Trạng thái tài khoản: ' + result.status,
        'profile.html'
    );

    save();
    return result;
}

import * as api from '../../api.js';
import {
    esc,
    heading,
    input,
    textarea,
    select,
    states,
    errorBox,
    bindForm,
    toast,
    badge,
    on,
    table,
    modal,
    closeModal,
    confirmAction
} from '../../ui.js';

function userForm(ctx, user) {
    const studentRecord = api.list('students').find((item) => {
        return item.userId === user?.id;
    });

    modal(
        user ? 'Cập nhật tài khoản' : 'Tạo tài khoản',
        `
            <form id="user-form">
                ${input('fullName', 'Họ và tên *', user?.fullName || '', 'text', 'required')}
                ${input('email', 'Email *', user?.email || '', 'email', 'required')}
                ${input(
                    'demoPasscode',
                    user ? 'Mật khẩu demo mới (để trống để giữ nguyên)' : 'Mật khẩu demo *',
                    '',
                    'password',
                    user ? 'minlength="8"' : 'required minlength="8"'
                )}
                <div class="form-row">
                    <div>
                        ${select('role', 'Vai trò', states(['student', 'teacher', 'admin'], user?.role || 'student'))}
                    </div>
                    <div>
                        ${select('status', 'Trạng thái', states(['pending', 'active', 'rejected', 'disabled'], user?.status || 'active'))}
                    </div>
                </div>
                ${input(
                    'studentCode',
                    'Mã sinh viên (bắt buộc khi tạo sinh viên)',
                    studentRecord?.studentCode || '',
                    'text',
                    studentRecord ? 'readonly' : ''
                )}
                ${input('className', 'Lớp', studentRecord?.className || '')}
                ${input('department', 'Đơn vị', user?.department || '')}
                ${textarea('rejectionReason', 'Lý do nếu từ chối', user?.rejectionReason || '')}
                ${errorBox()}
                <div class="actions">
                    <button class="primary" type="submit">Lưu tài khoản</button>
                </div>
            </form>
        `
    );

    bindForm('user-form', (payload) => {
        if (user && !payload.demoPasscode) {
            delete payload.demoPasscode;
        }

        api.adminUser(payload, user?.id);
        closeModal();
        toast('Đã cập nhật tài khoản.');
        ctx.refresh();
    });
}

export function users(ctx) {
    ctx.html(`
        ${heading(
            'Quản lý tài khoản',
            'Duyệt yêu cầu, phân vai trò và quản lý trạng thái tài khoản.',
            '<button id="create-user" class="primary">Tạo tài khoản</button>'
        )}
        <div class="toolbar">
            <input
                id="user-search"
                aria-label="Tìm tài khoản"
                placeholder="Tên, email hoặc mã sinh viên"
            >
            <select id="user-role" aria-label="Vai trò">
                <option value="">Tất cả vai trò</option>
                ${states(['student', 'teacher', 'admin'], '')}
            </select>
            <select id="user-status" aria-label="Trạng thái">
                <option value="">Tất cả trạng thái</option>
                ${states(['pending', 'active', 'rejected', 'disabled'], '')}
            </select>
        </div>
        <section class="card" id="user-table"></section>
    `);

    const paint = () => {
        const query = document.getElementById('user-search').value.toLowerCase();
        const role = document.getElementById('user-role').value;
        const status = document.getElementById('user-status').value;
        const allStudents = api.list('students');

        const filteredUsers = api.list('users').filter((user) => {
            const studentRecord = allStudents.find((item) => {
                return item.userId === user.id;
            });
            const haystack = (user.fullName + ' ' + user.email + ' ' + studentRecord?.studentCode).toLowerCase();

            return haystack.includes(query) && (!role || user.role === role) && (!status || user.status === status);
        });

        const rows = filteredUsers.map((user) => {
            const studentRecord = allStudents.find((item) => {
                return item.userId === user.id;
            });
            const nextStatus = user.status === 'disabled' ? 'active' : 'disabled';
            const toggleLabel = user.status === 'disabled' ? 'Kích hoạt' : 'Vô hiệu hóa';

            return [
                esc(user.fullName),
                `${esc(user.email)}<br><small>${esc(studentRecord?.studentCode || user.department || '')}</small>`,
                badge(user.role),
                badge(user.status),
                `
                    <div class="actions">
                        <button data-edit-user="${esc(user.id)}">Sửa / duyệt</button>
                        ${user.status === 'pending' ? `<button data-approve-user="${esc(user.id)}">Duyệt</button>` : ''}
                        ${user.id !== api.current().id
                            ? `<button data-user-state="${esc(user.id)}" data-status="${nextStatus}">${toggleLabel}</button>`
                            : ''
                        }
                    </div>
                `
            ];
        });

        document.getElementById('user-table').innerHTML = table(
            ['Tài khoản', 'Thông tin', 'Vai trò', 'Trạng thái', 'Thao tác'],
            rows
        );

        on('[data-edit-user]', 'click', (_, button) => {
            userForm(ctx, api.get('users', button.dataset.editUser));
        });

        on('[data-approve-user]', 'click', async (_, button) => {
            const user = api.get('users', button.dataset.approveUser);
            const confirmed = await confirmAction(
                'Duyệt tài khoản?',
                'Xác nhận thông tin của ' + user.fullName + ' trước khi kích hoạt.'
            );

            if (confirmed) {
                api.adminUser({ ...user, status: 'active' }, user.id);
                toast('Đã duyệt tài khoản.');
                paint();
            }
        });

        on('[data-user-state]', 'click', async (_, button) => {
            const confirmed = await confirmAction(
                'Cập nhật tài khoản?',
                'Thay đổi trạng thái đăng nhập; giữ nguyên lịch sử bài làm.'
            );

            if (confirmed) {
                const user = api.get('users', button.dataset.userState);
                api.adminUser({ ...user, status: button.dataset.status }, user.id);
                paint();
            }
        });
    };

    on('#user-search', 'input', paint);
    on('#user-role, #user-status', 'change', paint);
    on('#create-user', 'click', () => {
        userForm(ctx);
    });
    paint();
}

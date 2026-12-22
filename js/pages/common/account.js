import * as api from '../../api.js';
import { clearImages } from '../../images.js';
import {
    esc,
    url,
    link,
    heading,
    input,
    errorBox,
    bindForm,
    toast,
    badge,
    date,
    empty,
    on,
    confirmAction
} from '../../ui.js';

function settingsPanelsMarkup() {
    return `
        <div class="stack">
            <section class="card">
                <h2>Kiểm tra trạng thái giao diện</h2>
                <p class="muted">Chỉ mô phỏng màn hình; không thay đổi dữ liệu nghiệp vụ.</p>
                <div class="actions">
                    <button data-state="empty">Xem trạng thái rỗng</button>
                    <button data-state="error">Xem trạng thái lỗi</button>
                    <button data-state="">Bình thường</button>
                </div>
                <hr>
                <h3>Khôi phục bản demo</h3>
                <p class="muted">
                    Xóa dữ liệu chỉnh sửa và ảnh đã nộp trên trình duyệt này, sau đó nạp lại db.json.
                    Thao tác sẽ đăng xuất tài khoản.
                </p>
                <button class="danger" id="reset-data">Khôi phục dữ liệu mẫu</button>
            </section>
        </div>
    `;
}

function bindSettingsHandlers(ctx, me) {
    on('[data-state]', 'click', (_, button) => {
        sessionStorage.setItem('calculuslab.simulate', button.dataset.state);

        const destination =
            me.role === 'student'
                ? 'my-progress'
                : me.role === 'teacher'
                    ? 'class-stats'
                    : 'admin-dashboard';

        location.href = url(destination);
    });

    on('#reset-data', 'click', async () => {
        const confirmed = await confirmAction(
            'Khôi phục dữ liệu mẫu?',
            'Mọi ảnh và thay đổi cục bộ sẽ bị xóa. Dữ liệu mẫu gốc được giữ nguyên.'
        );

        if (!confirmed) {
            return;
        }

        await clearImages();
        await api.reset();
        location.href = url('login');
    });
}

export function profile(ctx) {
    const user = api.current();
    const studentProfile = api.student();

    ctx.html(`
        ${heading('Hồ sơ cá nhân', 'Quản lý thông tin tài khoản của bạn.')}
        <div class="split">
            <section class="card">
                <h2>Thông tin cá nhân</h2>
                <form id="profile-form">
                    ${input('fullName', 'Họ và tên *', user.fullName, 'text', 'required')}
                    ${input('email', 'Email *', user.email, 'email', 'required')}
                    ${input('department', 'Đơn vị / lớp', user.department || '')}
                    ${errorBox()}
                    <div class="actions">
                        <button class="primary" type="submit">Lưu hồ sơ</button>
                    </div>
                </form>
            </section>

            <aside class="card">
                <h2>${esc(user.fullName)}</h2>
                <p>${badge(user.role)} ${badge(user.status)}</p>
                ${studentProfile
                    ? `<p>Mã sinh viên: ${esc(studentProfile.studentCode)}</p><p>Lớp: ${esc(studentProfile.className)}</p>`
                    : ''
                }
                <p class="muted">Tạo ngày ${date(user.createdAt)}</p>
            </aside>
        </div>
    `);

    bindForm('profile-form', (payload) => {
        api.updateProfile(payload);
        toast('Đã lưu hồ sơ.');
        ctx.refresh();
    });
}

export function settings(ctx) {
    const me = api.current();

    ctx.html(`
        ${heading(
            'Cài đặt',
            'Kiểm tra trạng thái giao diện và quản lý dữ liệu demo.',
            link('profile', 'Về trang hồ sơ')
        )}
        ${settingsPanelsMarkup()}
    `);

    bindSettingsHandlers(ctx, me);
}

export function notifications(ctx) {
    const items = api.list('notifications')
        .filter((item) => {
            return item.recipientUserId === api.current().id;
        })
        .sort((a, b) => {
            return b.createdAt.localeCompare(a.createdAt);
        });

    const listHtml = items
        .map((item) => {
            const leaf = String(item.link || '').split('/').at(-1).replace('.html', '');
            const safePage = /^[a-z-]+$/.test(leaf) ? leaf : 'my-progress';

            return `
                <article class="card">
                    <p>
                        ${item.read ? '<span class="tag">Đã đọc</span>' : '<span class="tag pending">Chưa đọc</span>'}
                        <small>${date(item.createdAt)}</small>
                    </p>
                    <h2>${esc(item.title)}</h2>
                    <p>${esc(item.message)}</p>
                    <div class="actions">
                        ${link(safePage, 'Xem chi tiết')}
                        ${!item.read ? `<button data-read="${esc(item.id)}">Đánh dấu đã đọc</button>` : ''}
                    </div>
                </article>
            `;
        })
        .join('');

    ctx.html(`
        ${heading('Thông báo', 'Các cập nhật về bài làm và tài khoản.')}
        <div class="stack">
            ${listHtml || empty('Chưa có thông báo.')}
        </div>
    `);

    on('[data-read]', 'click', (_, button) => {
        api.markRead(button.dataset.read);
        ctx.refresh();
    });
}

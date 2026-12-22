import { link } from '../../ui.js';

export function errorPage(ctx, code) {
    const title = code === 403 ? 'Bạn chưa có quyền truy cập' : 'Không tìm thấy trang';
    const message = code === 403
        ? 'Hãy đăng nhập tài khoản đúng vai trò hoặc quay về không gian của bạn.'
        : 'Liên kết có thể đã thay đổi hoặc nội dung không còn tồn tại.';

    ctx.html(`
        <section class="screen-error">
            <strong>${code}</strong>
            <h1>${title}</h1>
            <p class="muted">${message}</p>
            <div class="actions">
                ${link('index', 'Về trang chủ', {}, true)}
                ${link('login', 'Đăng nhập')}
            </div>
        </section>
    `);
}

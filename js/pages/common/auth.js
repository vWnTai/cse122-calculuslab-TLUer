import * as api from '../../api.js';
import {
    esc,
    url,
    link,
    input,
    errorBox,
    bindForm,
    on
} from '../../ui.js';

function authBox(title, body) {
    return `
        <div class="auth-layout">
            <div class="auth-art">
                <p class="eyebrow">CalculusLab</p>
                <h2>Học hiểu.<br>Làm được.</h2>
                <p>Không gian học Giải tích cho mỗi hành trình tiến bộ.</p>
                <ul>
                    <li>Đồ thị hàm số tương tác</li>
                    <li>Lời giải theo từng bước</li>
                    <li>Bài làm và phản hồi tập trung</li>
                </ul>
            </div>

            <section class="card">
                <h1>${title}</h1>
                ${body}
            </section>
        </div>
    `;
}

export function login(ctx) {
    ctx.html(
        authBox(
            'Chào mừng trở lại',
            `
                <p class="muted">Đăng nhập vào không gian học tập của bạn.</p>
                <form id="login-form">
                    ${input('identifier', 'Email hoặc tên đăng nhập', '', 'text', 'required autocomplete="username"')}
                    ${input('password', 'Mật khẩu', '', 'password', 'required autocomplete="current-password"')}
                    ${errorBox()}
                    <div class="actions">
                        <button type="submit" class="primary">Đăng nhập</button>
                        ${link('forgot-password', 'Quên mật khẩu')}
                    </div>
                </form>

                <div class="notice">
                    <strong>Tài khoản demo</strong>
                    <p>
                        <button data-demo="student" type="button">Sinh viên</button>
                        <button data-demo="teacher" type="button">Giảng viên</button>
                        <button data-demo="admin" type="button">Admin</button>
                    </p>
                    <small>Chỉ dùng dữ liệu giả. Đăng nhập được mô phỏng trong trình duyệt.</small>
                </div>

                <p>
                    Chưa có tài khoản?
                    <a href="${url('register')}">Đăng ký sinh viên</a>
                </p>
            `
        )
    );

    on('[data-demo]', 'click', (_, button) => {
        const demoUser = api.list('users').find((user) => {
            return user.role === button.dataset.demo && user.status === 'active';
        });

        document.getElementById('identifier').value = demoUser.email;
        document.getElementById('password').value = demoUser.demoPasscode;
    });

    bindForm('login-form', (payload) => {
        const user = api.login(payload.identifier, payload.password);
        const landingPages = {
            student: 'my-progress',
            teacher: 'class-stats',
            admin: 'admin-dashboard'
        };

        location.href = url(landingPages[user.role]);
    });
}

export function register(ctx) {
    ctx.html(
        authBox(
            'Tạo tài khoản',
            `
                <p class="muted">Tài khoản sinh viên sẽ chờ quản trị viên duyệt.</p>
                <form id="register-form">
                    ${input('fullName', 'Họ và tên *', '', 'text', 'required maxlength="100"')}
                    ${input('studentCode', 'Mã sinh viên *', '', 'text', 'required maxlength="30"')}
                    ${input('className', 'Lớp', '', 'text', 'maxlength="50"')}
                    ${input('email', 'Email *', '', 'email', 'required autocomplete="email"')}
                    ${input('password', 'Mật khẩu *', '', 'password', 'required minlength="8" autocomplete="new-password"')}
                    ${input('confirmPassword', 'Nhập lại mật khẩu *', '', 'password', 'required minlength="8" autocomplete="new-password"')}
                    ${errorBox()}
                    <div class="actions">
                        <button type="submit" class="primary">Gửi đăng ký</button>
                        ${link('login', 'Đã có tài khoản')}
                    </div>
                </form>
            `
        )
    );

    bindForm('register-form', (payload) => {
        if (payload.password !== payload.confirmPassword) {
            throw Error('Hai mật khẩu chưa khớp.');
        }

        api.register({
            ...payload,
            demoPasscode: payload.password
        });

        ctx.html(
            authBox(
                'Đã nhận đăng ký',
                `
                    <div class="notice warning">
                        Tài khoản đang chờ quản trị viên duyệt. Bạn có thể đăng nhập sau khi tài khoản được kích hoạt.
                    </div>
                    ${link('login', 'Về đăng nhập', {}, true)}
                `
            )
        );
    });
}

export function forgot(ctx) {
    ctx.html(
        authBox(
            'Quên mật khẩu',
            `
                <p class="muted">
                    Gửi yêu cầu hỗ trợ quản trị viên. Chức năng hiện chỉ mô phỏng, không gửi email thật.
                </p>
                <form id="forgot-form">
                    ${input('email', 'Email đăng ký', '', 'email', 'required')}
                    ${errorBox()}
                    <div class="actions">
                        <button class="primary" type="submit">Gửi yêu cầu hỗ trợ</button>
                        ${link('login', 'Quay lại')}
                    </div>
                    <div id="recovery-result" aria-live="polite"></div>
                </form>
            `
        )
    );

    bindForm('forgot-form', (payload) => {
        document.getElementById('recovery-result').innerHTML = `
            <p class="notice success">${esc(api.recover(payload.email))}</p>
        `;
    });
}

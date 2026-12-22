import * as api from './api.js';
import { requiredRoleFor } from './core/permissions.js';
import { errorPage } from './pages/common/error.js';
import {
    esc,
    heading,
    empty,
    link,
    shell,
    closeModal
} from './ui.js';

const routeLoaders = {
    index: async (ctx) => {
        const { home } = await import('./pages/public/home.js');
        return home(ctx);
    },
    courses: async (ctx) => {
        const { courses } = await import('./pages/public/courses.js');
        return courses(ctx);
    },
    gallery: async (ctx) => {
        const { gallery } = await import('./pages/public/gallery.js');
        return gallery(ctx);
    },
    login: async (ctx) => {
        const { login } = await import('./pages/common/auth.js');
        return login(ctx);
    },
    register: async (ctx) => {
        const { register } = await import('./pages/common/auth.js');
        return register(ctx);
    },
    'forgot-password': async (ctx) => {
        const { forgot } = await import('./pages/common/auth.js');
        return forgot(ctx);
    },
    profile: async (ctx) => {
        const { profile } = await import('./pages/common/account.js');
        return profile(ctx);
    },
    settings: async (ctx) => {
        const { settings } = await import('./pages/common/account.js');
        return settings(ctx);
    },
    notifications: async (ctx) => {
        const { notifications } = await import('./pages/common/account.js');
        return notifications(ctx);
    },
    'lesson-view': async (ctx) => {
        const { lesson } = await import('./pages/student/lesson.js');
        return lesson(ctx);
    },
    practice: async (ctx) => {
        const { practice } = await import('./pages/student/assessment.js');
        return practice(ctx);
    },
    'exam-taking': async (ctx) => {
        const { exam } = await import('./pages/student/assessment.js');
        return exam(ctx);
    },
    'my-progress': async (ctx) => {
        const { progress } = await import('./pages/student/progress.js');
        return progress(ctx);
    },
    flashcards: async (ctx) => {
        const { flashcards } = await import('./pages/student/flashcards.js');
        return flashcards(ctx);
    },
    'lesson-editor': async (ctx) => {
        const { lessons } = await import('./pages/teacher/lesson-editor.js');
        return lessons(ctx);
    },
    'assignment-manager': async (ctx) => {
        const { assignments } = await import('./pages/teacher/assignments.js');
        return assignments(ctx);
    },
    'question-bank': async (ctx) => {
        const { bank } = await import('./pages/teacher/bank.js');
        return bank(ctx);
    },
    grading: async (ctx) => {
        const { grading } = await import('./pages/teacher/grading.js');
        return grading(ctx);
    },
    'class-stats': async (ctx) => {
        const { stats } = await import('./pages/teacher/stats.js');
        return stats(ctx);
    },
    'admin-users': async (ctx) => {
        const { users } = await import('./pages/admin/users.js');
        return users(ctx);
    },
    'admin-courses': async (ctx) => {
        const { courses } = await import('./pages/admin/courses.js');
        return courses(ctx);
    },
    'admin-dashboard': async (ctx) => {
        const { dashboard } = await import('./pages/admin/dashboard.js');
        return dashboard(ctx);
    },
    '403': (ctx) => {
        errorPage(ctx, 403);
    },
    '404': (ctx) => {
        errorPage(ctx, 404);
    }
};

let cleanups = [];
let generation = 0;

export function dispose() {
    cleanups.splice(0).forEach((fn) => {
        try {
            fn();
        } catch {
        }
    });
}

export async function render() {
    dispose();
    closeModal();

    const token = ++generation;
    const page = document.body.dataset.page || 'index';
    const main = document.getElementById('main');
    const user = api.current();

    shell(page);

    const ctx = {
        param: (key) => {
            return new URLSearchParams(location.search).get(key);
        },
        html: (content) => {
            if (token === generation) {
                main.innerHTML = content;
            }
        },
        refresh: () => {
            return render();
        },
        addCleanup: (fn) => {
            cleanups.push(fn);
        },
        setParams: (values) => {
            const nextUrl = new URL(location.href);

            for (const [key, value] of Object.entries(values)) {
                if (value) {
                    nextUrl.searchParams.set(key, value);
                } else {
                    nextUrl.searchParams.delete(key);
                }
            }

            history.replaceState(null, '', nextUrl);
            return render();
        }
    };

    const required = requiredRoleFor(page);

    if (required && (!user || user.status !== 'active')) {
        ctx.html(
            heading(
                'Đăng nhập để tiếp tục',
                'Bạn cần tài khoản đang hoạt động để sử dụng chức năng này.'
            ) + link('login', 'Đăng nhập', {}, true)
        );
        return;
    }

    if (required && required !== 'shared' && user.role !== required) {
        errorPage(ctx, 403);
        return;
    }

    const systemSetting = api.list('settings').find((item) => {
        return item.scope === 'system';
    });
    const maintenance = systemSetting?.maintenanceMode;

    if (
        maintenance &&
        user?.role !== 'admin' &&
        !['login', 'forgot-password', '403', '404'].includes(page)
    ) {
        ctx.html(
            heading(
                'Hệ thống đang bảo trì',
                'Vui lòng quay lại sau. Quản trị viên vẫn có thể đăng nhập để mở lại hệ thống.'
            ) + link('login', 'Đăng nhập')
        );
        return;
    }

    const simulatedState = sessionStorage.getItem('calculuslab.simulate');

    if (simulatedState && required && page !== 'settings' && page !== 'profile') {
        if (simulatedState === 'error') {
            ctx.html(`
                <section class="screen-error">
                    <h1>Không tải được dữ liệu</h1>
                    <p>Đang mô phỏng lỗi kết nối. Dữ liệu vẫn được giữ.</p>
                    <button id="exit-simulate" class="primary">Thử lại</button>
                </section>
            `);
        } else {
            ctx.html(
                empty(
                    'Chưa có dữ liệu trong màn hình mô phỏng.',
                    '<button id="exit-simulate">Thoát mô phỏng</button>'
                )
            );
        }

        document.getElementById('exit-simulate').onclick = () => {
            sessionStorage.removeItem('calculuslab.simulate');
            render();
        };
        return;
    }

    try {
        const handler = routeLoaders[page] || routeLoaders['404'];
        await handler(ctx);
    } catch (error) {
        if (token !== generation) {
            return;
        }

        ctx.html(`
            <section class="screen-error">
                <h1>Chưa thể tải màn hình</h1>
                <p>${esc(error.message)}</p>
                <button id="retry-render" class="primary">Thử lại</button>
                ${link('index', 'Về trang chủ')}
            </section>
        `);

        document.getElementById('retry-render').onclick = () => {
            render();
        };
    }
}

export async function boot() {
    const main = document.getElementById('main');

    main.innerHTML = `
        <div class="loading" role="status">
            <div class="spinner"></div>
            Đang tải không gian học tập…
        </div>
    `;

    try {
        await api.init();
        await render();
    } catch (error) {
        main.innerHTML = `
            <section class="screen-error">
                <h1>Không tải được dữ liệu</h1>
                <p>${esc(error.message)}</p>
                <p>Chạy <code>npm start</code> và mở địa chỉ HTTP. Nếu dữ liệu cục bộ bị hỏng, có thể khôi phục bản mẫu.</p>
                <button id="retry-boot">Thử lại</button>
                <button id="recover-storage">Khôi phục dữ liệu mẫu</button>
            </section>
        `;

        document.getElementById('retry-boot').onclick = boot;
        document.getElementById('recover-storage').onclick = () => {
            if (globalThis.confirm('Xóa thay đổi cục bộ và khôi phục dữ liệu mẫu?')) {
                localStorage.removeItem(api.KEY);
                sessionStorage.removeItem(api.SESSION);
                boot();
            }
        };
    }
}

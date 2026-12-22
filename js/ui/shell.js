import * as api from '../api.js';
import {
    labels,
    esc,
    url
} from './format.js';
import { link } from './components.js';

export function shell(page) {
    const user = api.current();
    const role = user?.role;

    const navs = {
        guest: [
            ['index', 'Trang chủ'],
            ['courses', 'Khóa học'],
            ['gallery', 'Gallery đồ thị']
        ],
        student: [
            ['courses', 'Khóa học'],
            ['lesson-view', 'Bài giảng'],
            ['practice', 'Luyện tập'],
            ['exam-taking', 'Kiểm tra'],
            ['my-progress', 'Tiến độ'],
            ['flashcards', 'Thẻ công thức']
        ],
        teacher: [
            ['lesson-editor', 'Bài giảng'],
            ['assignment-manager', 'Bài tập & đề'],
            ['question-bank', 'Ngân hàng câu hỏi'],
            ['grading', 'Chấm bài'],
            ['class-stats', 'Thống kê lớp']
        ],
        admin: [
            ['admin-dashboard', 'Tổng quan'],
            ['admin-users', 'Tài khoản'],
            ['admin-courses', 'Khóa học & chương']
        ]
    };

    const unreadCount = api.list('notifications').filter((item) => {
        return item.recipientUserId === user?.id && !item.read;
    }).length;

    const accountHtml = user
        ? `
            <small>${esc(user.fullName)}</small>
            <a class="button" href="${url('notifications')}">
                <span class="notification-label">Thông báo</span> ${unreadCount}
            </a>
            <a
                class="button"
                href="${url('profile')}"
                ${page === 'profile' || page === 'settings' ? 'aria-current="page"' : ''}
            >
                Hồ sơ
            </a>
            <button id="logout">Đăng xuất</button>
        `
        : link('login', 'Đăng nhập') + link('register', 'Đăng ký', {}, true);

    const navItemsHtml = (navs[role] || navs.guest).map(([targetPage, text]) => {
        const activeAttr = targetPage === page ? 'class="active" aria-current="page"' : '';
        return `<a href="${url(targetPage)}" ${activeAttr}>${text}</a>`;
    }).join('');


    document.getElementById('header').innerHTML = `
        <div class="topbar">
            <a class="brand" href="${url('index')}">
                <span class="brand-mark">∫</span>
                CalculusLab
            </a>
            <span class="role-tag">${esc(labels[role] || 'Khám phá Giải tích')}</span>
            <div class="account">
                ${accountHtml}
                <button
                    class="menu-toggle"
                    aria-expanded="false"
                    aria-controls="main-nav"
                    id="menu-toggle"
                >
                    Menu
                </button>
            </div>
        </div>
        <div class="nav-shell collapsed" id="main-nav">
            <nav class="nav" aria-label="Điều hướng chính">
                ${navItemsHtml}
            </nav>
        </div>
    `;

    const menuButton = document.getElementById('menu-toggle');
    menuButton.onclick = () => {
        const navShell = document.getElementById('main-nav');
        navShell.classList.toggle('collapsed');
        menuButton.setAttribute('aria-expanded', !navShell.classList.contains('collapsed'));
    };

    document.getElementById('logout')?.addEventListener('click', () => {
        api.logout();
        location.href = url('index');
    });

    document.body.classList.remove('dark');
    localStorage.removeItem('calculuslab.theme');
    document.documentElement.style.removeProperty('font-size');
}

import * as api from '../../api.js';
import {
    link,
    heading,
    errorBox,
    bindForm,
    toast,
    metric,
    chart
} from '../../ui.js';

export function dashboard(ctx) {
    const allUsers = api.list('users');
    const allCourses = api.list('courses');
    const allLessons = api.list('lessons');
    const allSubmissions = api.list('submissions');
    const system = api.list('settings').find((item) => {
        return item.scope === 'system';
    }) || {};

    const activeUsersCount = allUsers.filter((user) => {
        return user.status === 'active';
    }).length;
    const pendingUsersCount = allUsers.filter((user) => {
        return user.status === 'pending';
    }).length;
    const activeCoursesCount = allCourses.filter((course) => {
        return course.status === 'active';
    }).length;
    const publishedLessonsCount = allLessons.filter((lesson) => {
        return lesson.status === 'published';
    }).length;

    const submissionBuckets = [
        {
            label: 'Bản nháp',
            value: allSubmissions.filter((item) => {
                return item.status === 'draft';
            }).length
        },
        {
            label: 'Chờ chấm',
            value: allSubmissions.filter((item) => {
                return item.status === 'submitted';
            }).length
        },
        {
            label: 'Đã chấm',
            value: allSubmissions.filter((item) => {
                return item.status === 'graded';
            }).length
        }
    ];

    ctx.html(`
        ${heading('Tổng quan hệ thống', 'Dữ liệu hiện tại của CalculusLab trên trình duyệt này.')}
        <div class="grid">
            ${metric('Người dùng hoạt động', activeUsersCount, pendingUsersCount + ' yêu cầu chờ duyệt')}
            ${metric('Khóa học hoạt động', activeCoursesCount)}
            ${metric('Bài đã xuất bản', publishedLessonsCount)}
        </div>

        <div class="split" style="margin-top: 24px">
            <section class="card">
                <h2>Tình hình bài làm</h2>
                ${chart(submissionBuckets, 'Trạng thái bài làm')}
                <div class="actions">
                    ${link('admin-users', 'Duyệt tài khoản')}
                    ${link('admin-courses', 'Quản lý chương trình')}
                </div>
            </section>

            <section class="card">
                <h2>Cấu hình hệ thống</h2>
                <form id="system-form">
                    <label class="check">
                        <input
                            type="checkbox"
                            name="allowSelfRegistration"
                            ${system.allowSelfRegistration !== false ? 'checked' : ''}
                        >
                        Cho phép sinh viên đăng ký mới
                    </label>
                    <label class="check">
                        <input
                            type="checkbox"
                            name="maintenanceMode"
                            ${system.maintenanceMode ? 'checked' : ''}
                        >
                        Bảo trì: tạm dừng không gian học và giảng dạy
                    </label>
                    <p class="muted">Thang điểm 10. Tự luận và ảnh bài làm được chấm thủ công.</p>
                    ${errorBox()}
                    <div class="actions">
                        <button class="primary" type="submit">Lưu cấu hình</button>
                    </div>
                </form>
            </section>
        </div>
    `);

    bindForm('system-form', (payload) => {
        api.settingsSave(
            {
                allowSelfRegistration: payload.allowSelfRegistration === 'on',
                maintenanceMode: payload.maintenanceMode === 'on',
                defaultGradingScale: 10
            }
        );
        toast('Đã lưu cấu hình hệ thống.');
        ctx.refresh();
    });
}

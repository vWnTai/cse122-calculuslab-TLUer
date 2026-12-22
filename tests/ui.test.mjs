import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const seed = JSON.parse(
    await readFile(new URL('../db.json', import.meta.url), 'utf8')
);

const dom = new JSDOM(
    '<!doctype html><header id="header"></header><main id="main"></main><dialog id="modal"></dialog><div id="toast"></div>',
    { url: 'http://localhost:4173/index.html' }
);

const domGlobals = [
    'window',
    'document',
    'location',
    'history',
    'localStorage',
    'sessionStorage',
    'FormData',
    'Event',
    'FileReader'
];

for (const key of domGlobals) {
    globalThis[key] = dom.window[key];
}

dom.window.HTMLCanvasElement.prototype.getContext = () => {
    return null;
};

dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
};

dom.window.HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
};

globalThis.fetch = async () => {
    return {
        ok: true,
        json: async () => {
            return structuredClone(seed);
        }
    };
};

const api = await import('../js/api.js');
const app = await import('../js/app.js');

await api.init();

function loginAs(role) {
    api.logout();

    if (role) {
        const user = api.list('users').find((item) => {
            return item.role === role && item.status === 'active';
        });
        api.login(user.email, user.demoPasscode);
    }
}

after(() => {
    app.dispose();
    dom.window.close();
});

test('all 24 entry points render for the intended role without a screen error', async () => {
    const routes = {
        guest: [
            'index',
            'courses',
            'gallery',
            'login',
            'register',
            'forgot-password',
            '403',
            '404'
        ],
        student: [
            'lesson-view',
            'practice',
            'exam-taking',
            'my-progress',
            'flashcards',
            'profile',
            'settings',
            'notifications'
        ],
        teacher: [
            'lesson-editor',
            'assignment-manager',
            'grading',
            'class-stats',
            'question-bank'
        ],
        admin: [
            'admin-users',
            'admin-courses',
            'admin-dashboard'
        ]
    };

    for (const [role, pages] of Object.entries(routes)) {
        loginAs(role === 'guest' ? null : role);

        for (const page of pages) {
            document.body.dataset.page = page;
            history.replaceState(null, '', '/pages/' + page + '.html');
            await app.render();

            assert(document.querySelector('#main h1'), page);
            assert(!document.getElementById('main').textContent.includes('Chưa thể tải màn hình'), page);
            assert(document.querySelector('.nav'), page);
        }
    }
});

test('editors and grading details render, including dependent selectors', async () => {
    loginAs('teacher');

    const pendingSubmission = api.list('submissions').find((item) => {
        return item.status === 'submitted';
    });

    const cases = [
        ['lesson-editor', '?new=1'],
        ['grading', '?id=' + pendingSubmission.id]
    ];

    for (const [page, query] of cases) {
        document.body.dataset.page = page;
        history.replaceState(null, '', '/pages/' + page + '.html' + query);
        await app.render();

        assert(!document.getElementById('main').textContent.includes('Chưa thể tải màn hình'), page);
        assert(document.querySelector('form'), page);
    }
});

test('student direct access to admin screen is denied', async () => {
    loginAs('student');
    document.body.dataset.page = 'admin-users';
    await app.render();

    assert(document.getElementById('main').textContent.includes('chưa có quyền'));
});

test('registration form creates pending student and rejects mismatched passwords', async () => {
    loginAs(null);
    document.body.dataset.page = 'register';
    history.replaceState(null, '', '/pages/register.html');
    await app.render();

    const form = document.getElementById('register-form');
    const fields = {
        fullName: 'DOM user',
        studentCode: 'DOM-01',
        email: 'dom@example.com',
        password: 'student123',
        confirmPassword: 'different'
    };

    for (const [key, value] of Object.entries(fields)) {
        form.elements[key].value = value;
    }

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => {
        setTimeout(resolve, 5);
    });

    assert(form.querySelector('.form-error').textContent);
    assert(!api.list('users').some((item) => {
        return item.email === 'dom@example.com';
    }));

    form.elements.confirmPassword.value = 'student123';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => {
        setTimeout(resolve, 5);
    });

    const createdUser = api.list('users').find((item) => {
        return item.email === 'dom@example.com';
    });
    assert.equal(createdUser.status, 'pending');
});

test('lesson view renders interactive graph only on lessons with graphConfig', async () => {
    loginAs('student');
    document.body.dataset.page = 'lesson-view';
    history.replaceState(null, '', '/pages/lesson-view.html?id=les-gt1-03-01');
    await app.render();

    assert(document.querySelector('#lesson-graph'));

    history.replaceState(null, '', '/pages/lesson-view.html?id=les-gt2-01-01');
    await app.render();

    assert.equal(document.querySelector('#lesson-graph'), null);
});

test('lesson editor persists and restores full graphConfig including n and zoom', async () => {
    loginAs('teacher');
    document.body.dataset.page = 'lesson-editor';
    history.replaceState(null, '', '/pages/lesson-editor.html?new=1');
    await app.render();

    const form = document.getElementById('lesson-form');
    const graphRoot = document.querySelector('.graph-widget');

    form.elements.title.value = 'Bai kiem thu do thi';
    form.elements.summary.value = 'Kiem tra luu n va zoom';
    form.elements.content.value = 'Doan 1';
    form.elements.estimatedMinutes.value = '15';
    form.elements.status.value = 'draft';

    graphRoot.querySelector('[name="mode"]').value = 'integral';
    graphRoot.querySelector('[name="preset"]').value = 'x2';
    graphRoot.querySelector('[name="a"]').value = '1.5';
    graphRoot.querySelector('[name="b"]').value = '0.5';
    graphRoot.querySelector('[name="n"]').value = '7';
    graphRoot.querySelector('[name="zoom"]').value = '2.4';

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => {
        setTimeout(resolve, 10);
    });

    const saved = api.list('lessons').find((item) => {
        return item.title === 'Bai kiem thu do thi';
    });
    assert(saved);
    assert.equal(saved.graphConfig.mode, 'integral');
    assert.equal(saved.graphConfig.presetKey, 'x2');
    assert.equal(saved.graphConfig.params.a, 1.5);
    assert.equal(saved.graphConfig.params.b, 0.5);
    assert.equal(saved.graphConfig.params.n, 7);
    assert.equal(saved.graphConfig.params.zoom, 2.4);
    assert.equal(saved.graphConfig.zoom, 2.4);

    history.replaceState(null, '', '/pages/lesson-editor.html?id=' + saved.id);
    await app.render();

    const reloadedGraph = document.querySelector('.graph-widget');
    assert.equal(reloadedGraph.querySelector('[name="n"]').value, '7');
    assert.equal(reloadedGraph.querySelector('[name="zoom"]').value, '2.4');
});

test('graph uses manual sliders and zoom buttons without autoplay or wheel capture', async () => {
    loginAs('student');
    document.body.dataset.page = 'lesson-view';
    history.replaceState(null, '', '/pages/lesson-view.html?id=les-gt1-02-01');
    await app.render();

    const graphRoot = document.querySelector('[data-graph="main-graph"]');
    assert.equal(graphRoot.querySelector('[data-play-graph]'), null);
    assert.equal(graphRoot.querySelector('[data-play-speed]'), null);
    assert.equal(graphRoot.querySelector('[data-live-badge]'), null);
    assert.equal(graphRoot.querySelector('[data-zoom-hint]'), null);

    const zoom = graphRoot.querySelector('[name="zoom"]');
    const initialZoom = Number(zoom.value);
    const point = graphRoot.querySelector('[name="a"]');
    const initialPoint = point.value;
    graphRoot.querySelector('[name="mode"]').value = 'tangent';
    graphRoot.querySelector('[name="preset"]').value = 'x2';
    point.value = '1.5';
    point.dispatchEvent(new Event('input', { bubbles: true }));
    assert(graphRoot.querySelector('.graph-summary').textContent.includes('2.250'));
    assert(graphRoot.querySelector('.graph-summary').textContent.includes('3.000'));

    graphRoot.querySelector('[data-zoom-in]').click();
    assert(Number(zoom.value) > initialZoom);
    graphRoot.querySelector('[data-zoom-out]').click();
    assert.equal(Number(zoom.value), initialZoom);

    const canvas = graphRoot.querySelector('canvas');
    canvas.dispatchEvent(new dom.window.MouseEvent('pointerdown', { clientX: 100, clientY: 100 }));
    canvas.dispatchEvent(new dom.window.MouseEvent('pointermove', { clientX: 120, clientY: 110 }));
    canvas.dispatchEvent(new dom.window.MouseEvent('pointerup'));
    const wheel = new dom.window.WheelEvent('wheel', { deltaY: -120, cancelable: true });
    canvas.dispatchEvent(wheel);
    assert.equal(wheel.defaultPrevented, false);
    assert.equal(Number(zoom.value), initialZoom);

    graphRoot.querySelector('[data-reset-graph]').click();
    assert.equal(point.value, initialPoint);
    assert.equal(Number(zoom.value), initialZoom);
});

test('mathText renders superscripts, subscripts, limits, and integrals while escaping HTML', async () => {
    const { mathText } = await import('../js/ui.js');

    const rendered = mathText('lim(x→a) 1^∞ + 0^0 + a_{n+1} + ∫[0..1] x^2 dx <script>');
    assert(rendered.includes('lim<sub>x→a</sub>'));
    assert(rendered.includes('1<sup>∞</sup>'));
    assert(rendered.includes('0<sup>0</sup>'));
    assert(rendered.includes('a<sub>n+1</sub>'));
    assert(rendered.includes('∫<sub>0</sub><sup>1</sup>'));
    assert(rendered.includes('&lt;script&gt;'));
    assert(!rendered.includes('^'));
    assert(!rendered.includes('_'));
});

test('lesson view renders intuition box and method decision guide for published lessons', async () => {
    loginAs('student');
    document.body.dataset.page = 'lesson-view';
    history.replaceState(null, '', '/pages/lesson-view.html?id=les-gt1-01-03');
    await app.render();

    assert(document.querySelector('#lesson-intuition'));
    assert(document.querySelector('.intuition-engineering'));
    assert(document.querySelector('#lesson-decision'));
    assert(document.querySelectorAll('.decision-branch').length >= 3);
});

test('practice page step-by-step solution supports Next/Prev controls and highlights current step', async () => {
    loginAs('student');
    document.body.dataset.page = 'practice';
    history.replaceState(null, '', '/pages/practice.html?id=asg-gt1-02');
    await app.render();

    const stepper = document.getElementById('inline-solution-stepper');
    assert(stepper);

    const nextBtn = stepper.querySelector('[data-stepper-next]');
    const prevBtn = stepper.querySelector('[data-stepper-prev]');
    assert(nextBtn);
    assert(prevBtn);
    assert.equal(prevBtn.disabled, true);
    assert(stepper.querySelector('[data-step-item="0"].current'));
    assert.equal(stepper.querySelector('[data-stepper-last]'), null);
    assert.equal(stepper.querySelector('[data-stepper-goto]'), null);
    assert.equal(stepper.querySelector('[role="tablist"]'), null);

    nextBtn.click();
    assert(stepper.querySelector('[data-step-item="0"].done'));
    assert(stepper.querySelector('[data-step-item="1"].current'));
    assert.equal(stepper.querySelector('[data-stepper-prev]').disabled, false);

    stepper.querySelector('[data-stepper-prev]').click();
    assert(stepper.querySelector('[data-step-item="0"].current'));

    const questionSelect = stepper.querySelector('[data-stepper-question]');
    assert(questionSelect.options.length >= 2);
    questionSelect.value = '0';
    questionSelect.dispatchEvent(new Event('change', { bubbles: true }));
    assert(stepper.querySelector('.stepper-prompt').textContent.includes('Câu 1:'));
    assert(stepper.querySelector('[data-step-item="0"].current'));
    assert.equal(stepper.querySelector('[data-stepper-prev]').disabled, true);
    for (let i = 0; i < 5; i++) {
        stepper.querySelector('[data-stepper-next]').click();
    }
    assert.equal(stepper.querySelector('[data-stepper-next]').disabled, true);
});

test('settings keep demo tools, remove personal preferences and restrict system writes to admin', async () => {
    loginAs('student');
    document.body.dataset.page = 'settings';
    history.replaceState(null, '', '/pages/settings.html');
    document.documentElement.style.fontSize = '18px';
    await app.render();

    assert.equal(document.querySelector('#settings-form'), null);
    assert.equal(document.querySelector('[name="fontSize"]'), null);
    assert.equal(document.querySelector('[name="emailNotifications"]'), null);
    assert.equal(document.documentElement.style.fontSize, '');
    assert(document.querySelector('[data-state="empty"]'));
    assert(document.querySelector('[data-state="error"]'));
    assert(document.querySelector('#reset-data'));
    assert.throws(() => api.settingsSave({ maintenanceMode: true }));

    loginAs('admin');
    const before = api.list('settings').find((item) => item.scope === 'system');
    api.settingsSave({ allowSelfRegistration: false });
    assert.equal(api.list('settings').find((item) => item.scope === 'system').allowSelfRegistration, false);
    api.settingsSave({ allowSelfRegistration: before.allowSelfRegistration });
});

test('flashcards page flips two-sided formula card, navigates deck, and grades quick quiz', async () => {
    loginAs('student');
    document.body.dataset.page = 'flashcards';
    history.replaceState(null, '', '/pages/flashcards.html');
    await app.render();

    const flipBtn = document.getElementById('flip-card');
    assert(flipBtn);
    assert.equal(flipBtn.classList.contains('is-flipped'), false);

    flipBtn.click();
    assert.equal(flipBtn.classList.contains('is-flipped'), true);

    const firstOption = document.querySelector('[data-quiz="0"]');
    assert(firstOption);
    firstOption.click();
    assert(document.getElementById('quiz-result').textContent.includes('Chính xác'));

    document.getElementById('next-card').click();
    assert.equal(document.getElementById('flip-card').classList.contains('is-flipped'), false);
    assert(document.querySelector('.flashcard-progress-meta strong').textContent.includes('Thẻ 2 /'));
});

import {
    labels,
    esc
} from './format.js';
import { toast } from './components.js';

export function input(name, label, value = '', type = 'text', attrs = '') {
    return `
        <label for="${esc(name)}">${esc(label)}</label>
        <input
            id="${esc(name)}"
            name="${esc(name)}"
            type="${type}"
            value="${esc(value)}"
            ${attrs}
        >
    `;
}

export function textarea(name, label, value = '', attrs = '') {
    return `
        <label for="${esc(name)}">${esc(label)}</label>
        <textarea id="${esc(name)}" name="${esc(name)}" ${attrs}>${esc(value)}</textarea>
    `;
}

export function options(items, value, key = 'title') {
    return items.map((item) => {
        const selected = String(value) === String(item.id) ? 'selected' : '';
        return `<option value="${esc(item.id)}" ${selected}>${esc(item[key] || item.id)}</option>`;
    }).join('');
}

export function select(name, label, optionsHtml) {
    return `
        <label for="${esc(name)}">${esc(label)}</label>
        <select id="${esc(name)}" name="${esc(name)}">
            ${optionsHtml}
        </select>
    `;
}

export function states(values, currentValue) {
    return values.map((item) => {
        const selected = currentValue === item ? 'selected' : '';
        return `<option value="${item}" ${selected}>${esc(labels[item] || item)}</option>`;
    }).join('');
}

export function errorBox() {
    return '<div class="form-error" role="alert"></div>';
}

export function bindForm(id, handler) {
    const form = document.getElementById(id);

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const errorElement = form.querySelector('.form-error');
        errorElement.textContent = '';

        if (!form.reportValidity()) {
            return;
        }

        const submitButton = form.querySelector('[type=submit]');

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            await handler(Object.fromEntries(new FormData(form)), form);
        } catch (error) {
            errorElement.textContent = error.message;
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}

export function on(selector, eventName, handler, root = document) {
    root.querySelectorAll(selector).forEach((element) => {
        element.addEventListener(eventName, async (event) => {
            try {
                await handler(event, element);
            } catch (error) {
                toast(error.message);
            }
        });
    });
}

import { t } from './i18n.js';

export function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    if (props) {
        for (const [key, value] of Object.entries(props)) {
            if (value == null || value === false) continue;
            if (key === 'class') {
                el.className = value;
            } else if (key === 'dataset') {
                Object.assign(el.dataset, value);
            } else if (key === 'style' && typeof value === 'object') {
                Object.assign(el.style, value);
            } else if (key === 'html') {
                el.innerHTML = value;
            } else if (key.startsWith('on') && typeof value === 'function') {
                el.addEventListener(key.slice(2).toLowerCase(), value);
            } else if (key === 'value') {
                el.value = value;
            } else if (key === 'checked' || key === 'disabled' || key === 'selected' || key === 'hidden' || key === 'autofocus') {
                el[key] = Boolean(value);
            } else if (value === true) {
                el.setAttribute(key, '');
            } else {
                el.setAttribute(key, value);
            }
        }
    }
    appendChildren(el, children);
    return el;
}

export function appendChildren(parent, children) {
    for (const child of children) {
        if (child == null || child === false) continue;
        if (Array.isArray(child)) {
            appendChildren(parent, child);
        } else if (child instanceof Node) {
            parent.appendChild(child);
        } else {
            parent.appendChild(document.createTextNode(String(child)));
        }
    }
    return parent;
}

const ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    pencil: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    grip: '<circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
    chef: '<path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'
};

const LOGO_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M14 31h36a2 2 0 0 1 2 2c0 11-8 19-20 19S12 44 12 33a2 2 0 0 1 2-2Z" fill="#ffffff"/>
    <path d="M9 44h46" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 23c0-4 4-4 4-8M32 23c0-4 4-4 4-8M40 23c0-4 4-4 4-8" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.9"/>
</svg>`;

export function icon(name, size = 18, className = '') {
    if (name === 'logo') {
        const span = document.createElement('span');
        span.className = `icon icon--logo ${className}`.trim();
        span.innerHTML = LOGO_SVG;
        return span;
    }
    const span = document.createElement('span');
    span.className = `icon ${className}`.trim();
    span.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
    return span;
}

export function spinner(extraClass = '') {
    return h('span', { class: `spinner ${extraClass}`.trim(), 'aria-hidden': 'true' });
}

export function toast(message, type = 'success', duration = 3800) {
    const container = document.getElementById('toasts');
    if (!container) return;
    while (container.children.length >= 4) container.firstElementChild.remove();

    const iconName = type === 'error' ? 'alert-circle' : (type === 'info' ? 'info' : 'check-circle');
    const toasts = [h('div', {
        class: `toast toast--${type}`,
        role: type === 'error' ? 'alert' : 'status'
    }, icon(iconName, 19, 'toast__icon'), h('span', { class: 'toast__text' }, message))];
    const el = toasts[0];
    el.title = t('common.close');
    const remove = () => {
        if (!el.isConnected) return;
        el.classList.add('is-leaving');
        setTimeout(() => el.remove(), 220);
    };
    el.addEventListener('click', remove);
    container.appendChild(el);
    setTimeout(remove, duration);
    return el;
}

export function setButtonLoading(button, loading) {
    if (!button) return;
    if (loading) {
        if (button.classList.contains('is-loading')) return;
        button.classList.add('is-loading');
        button.disabled = true;
        const s = spinner('spinner--sm btn__spinner');
        button.prepend(s);
    } else {
        button.classList.remove('is-loading');
        button.disabled = false;
        button.querySelector('.btn__spinner')?.remove();
    }
}

let activeModal = null;

export function openModal({ title, subtitle = '', content, size = 'md', onClose }) {
    closeModal();
    const root = document.getElementById('modal-root');
    const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`;
    const titleEl = h('h2', { class: 'modal__title', id: titleId }, title);
    const closeBtn = h('button', {
        type: 'button',
        class: 'icon-btn modal__close',
        'aria-label': t('common.close'),
        onclick: () => controller.close()
    }, icon('x', 20));
    const body = h('div', { class: 'modal__body' });
    if (content instanceof Node) body.append(content);

    const dialog = h('div', {
        class: `modal modal--${size}`,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId
    },
        h('div', { class: 'modal__head' },
            h('div', { class: 'modal__heading' }, titleEl, subtitle ? h('p', { class: 'modal__subtitle' }, subtitle) : null),
            closeBtn
        ),
        body
    );
    const overlay = h('div', { class: 'modal-overlay' }, dialog);
    const previouslyFocused = document.activeElement;

    function onKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            controller.close();
            return;
        }
        if (event.key === 'Tab') {
            const focusable = Array.from(dialog.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )).filter((el) => el.offsetParent !== null || el === document.activeElement);
            if (focusable.length === 0) {
                event.preventDefault();
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey) {
                if (document.activeElement === first || !dialog.contains(document.activeElement)) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }

    overlay.addEventListener('mousedown', (event) => {
        if (event.target === overlay) controller.close();
    });
    document.addEventListener('keydown', onKeydown, true);

    const controller = {
        body,
        dialog,
        titleEl,
        close(notify = true) {
            if (activeModal !== controller) return;
            document.removeEventListener('keydown', onKeydown, true);
            overlay.remove();
            document.body.classList.remove('modal-open');
            activeModal = null;
            if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
                previouslyFocused.focus({ preventScroll: true });
            }
            if (notify && typeof onClose === 'function') onClose();
        }
    };

    activeModal = controller;
    root.append(overlay);
    document.body.classList.add('modal-open');

    requestAnimationFrame(() => {
        const target = dialog.querySelector('[autofocus]')
            || dialog.querySelector('input:not([type="hidden"]), textarea, select')
            || dialog.querySelector('button');
        if (target) {
            target.focus();
            if (target instanceof HTMLInputElement && target.type === 'text' && target.value) target.select();
        }
    });

    return controller;
}

export function closeModal() {
    if (activeModal) activeModal.close(false);
}

export function confirmDialog({
    title,
    message,
    confirmText = t('common.delete'),
    cancelText = t('common.cancel'),
    danger = true
}) {
    return new Promise((resolve) => {
        let settled = false;
        const finish = (value) => {
            if (settled) return;
            settled = true;
            resolve(value);
        };
        let modal;

        const cancelBtn = h('button', {
            type: 'button',
            class: 'btn btn--secondary',
            onclick: () => {
                finish(false);
                modal.close(false);
            }
        }, cancelText);
        const confirmBtn = h('button', {
            type: 'button',
            class: `btn ${danger ? 'btn--danger' : 'btn--primary'}`,
            onclick: () => {
                finish(true);
                modal.close(false);
            }
        }, confirmText);

        const content = h('div', { class: 'confirm' },
            h('p', { class: 'confirm__message' }, message),
            h('div', { class: 'modal__actions' }, cancelBtn, confirmBtn)
        );

        modal = openModal({
            title,
            content,
            size: 'sm',
            onClose: () => finish(false)
        });
        requestAnimationFrame(() => cancelBtn.focus());
    });
}

export function promptDialog({
    title,
    description = '',
    label,
    value = '',
    placeholder = '',
    submitText = t('common.save'),
    maxLength = null,
    multiline = false,
    requiredMessage = null,
    onSubmit
}) {
    return new Promise((resolve) => {
        let settled = false;
        let modal;
        const finish = (value) => {
            if (settled) return;
            settled = true;
            resolve(value);
        };

        const inputId = `prompt-${Math.random().toString(36).slice(2, 8)}`;
        const errorEl = h('p', { class: 'form-error', role: 'alert', hidden: true });
        const input = multiline
            ? h('textarea', {
                class: 'input textarea',
                id: inputId,
                rows: 4,
                maxlength: maxLength || null,
                placeholder,
                autofocus: true
            })
            : h('input', {
                class: 'input',
                id: inputId,
                type: 'text',
                value,
                maxlength: maxLength || null,
                placeholder,
                autocomplete: 'off',
                autofocus: true
            });
        if (value) input.value = value;

        let counter = null;
        if (maxLength && multiline) {
            counter = h('span', { class: 'field__counter' }, `${input.value.length} / ${maxLength}`);
            input.addEventListener('input', () => {
                counter.textContent = `${input.value.length} / ${maxLength}`;
            });
        }

        const submitBtn = h('button', { type: 'submit', class: 'btn btn--primary' }, submitText);
        const cancelBtn = h('button', {
            type: 'button',
            class: 'btn btn--secondary',
            onclick: () => modal.close()
        }, t('common.cancel'));

        const clearError = () => {
            errorEl.hidden = true;
            errorEl.textContent = '';
            input.classList.remove('is-invalid');
            input.removeAttribute('aria-invalid');
        };
        const showError = (message) => {
            errorEl.textContent = message;
            errorEl.hidden = false;
            input.classList.add('is-invalid');
            input.setAttribute('aria-invalid', 'true');
            input.focus();
        };
        input.addEventListener('input', clearError);
        input.addEventListener('keydown', (event) => {
            if (multiline && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                form.requestSubmit();
            }
        });

        const field = h('div', { class: 'field' },
            h('label', { class: 'field__label', for: inputId }, label),
            input,
            counter ? h('div', { class: 'field__meta' }, counter) : null,
            errorEl
        );

        const form = h('form', { class: 'form', novalidate: true },
            description ? h('p', { class: 'modal__text' }, description) : null,
            field,
            h('div', { class: 'modal__actions' }, cancelBtn, submitBtn)
        );

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const val = input.value.trim();
            if (!val) {
                showError(requiredMessage || t('error.fieldRequired'));
                return;
            }
            if (maxLength && val.length > maxLength) {
                showError(t('error.tooLong', { max: maxLength }));
                return;
            }
            clearError();
            setButtonLoading(submitBtn, true);
            cancelBtn.disabled = true;
            try {
                const result = await onSubmit(val);
                finish(result === undefined ? val : result);
                modal.close(false);
            } catch (error) {
                setButtonLoading(submitBtn, false);
                cancelBtn.disabled = false;
                showError(error?.message || t('error.generic'));
            }
        });

        modal = openModal({
            title,
            content: form,
            size: 'sm',
            onClose: () => finish(false)
        });
    });
}

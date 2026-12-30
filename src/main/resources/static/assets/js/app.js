import { api, ApiError } from './api.js';
import { t, tn, formatDate, formatNumber, unitLabel } from './i18n.js';
import {
    h,
    icon,
    spinner,
    toast,
    openModal,
    closeModal,
    confirmDialog,
    promptDialog,
    setButtonLoading
} from './ui.js';

const appEl = document.getElementById('app');
const state = { user: null, viewSeq: 0, authMode: 'login' };
const recipeTagsCache = new Map();

const UNITS = [
    'GRAM', 'KILOGRAM', 'MILLILITER', 'LITER', 'TEASPOON', 'TABLESPOON',
    'CUP', 'PIECE', 'PINCH', 'CLOVE', 'DROP', 'SLICE', 'BUNCH', 'PACKAGE'
];
const MAX_TAGS = 5;
const SORT_STORAGE = 'kochbuch.recipeSort';
const THEME_STORAGE = 'kochbuch.theme';
const UNIT_STORAGE = 'kochbuch.lastUnit';

/* -------------------------------------------------------------------------- */
/* Theme                                                                      */
/* -------------------------------------------------------------------------- */

function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme, persist = true) {
    document.documentElement.dataset.theme = theme;
    if (persist) {
        try {
            localStorage.setItem(THEME_STORAGE, theme);
        } catch {
            // ignore
        }
    }
    updateThemeControls();
}

function toggleTheme() {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
}

function updateThemeControls() {
    const dark = currentTheme() === 'dark';
    document.querySelectorAll('[data-action="toggle-theme"]').forEach((button) => {
        button.setAttribute('aria-checked', String(dark));
        button.title = t('theme.toggle');
        button.setAttribute('aria-label', t('theme.toggle'));
        const thumb = button.querySelector('.theme-switch__thumb');
        if (thumb) thumb.replaceChildren(icon(dark ? 'moon' : 'sun', 14));
    });
}

function buildThemeSwitch(className = '') {
    return h('button', {
        type: 'button',
        class: `theme-switch ${className}`.trim(),
        role: 'switch',
        'aria-checked': String(currentTheme() === 'dark'),
        dataset: { action: 'toggle-theme' },
        onclick: toggleTheme
    },
        h('span', { class: 'theme-switch__icon theme-switch__icon--sun' }, icon('sun', 14)),
        h('span', { class: 'theme-switch__icon theme-switch__icon--moon' }, icon('moon', 14)),
        h('span', { class: 'theme-switch__thumb' })
    );
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function byTitle(a, b) {
    return a.title.localeCompare(b.title, 'ru', { sensitivity: 'base' });
}

function toneForTitle(title) {
    const text = title || '';
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
        hash = (hash * 31 + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash) % 5;
}

function initialOf(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return '?';
    return Array.from(trimmed)[0].toUpperCase();
}

function parseRoute() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const clean = raw.split('?')[0];
    const parts = clean.split('/').filter(Boolean);
    if (parts[0] === 'recipes' && parts[1]) {
        return { name: 'recipe', id: decodeURIComponent(parts[1]) };
    }
    if (parts[0] === 'tags') return { name: 'tags' };
    if (parts[0] === 'ingredients') return { name: 'ingredients' };
    return { name: 'recipes' };
}

function isCurrent(seq) {
    return seq === state.viewSeq && Boolean(state.user);
}

function readRecipeSort() {
    try {
        const value = localStorage.getItem(SORT_STORAGE);
        if (['created', 'updated', 'title'].includes(value)) return value;
    } catch {
        // ignore
    }
    return 'created';
}

function saveRecipeSort(value) {
    try {
        localStorage.setItem(SORT_STORAGE, value);
    } catch {
        // ignore
    }
}

function readLastUnit() {
    try {
        const value = localStorage.getItem(UNIT_STORAGE);
        if (UNITS.includes(value)) return value;
    } catch {
        // ignore
    }
    return 'GRAM';
}

function writeLastUnit(unit) {
    try {
        if (UNITS.includes(unit)) localStorage.setItem(UNIT_STORAGE, unit);
    } catch {
        // ignore
    }
}

function parseAmountInput(raw) {
    const normalized = String(raw || '').trim().replace(',', '.');
    if (!/^\d{1,7}(\.\d{1,3})?$/.test(normalized)) return null;
    const value = Number(normalized);
    if (!Number.isFinite(value) || value <= 0) return null;
    return value;
}

function formatQuantity(amount, unit) {
    return `${formatNumber(amount, 3)} ${unitLabel(unit)}`;
}

function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
}

function hideError(el) {
    if (!el) return;
    el.textContent = '';
    el.hidden = true;
}

async function mapLimit(items, limit, worker) {
    let index = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (index < items.length) {
            const currentIndex = index;
            index += 1;
            await worker(items[currentIndex], currentIndex);
        }
    });
    await Promise.all(runners);
}

function renderLoading(view) {
    view.replaceChildren(
        h('div', { class: 'page-loader' },
            spinner('spinner--lg'),
            h('p', {}, t('common.loading'))
        )
    );
}

function buildState({ iconName, title, text, action = null }) {
    return h('div', { class: 'state' },
        h('span', { class: 'state__icon' }, icon(iconName, 30)),
        h('h2', { class: 'state__title' }, title),
        h('p', { class: 'state__text' }, text),
        action ? h('div', { class: 'state__actions' }, action) : null
    );
}

function panelEmpty(iconName, title, text) {
    return h('div', { class: 'panel-empty' },
        h('span', { class: 'panel-empty__icon' }, icon(iconName, 24)),
        h('p', { class: 'panel-empty__title' }, title),
        h('p', { class: 'panel-empty__text' }, text)
    );
}

/* -------------------------------------------------------------------------- */
/* Topbar & navigation                                                        */
/* -------------------------------------------------------------------------- */

function updateActiveNav(name) {
    document.querySelectorAll('.nav-link').forEach((link) => {
        const active = link.dataset.nav === name;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}

function renderShell() {
    const user = state.user;
    if (!user) return;
    document.body.classList.remove('is-auth');

    const navItems = [
        ['recipes', 'book', 'nav.recipes'],
        ['tags', 'tag', 'nav.tags'],
        ['ingredients', 'leaf', 'nav.ingredients']
    ];

    const navLink = (key, iconName, label, variant) => h('a', {
        class: `nav-link ${variant}`,
        href: `#/${key}`,
        dataset: { nav: key }
    }, icon(iconName, variant === 'bottom-nav__link' ? 22 : 18), h('span', {}, label));

    const brand = h('a', { class: 'brand', href: '#/recipes' },
        icon('logo'),
        h('span', { class: 'brand__text' },
            h('span', { class: 'brand__name' }, t('app.name')),
            h('span', { class: 'brand__tag' }, t('app.tagline'))
        )
    );

    const topbar = h('div', { class: 'topbar-wrap' },
        h('header', { class: 'topbar' },
            brand,
            h('nav', { class: 'topnav', 'aria-label': t('nav.primary') },
                ...navItems.map(([key, iconName, labelKey]) => navLink(key, iconName, t(labelKey), 'topnav__link'))
            ),
            h('div', { class: 'topbar__actions' },
                buildThemeSwitch(),
                h('div', { class: 'user-chip', title: user.username },
                    h('span', { class: 'avatar', 'aria-hidden': 'true' }, initialOf(user.username)),
                    h('span', { class: 'user-chip__name' }, user.username)
                ),
                h('button', {
                    type: 'button',
                    class: 'icon-btn topbar__logout',
                    title: t('auth.logout'),
                    'aria-label': t('auth.logout'),
                    onclick: handleLogout
                }, icon('logout', 18))
            )
        )
    );

    const view = h('main', { class: 'view', id: 'view', tabindex: '-1' });
    const bottomNav = h('nav', { class: 'bottom-nav', 'aria-label': t('nav.primary') },
        ...navItems.map(([key, iconName, labelKey]) => navLink(key, iconName, t(labelKey), 'bottom-nav__link'))
    );

    appEl.replaceChildren(h('div', { class: 'shell' }, topbar, view, bottomNav));
    updateThemeControls();
}

async function handleLogout() {
    try {
        await api.auth.logout();
    } catch {
        // the session may already be gone
    }
    state.user = null;
    state.viewSeq += 1;
    recipeTagsCache.clear();
    closeModal();
    history.replaceState(null, '', '#/recipes');
    showAuth('login');
    toast(t('toast.loggedOut'), 'info');
}

/* -------------------------------------------------------------------------- */
/* Auth screen                                                                */
/* -------------------------------------------------------------------------- */

function showAuth(mode = 'login', prefill = {}) {
    state.authMode = mode;
    state.viewSeq += 1;
    closeModal();
    document.body.classList.add('is-auth');
    document.title = `${t(mode === 'login' ? 'auth.login.title' : 'auth.register.title')} — ${t('app.name')}`;

    let usernameInput = null;
    let passwordInput = null;
    let confirmInput = null;

    const tabs = h('div', { class: 'auth-tabs', role: 'tablist' },
        h('button', {
            type: 'button',
            role: 'tab',
            class: `auth-tabs__btn${mode === 'login' ? ' is-active' : ''}`,
            'aria-selected': String(mode === 'login'),
            onclick: () => {
                if (mode !== 'login') showAuth('login', { username: document.getElementById('auth-username')?.value || '' });
            }
        }, t('auth.loginTab')),
        h('button', {
            type: 'button',
            role: 'tab',
            class: `auth-tabs__btn${mode === 'register' ? ' is-active' : ''}`,
            'aria-selected': String(mode === 'register'),
            onclick: () => {
                if (mode !== 'register') showAuth('register', { username: document.getElementById('auth-username')?.value || '' });
            }
        }, t('auth.registerTab'))
    );

    const formAlert = h('div', { class: 'form-alert', role: 'alert', hidden: true });
    const showAlert = (message) => {
        formAlert.replaceChildren(icon('alert-circle', 18), h('span', {}, message));
        formAlert.hidden = false;
    };
    const hideAlert = () => {
        formAlert.hidden = true;
    };

    const makeField = ({ id, label, value = '', placeholder = '', hint = '', maxLength = null, type = 'text', autocomplete = 'off', isPassword = false }) => {
        const input = h('input', {
            class: 'input',
            id,
            type: isPassword ? 'password' : type,
            value,
            placeholder,
            autocomplete,
            maxlength: maxLength || null
        });
        const errorEl = h('p', { class: 'field__error', id: `${id}-error`, role: 'alert', hidden: true });

        let control = input;
        if (isPassword) {
            const toggle = h('button', {
                type: 'button',
                class: 'input-wrap__toggle',
                'aria-label': t('auth.showPassword'),
                title: t('auth.showPassword'),
                onclick: () => {
                    const showing = input.type === 'text';
                    input.type = showing ? 'password' : 'text';
                    toggle.replaceChildren(icon(showing ? 'eye' : 'eye-off', 18));
                    toggle.setAttribute('aria-label', t(showing ? 'auth.showPassword' : 'auth.hidePassword'));
                    toggle.title = t(showing ? 'auth.showPassword' : 'auth.hidePassword');
                    input.focus();
                }
            }, icon('eye', 18));
            control = h('div', { class: 'input-wrap' }, input, toggle);
        }

        const field = h('div', { class: 'field' },
            h('label', { class: 'field__label', for: id }, label),
            control,
            hint ? h('p', { class: 'field__hint' }, hint) : null,
            errorEl
        );

        const controller = {
            field,
            input,
            setError(message) {
                errorEl.textContent = message;
                errorEl.hidden = false;
                input.classList.add('is-invalid');
                input.setAttribute('aria-invalid', 'true');
            },
            clearError() {
                errorEl.hidden = true;
                errorEl.textContent = '';
                input.classList.remove('is-invalid');
                input.removeAttribute('aria-invalid');
            }
        };
        input.addEventListener('input', () => {
            controller.clearError();
            hideAlert();
        });
        return controller;
    };

    let formEl;
    if (mode === 'login') {
        const usernameField = makeField({
            id: 'auth-username',
            label: t('auth.username'),
            value: prefill.username || '',
            placeholder: t('auth.usernamePlaceholder'),
            maxLength: 50,
            autocomplete: 'username'
        });
        const passwordField = makeField({
            id: 'auth-password',
            label: t('auth.password'),
            placeholder: t('auth.passwordPlaceholder'),
            maxLength: 100,
            autocomplete: 'current-password',
            isPassword: true
        });
        usernameInput = usernameField.input;
        passwordInput = passwordField.input;

        const submitBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--lg btn--block' },
            h('span', {}, t('auth.login.submit'))
        );

        formEl = h('form', { class: 'auth-form', novalidate: true },
            formAlert,
            usernameField.field,
            passwordField.field,
            submitBtn,
            h('p', { class: 'auth-alt' },
                h('span', {}, t('auth.login.noAccount')),
                ' ',
                h('button', {
                    type: 'button',
                    class: 'link-btn',
                    onclick: () => showAuth('register', { username: usernameInput?.value || '' })
                }, t('auth.login.goRegister'))
            )
        );

        formEl.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideAlert();
            const username = usernameField.input.value.trim();
            const password = passwordField.input.value;
            let firstInvalid = null;

            if (!username) {
                usernameField.setError(t('auth.validation.usernameRequired'));
                firstInvalid = firstInvalid || usernameField.input;
            }
            if (!password) {
                passwordField.setError(t('auth.validation.passwordRequired'));
                firstInvalid = firstInvalid || passwordField.input;
            }
            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            setButtonLoading(submitBtn, true);
            try {
                const user = await api.auth.login(username, password);
                state.user = user;
                toast(t('auth.welcome', { username: user.username }), 'success');
                enterApp();
            } catch (error) {
                setButtonLoading(submitBtn, false);
                showAlert(error?.message || t('error.generic'));
            }
        });
    } else {
        const usernameField = makeField({
            id: 'auth-username',
            label: t('auth.username'),
            value: prefill.username || '',
            placeholder: t('auth.usernamePlaceholder'),
            hint: t('auth.usernameHint'),
            maxLength: 50,
            autocomplete: 'username'
        });
        const passwordField = makeField({
            id: 'auth-password',
            label: t('auth.password'),
            placeholder: t('auth.passwordPlaceholder'),
            hint: t('auth.passwordHint'),
            maxLength: 100,
            autocomplete: 'new-password',
            isPassword: true
        });
        const confirmField = makeField({
            id: 'auth-confirm',
            label: t('auth.confirmPassword'),
            placeholder: t('auth.confirmPasswordPlaceholder'),
            maxLength: 100,
            autocomplete: 'new-password',
            isPassword: true
        });
        usernameInput = usernameField.input;
        passwordInput = passwordField.input;
        confirmInput = confirmField.input;

        const submitBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--lg btn--block' },
            h('span', {}, t('auth.register.submit'))
        );

        formEl = h('form', { class: 'auth-form', novalidate: true },
            formAlert,
            usernameField.field,
            passwordField.field,
            confirmField.field,
            submitBtn,
            h('p', { class: 'auth-alt' },
                h('span', {}, t('auth.register.hasAccount')),
                ' ',
                h('button', {
                    type: 'button',
                    class: 'link-btn',
                    onclick: () => showAuth('login', { username: usernameInput?.value || '' })
                }, t('auth.register.goLogin'))
            )
        );

        formEl.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideAlert();
            const username = usernameField.input.value.trim();
            const password = passwordField.input.value;
            const confirm = confirmField.input.value;
            let firstInvalid = null;

            if (!username) {
                usernameField.setError(t('auth.validation.usernameRequired'));
                firstInvalid = firstInvalid || usernameField.input;
            } else if (username.length < 3 || username.length > 50) {
                usernameField.setError(t('auth.validation.usernameLength'));
                firstInvalid = firstInvalid || usernameField.input;
            }
            if (!password) {
                passwordField.setError(t('auth.validation.passwordRequired'));
                firstInvalid = firstInvalid || passwordField.input;
            } else if (password.length < 8) {
                passwordField.setError(t('auth.validation.passwordLength'));
                firstInvalid = firstInvalid || passwordField.input;
            } else if (password.length > 100) {
                passwordField.setError(t('auth.validation.passwordTooLong'));
                firstInvalid = firstInvalid || passwordField.input;
            }
            if (!confirm) {
                confirmField.setError(t('auth.validation.confirmRequired'));
                firstInvalid = firstInvalid || confirmField.input;
            } else if (confirm !== password) {
                confirmField.setError(t('auth.validation.passwordMismatch'));
                firstInvalid = firstInvalid || confirmField.input;
            }
            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            setButtonLoading(submitBtn, true);
            try {
                await api.auth.register(username, password);
                const user = await api.auth.login(username, password);
                state.user = user;
                toast(t('auth.welcome', { username: user.username }), 'success');
                enterApp();
            } catch (error) {
                setButtonLoading(submitBtn, false);
                showAlert(error?.message || t('error.generic'));
            }
        });
    }

    const brand = h('a', { class: 'auth__brand', href: '#/recipes' },
        icon('logo'),
        h('div', { class: 'brand__text' },
            h('span', { class: 'brand__name' }, t('app.name')),
            h('span', { class: 'brand__tag' }, t('app.tagline'))
        )
    );

    const card = h('div', { class: 'auth-card' },
        h('div', { class: 'auth-card__heading' },
            h('h1', { class: 'auth-card__title' }, t(mode === 'login' ? 'auth.login.title' : 'auth.register.title')),
            h('p', { class: 'auth-card__subtitle' }, t(mode === 'login' ? 'auth.login.subtitle' : 'auth.register.subtitle'))
        ),
        tabs,
        formEl
    );

    appEl.replaceChildren(
        h('div', { class: 'auth' },
            h('span', { class: 'auth__orb auth__orb--1', 'aria-hidden': 'true' }),
            h('span', { class: 'auth__orb auth__orb--2', 'aria-hidden': 'true' }),
            h('span', { class: 'auth__orb auth__orb--3', 'aria-hidden': 'true' }),
            h('div', { class: 'auth__prefs' }, buildThemeSwitch('theme-switch--auth')),
            h('div', { class: 'auth__inner' },
                brand,
                card,
                h('p', { class: 'auth__foot' }, t('auth.foot', { year: new Date().getFullYear() }))
            )
        )
    );
    updateThemeControls();
    requestAnimationFrame(() => {
        if (usernameInput && document.contains(usernameInput)) usernameInput.focus();
    });
}

/* -------------------------------------------------------------------------- */
/* Boot & routing                                                             */
/* -------------------------------------------------------------------------- */

function enterApp() {
    recipeTagsCache.clear();
    document.body.classList.remove('is-auth');
    if (!/^#\//.test(location.hash)) {
        history.replaceState(null, '', '#/recipes');
    }
    renderShell();
    route();
}

async function boot() {
    try {
        state.user = await api.auth.me();
        enterApp();
    } catch (error) {
        showAuth('login');
        if (!(error instanceof ApiError) || error.status !== 401) {
            toast(error?.message || t('error.network'), 'error');
        }
    }
}

function onUnauthorized() {
    if (!state.user) return;
    state.user = null;
    state.viewSeq += 1;
    recipeTagsCache.clear();
    closeModal();
    history.replaceState(null, '', '#/recipes');
    showAuth('login');
    toast(t('error.sessionExpired'), 'error');
}

window.addEventListener('auth:unauthorized', onUnauthorized);
window.addEventListener('hashchange', () => {
    if (state.user) route();
});

async function route() {
    if (!state.user) return;
    closeModal();
    const seq = ++state.viewSeq;
    const routeInfo = parseRoute();
    const view = document.getElementById('view');
    if (!view) return;
    const navName = routeInfo.name === 'recipe' ? 'recipes' : routeInfo.name;
    updateActiveNav(navName);
    document.title = `${t(`nav.${navName}`)} — ${t('app.name')}`;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    try {
        if (routeInfo.name === 'recipes') {
            await renderRecipesView(view, seq);
        } else if (routeInfo.name === 'recipe') {
            await renderRecipeDetailView(view, seq, routeInfo.id);
        } else if (routeInfo.name === 'tags') {
            await renderCatalogView(view, seq, 'tags');
        } else if (routeInfo.name === 'ingredients') {
            await renderCatalogView(view, seq, 'ingredients');
        }
    } catch (error) {
        if (!isCurrent(seq) || !state.user) return;
        if (error instanceof ApiError && error.status === 401) return;
        if (routeInfo.name === 'recipe' && error instanceof ApiError && error.status === 404) {
            renderRecipeNotFound(view);
            return;
        }
        view.replaceChildren(buildState({
            iconName: 'alert-circle',
            title: t('error.generic'),
            text: error?.message || t('error.generic'),
            action: h('button', { type: 'button', class: 'btn btn--primary', onclick: () => route() }, t('common.retry'))
        }));
    }
}

function renderRecipeNotFound(view) {
    document.title = `${t('detail.notFoundTitle')} — ${t('app.name')}`;
    view.replaceChildren(
        h('div', { class: 'surface surface--state' },
            buildState({
                iconName: 'book',
                title: t('detail.notFoundTitle'),
                text: t('detail.notFoundText'),
                action: h('a', { class: 'btn btn--primary', href: '#/recipes' },
                    icon('arrow-left', 18),
                    h('span', {}, t('detail.backToRecipes'))
                )
            })
        )
    );
}

/* -------------------------------------------------------------------------- */
/* Recipes list                                                               */
/* -------------------------------------------------------------------------- */

async function loadRecipesWithTags() {
    const [recipes, allTags] = await Promise.all([api.recipes.listAll(), api.tags.listAll()]);
    const liveIds = new Set(recipes.map((recipe) => recipe.id));
    for (const key of [...recipeTagsCache.keys()]) {
        if (!liveIds.has(key)) recipeTagsCache.delete(key);
    }

    const tagsByRecipe = new Map();
    await mapLimit(recipes, 8, async (recipe) => {
        if (recipeTagsCache.has(recipe.id)) {
            tagsByRecipe.set(recipe.id, recipeTagsCache.get(recipe.id));
            return;
        }
        try {
            const tags = await api.recipes.tags(recipe.id);
            recipeTagsCache.set(recipe.id, tags);
            tagsByRecipe.set(recipe.id, tags);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) throw error;
            tagsByRecipe.set(recipe.id, []);
        }
    });

    return {
        recipes: recipes.map((recipe) => ({ ...recipe, tags: tagsByRecipe.get(recipe.id) || [] })),
        tags: [...allTags].sort(byTitle)
    };
}

async function renderRecipesView(view, seq) {
    renderLoading(view);
    const data = await loadRecipesWithTags();
    if (!isCurrent(seq)) return;

    let recipes = data.recipes;
    const allTags = data.tags;
    let query = '';
    let selectedTags = new Set();
    let sort = readRecipeSort();

    let searchInput = null;
    let clearBtn = null;
    let filterRow = null;
    let resultsInfo = null;
    let grid = null;

    function getFiltered() {
        const q = query.trim().toLowerCase();
        const list = recipes.filter((recipe) => {
            if (selectedTags.size > 0) {
                const ids = new Set((recipe.tags || []).map((tag) => tag.id));
                for (const id of selectedTags) {
                    if (!ids.has(id)) return false;
                }
            }
            if (q) {
                const haystack = [recipe.title, ...(recipe.tags || []).map((tag) => tag.title)]
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });

        if (sort === 'title') {
            list.sort(byTitle);
        } else if (sort === 'updated') {
            list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        } else {
            list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return list;
    }

    function hasActiveFilters() {
        return Boolean(query.trim()) || selectedTags.size > 0;
    }

    function resetFilters() {
        query = '';
        selectedTags.clear();
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
        if (filterRow) {
            filterRow.querySelectorAll('.filter-chip').forEach((chip) => {
                chip.classList.remove('is-active');
                chip.setAttribute('aria-pressed', 'false');
            });
        }
        applyFilters();
    }

    function applyFilters() {
        const list = getFiltered();
        grid.replaceChildren();
        resultsInfo.hidden = !hasActiveFilters();
        if (hasActiveFilters()) {
            resultsInfo.textContent = t('recipes.found', { count: list.length, total: recipes.length });
        }
        if (list.length === 0) {
            grid.append(h('div', { class: 'grid-empty' },
                buildState({
                    iconName: 'search',
                    title: t('recipes.noResultsTitle'),
                    text: t('recipes.noResultsText'),
                    action: h('button', { type: 'button', class: 'btn btn--secondary', onclick: resetFilters },
                        t('recipes.resetFilters')
                    )
                })
            ));
            return;
        }
        const fragment = document.createDocumentFragment();
        list.forEach((recipe, index) => {
            const card = buildRecipeCard(recipe);
            card.style.setProperty('--i', String(index));
            fragment.append(card);
        });
        grid.append(fragment);
    }

    function openCreateRecipe() {
        promptDialog({
            title: t('recipes.new'),
            label: t('recipes.nameLabel'),
            placeholder: t('recipes.namePlaceholder'),
            submitText: t('common.create'),
            maxLength: 300,
            requiredMessage: t('error.fieldRequired'),
            onSubmit: async (title) => {
                const created = await api.recipes.create(title);
                recipeTagsCache.set(created.id, []);
                toast(t('toast.recipeCreated'), 'success');
                location.hash = `#/recipes/${encodeURIComponent(created.id)}`;
                return created;
            }
        });
    }

    async function deleteRecipe(recipe) {
        const confirmed = await confirmDialog({
            title: t('recipes.deleteTitle'),
            message: t('recipes.deleteMessage', { title: recipe.title }),
            confirmText: t('common.delete')
        });
        if (!confirmed) return;
        try {
            await api.recipes.remove(recipe.id);
            recipeTagsCache.delete(recipe.id);
            recipes = recipes.filter((item) => item.id !== recipe.id);
            toast(t('toast.recipeDeleted'), 'success');
            renderContent();
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    function buildRecipeCard(recipe) {
        const tags = [...(recipe.tags || [])].sort(byTitle);
        const link = h('a', {
            class: 'recipe-card__link',
            href: `#/recipes/${encodeURIComponent(recipe.id)}`,
            'aria-label': t('recipes.open', { title: recipe.title })
        },
            h('div', { class: `recipe-card__cover tone-${toneForTitle(recipe.title)}` },
                h('span', { class: 'recipe-card__monogram', 'aria-hidden': 'true' }, initialOf(recipe.title)),
                h('span', { class: 'recipe-card__glow', 'aria-hidden': 'true' })
            ),
            h('div', { class: 'recipe-card__body' },
                h('div', { class: 'recipe-card__tags' },
                    tags.map((tag) => h('span', { class: 'chip chip--small' }, tag.title))
                ),
                h('h2', { class: 'recipe-card__title' }, recipe.title),
                h('div', { class: 'recipe-card__footer' },
                    h('span', { class: 'recipe-card__date' },
                        icon('clock', 14),
                        h('span', {}, t('recipes.updated', { date: formatDate(recipe.updatedAt) }))
                    ),
                    h('span', { class: 'recipe-card__arrow' }, icon('arrow-right', 17))
                )
            )
        );
        const deleteBtn = h('button', {
            type: 'button',
            class: 'icon-btn icon-btn--danger recipe-card__delete',
            title: t('recipes.deleteTitle'),
            'aria-label': `${t('recipes.deleteTitle')} ${recipe.title}`,
            onclick: (event) => {
                event.preventDefault();
                event.stopPropagation();
                deleteRecipe(recipe);
            }
        }, icon('trash', 16));
        return h('article', { class: 'recipe-card' }, link, deleteBtn);
    }

    function renderContent() {
        view.replaceChildren();
        const countBadge = h('span', { class: 'count-badge' }, tn('count.recipes', recipes.length));
        const newButton = h('button', { type: 'button', class: 'btn btn--primary', onclick: openCreateRecipe },
            icon('plus', 18),
            h('span', {}, t('recipes.new'))
        );
        const header = h('header', { class: 'page-header' },
            h('div', { class: 'page-header__main' },
                h('p', { class: 'eyebrow' }, t('recipes.eyebrow')),
                h('div', { class: 'page-header__title-row' },
                    h('h1', { class: 'page-title' }, t('recipes.title')),
                    countBadge
                ),
                h('p', { class: 'page-subtitle' }, t('recipes.subtitle'))
            ),
            h('div', { class: 'page-header__actions' }, newButton)
        );

        if (recipes.length === 0) {
            const emptyAction = h('button', { type: 'button', class: 'btn btn--primary', onclick: openCreateRecipe },
                icon('plus', 18),
                h('span', {}, t('recipes.emptyAction'))
            );
            view.append(header,
                h('div', { class: 'surface surface--state' },
                    buildState({
                        iconName: 'book',
                        title: t('recipes.emptyTitle'),
                        text: t('recipes.emptyText'),
                        action: emptyAction
                    })
                )
            );
            return;
        }

        searchInput = h('input', {
            class: 'input search-input',
            type: 'search',
            placeholder: t('recipes.searchPlaceholder'),
            'aria-label': t('recipes.searchPlaceholder'),
            value: query,
            autocomplete: 'off'
        });
        clearBtn = h('button', {
            type: 'button',
            class: 'search-clear',
            'aria-label': t('recipes.clearSearch'),
            title: t('recipes.clearSearch'),
            hidden: !query,
            onclick: () => {
                query = '';
                searchInput.value = '';
                clearBtn.hidden = true;
                searchInput.focus();
                applyFilters();
            }
        }, icon('x', 16));
        searchInput.addEventListener('input', () => {
            query = searchInput.value;
            clearBtn.hidden = !query;
            applyFilters();
        });
        const searchBox = h('div', { class: 'search-box' },
            icon('search', 18, 'search-box__icon'),
            searchInput,
            clearBtn
        );

        const sortSelect = h('select', {
            class: 'select select--compact sort-select',
            'aria-label': t('recipes.sortLabel'),
            onchange: (event) => {
                sort = event.target.value;
                saveRecipeSort(sort);
                applyFilters();
            }
        },
            h('option', { value: 'created', selected: sort === 'created' }, t('recipes.sort.created')),
            h('option', { value: 'updated', selected: sort === 'updated' }, t('recipes.sort.updated')),
            h('option', { value: 'title', selected: sort === 'title' }, t('recipes.sort.title'))
        );
        const sortControl = h('label', { class: 'sort-control' },
            h('span', { class: 'sort-control__label' }, t('recipes.sortLabel')),
            sortSelect
        );

        const toolbar = h('div', { class: 'toolbar' }, searchBox, sortControl);

        const tagCounts = new Map();
        recipes.forEach((recipe) => {
            (recipe.tags || []).forEach((tag) => {
                tagCounts.set(tag.id, (tagCounts.get(tag.id) || 0) + 1);
            });
        });
        const usedTags = allTags
            .filter((tag) => (tagCounts.get(tag.id) || 0) > 0)
            .sort(byTitle);

        filterRow = usedTags.length > 0
            ? h('div', { class: 'filter-row', role: 'group', 'aria-label': t('recipes.filterByTags') },
                h('span', { class: 'filter-row__label' }, t('recipes.filterByTags')),
                ...usedTags.map((tag) => {
                    const active = selectedTags.has(tag.id);
                    const chip = h('button', {
                        type: 'button',
                        class: `filter-chip${active ? ' is-active' : ''}`,
                        'aria-pressed': String(active),
                        onclick: () => {
                            if (selectedTags.has(tag.id)) selectedTags.delete(tag.id);
                            else selectedTags.add(tag.id);
                            const nextActive = selectedTags.has(tag.id);
                            chip.classList.toggle('is-active', nextActive);
                            chip.setAttribute('aria-pressed', String(nextActive));
                            applyFilters();
                        }
                    },
                        h('span', {}, `#${tag.title}`),
                        h('span', { class: 'filter-chip__count' }, String(tagCounts.get(tag.id)))
                    );
                    return chip;
                })
            )
            : null;

        resultsInfo = h('div', { class: 'results-info', hidden: true });
        grid = h('div', { class: 'recipe-grid' });

        view.append(header, toolbar, filterRow, resultsInfo, grid);
        applyFilters();
    }

    renderContent();
}

/* -------------------------------------------------------------------------- */
/* Recipe detail                                                              */
/* -------------------------------------------------------------------------- */

async function renderRecipeDetailView(view, seq, id) {
    renderLoading(view);
    const [recipe, recipeTagListRaw, allTags, ingredients, steps, allIngredients] = await Promise.all([
        api.recipes.get(id),
        api.recipes.tags(id),
        api.tags.listAll(),
        api.recipeIngredients.list(id),
        api.steps.list(id),
        api.ingredients.listAll()
    ]);
    if (!isCurrent(seq)) return;

    let current = { ...recipe };
    let recipeTagList = [...recipeTagListRaw].sort(byTitle);
    recipeTagsCache.set(id, recipeTagList);
    let tagCatalog = [...allTags].sort(byTitle);
    let ingredientCatalog = [...allIngredients].sort(byTitle);
    let recipeIngredients = [...ingredients].sort((a, b) => byTitle(a.ingredient, b.ingredient));
    let recipeSteps = [...steps].sort((a, b) => a.orderNumber - b.orderNumber);

    const ingredientDone = new Set();
    const stepDone = new Set();

    let editingTitle = false;
    let ingredientEditId = null;
    let stepEditId = null;
    let reorderBusy = false;
    let dragState = null;

    let titleSection;
    let ingredientsListEl;
    let ingredientsCountEl;
    let ingredientSelect;
    let ingredientAmountInput;
    let ingredientUnitSelect;
    let ingredientSubmitBtn;
    let ingredientFormError;

    let stepsListEl;
    let stepsCountEl;
    let progressBar;
    let progressFill;
    let progressText;
    let stepTextarea;
    let stepSubmitBtn;
    let stepCounter;
    let stepFormError;

    document.title = `${current.title} — ${t('app.name')}`;

    async function deleteCurrentRecipe() {
        const confirmed = await confirmDialog({
            title: t('recipes.deleteTitle'),
            message: t('recipes.deleteMessage', { title: current.title }),
            confirmText: t('common.delete')
        });
        if (!confirmed) return;
        try {
            await api.recipes.remove(current.id);
            recipeTagsCache.delete(current.id);
            toast(t('toast.recipeDeleted'), 'success');
            location.hash = '#/recipes';
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    /* ------------------------------ Header ------------------------------ */

    async function removeTag(tag) {
        try {
            await api.recipes.removeTag(current.id, tag.id);
            recipeTagList = recipeTagList.filter((item) => item.id !== tag.id);
            recipeTagsCache.set(current.id, recipeTagList);
            renderTitleSection();
            toast(t('toast.tagRemoved'), 'info');
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    function openTagPicker() {
        let searchQuery = '';
        let createBusy = false;

        const countEl = h('span', { class: 'tag-picker__count' });
        const limitNote = h('p', { class: 'tag-picker__note', hidden: true }, t('detail.maxTagsReached'));
        const hint = h('p', { class: 'modal__text' }, t('detail.tagPickerHint', { max: MAX_TAGS }));

        const newTagInput = h('input', {
            class: 'input',
            type: 'text',
            maxlength: 150,
            placeholder: t('detail.newTagPlaceholder'),
            autocomplete: 'off',
            'aria-label': t('detail.newTagPlaceholder')
        });
        const createBtn = h('button', { type: 'submit', class: 'btn btn--secondary' },
            icon('plus', 16),
            h('span', {}, t('detail.createAndAddTag'))
        );
        const errorEl = h('p', { class: 'form-error', role: 'alert', hidden: true });
        const createForm = h('form', { class: 'tag-picker__create', novalidate: true },
            newTagInput,
            createBtn
        );

        const searchInput = h('input', {
            class: 'input search-input',
            type: 'search',
            placeholder: t('detail.tagSearchPlaceholder'),
            'aria-label': t('detail.tagSearchPlaceholder'),
            autocomplete: 'off'
        });
        const searchBox = h('div', { class: 'search-box' },
            icon('search', 18, 'search-box__icon'),
            searchInput
        );
        const listEl = h('div', { class: 'tag-picker__list' });

        const content = h('div', { class: 'tag-picker' },
            hint,
            h('div', { class: 'tag-picker__meta' }, countEl),
            createForm,
            errorEl,
            searchBox,
            listEl
        );

        const modal = openModal({
            title: t('detail.addTagTitle'),
            content,
            size: 'md'
        });

        function clearError() {
            hideError(errorEl);
            newTagInput.classList.remove('is-invalid');
        }

        function atLimit() {
            return recipeTagList.length >= MAX_TAGS;
        }

        function updateLimitState() {
            const limit = atLimit();
            countEl.textContent = t('detail.tagsCount', { count: recipeTagList.length, max: MAX_TAGS });
            limitNote.hidden = !limit;
            newTagInput.disabled = limit;
            createBtn.disabled = limit && !createBtn.classList.contains('is-loading');
            listEl.querySelectorAll('.tag-option').forEach((button) => {
                button.disabled = limit;
            });
        }

        function refreshList() {
            const available = tagCatalog.filter((tag) => !recipeTagList.some((item) => item.id === tag.id));
            const q = searchQuery.trim().toLowerCase();
            const filtered = available.filter((tag) => tag.title.toLowerCase().includes(q));
            listEl.replaceChildren();

            if (tagCatalog.length === 0) {
                listEl.append(h('p', { class: 'tag-picker__empty' }, t('detail.noTagsAvailable')));
            } else if (available.length === 0) {
                listEl.append(h('p', { class: 'tag-picker__empty' }, t('detail.allTagsAdded')));
            } else if (filtered.length === 0) {
                listEl.append(h('p', { class: 'tag-picker__empty' }, t('detail.tagPickerEmpty')));
            } else {
                filtered.forEach((tag) => {
                    listEl.append(h('button', {
                        type: 'button',
                        class: 'tag-option',
                        onclick: () => addExistingTag(tag)
                    },
                        h('span', { class: 'tag-option__title' }, `#${tag.title}`),
                        icon('plus', 16)
                    ));
                });
            }
            updateLimitState();
        }

        async function addExistingTag(tag) {
            clearError();
            if (atLimit()) {
                showError(errorEl, t('detail.maxTagsReached'));
                return;
            }
            try {
                await api.recipes.addTag(current.id, tag.id);
                recipeTagList = [...recipeTagList, tag].sort(byTitle);
                recipeTagsCache.set(current.id, recipeTagList);
                renderTitleSection();
                refreshList();
                toast(t('toast.tagAdded'), 'success');
            } catch (error) {
                showError(errorEl, error?.message || t('error.generic'));
            }
        }

        createForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            clearError();
            if (createBusy) return;
            if (atLimit()) {
                showError(errorEl, t('detail.maxTagsReached'));
                return;
            }
            const title = newTagInput.value.trim();
            if (!title) {
                newTagInput.classList.add('is-invalid');
                showError(errorEl, t('error.fieldRequired'));
                newTagInput.focus();
                return;
            }
            createBusy = true;
            setButtonLoading(createBtn, true);
            let created = null;
            try {
                created = await api.tags.create(title);
                tagCatalog = [...tagCatalog, created].sort(byTitle);
                newTagInput.value = '';
            } catch (error) {
                showError(errorEl, error?.message || t('error.generic'));
                createBusy = false;
                setButtonLoading(createBtn, false);
                updateLimitState();
                return;
            }

            try {
                await api.recipes.addTag(current.id, created.id);
                recipeTagList = [...recipeTagList, created].sort(byTitle);
                recipeTagsCache.set(current.id, recipeTagList);
                renderTitleSection();
                toast(t('toast.tagAdded'), 'success');
            } catch (error) {
                showError(errorEl, error?.message || t('error.generic'));
            } finally {
                createBusy = false;
                setButtonLoading(createBtn, false);
                refreshList();
                if (!atLimit()) newTagInput.focus();
            }
        });

        newTagInput.addEventListener('input', clearError);
        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value;
            refreshList();
        });

        content.append(h('div', { class: 'tag-picker__foot' },
            h('div', {}, limitNote),
            h('button', { type: 'button', class: 'btn btn--secondary', onclick: () => modal.close() }, t('common.done'))
        ));

        refreshList();
    }

    function renderTitleSection() {
        document.title = `${current.title} — ${t('app.name')}`;
        titleSection.replaceChildren();

        const titleRow = h('div', { class: 'detail__title-row' });
        if (editingTitle) {
            const input = h('input', {
                class: 'input detail__title-input',
                type: 'text',
                value: current.title,
                maxlength: 300,
                'aria-label': t('detail.nameLabel')
            });
            const errorEl = h('p', { class: 'form-error', role: 'alert', hidden: true });
            const saveBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--sm' },
                icon('check', 16),
                h('span', {}, t('common.save'))
            );
            const form = h('form', { class: 'title-edit', novalidate: true },
                input,
                h('div', { class: 'title-edit__actions' },
                    h('button', {
                        type: 'button',
                        class: 'icon-btn',
                        title: t('common.cancel'),
                        'aria-label': t('common.cancel'),
                        onclick: () => {
                            editingTitle = false;
                            renderTitleSection();
                        }
                    }, icon('x', 18)),
                    saveBtn
                ),
                errorEl
            );
            let saving = false;
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (saving) return;
                const nextTitle = input.value.trim();
                if (!nextTitle) {
                    showError(errorEl, t('error.fieldRequired'));
                    input.classList.add('is-invalid');
                    input.focus();
                    return;
                }
                saving = true;
                hideError(errorEl);
                setButtonLoading(saveBtn, true);
                try {
                    const updated = await api.recipes.update(current.id, nextTitle);
                    current = { ...current, ...updated };
                    editingTitle = false;
                    renderTitleSection();
                } catch (error) {
                    saving = false;
                    setButtonLoading(saveBtn, false);
                    showError(errorEl, error?.message || t('error.generic'));
                }
            });
            input.addEventListener('input', () => {
                input.classList.remove('is-invalid');
                hideError(errorEl);
            });
            input.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    editingTitle = false;
                    renderTitleSection();
                }
            });
            titleRow.append(form);
            requestAnimationFrame(() => {
                if (document.contains(input)) {
                    input.focus();
                    input.select();
                }
            });
        } else {
            titleRow.append(
                h('h1', { class: 'detail__title' }, current.title),
                h('button', {
                    type: 'button',
                    class: 'icon-btn detail__title-edit',
                    title: t('detail.renameTitle'),
                    'aria-label': t('detail.renameTitle'),
                    onclick: () => {
                        editingTitle = true;
                        renderTitleSection();
                    }
                }, icon('pencil', 18))
            );
        }

        const tagsRow = h('div', { class: 'detail__tags' });
        recipeTagList.forEach((tag) => {
            tagsRow.append(h('span', { class: 'chip chip--removable' },
                h('span', {}, tag.title),
                h('button', {
                    type: 'button',
                    class: 'chip__remove',
                    'aria-label': t('detail.removeTag', { title: tag.title }),
                    title: t('detail.removeTag', { title: tag.title }),
                    onclick: () => removeTag(tag)
                }, icon('x', 12))
            ));
        });
        if (recipeTagList.length < MAX_TAGS) {
            tagsRow.append(h('button', {
                type: 'button',
                class: 'chip chip--add',
                onclick: openTagPicker
            }, icon('plus', 13), h('span', {}, t('detail.addTag'))));
        } else {
            tagsRow.append(h('span', { class: 'detail__tags-limit' }, t('detail.tagsLimit', { max: MAX_TAGS })));
        }

        const meta = h('div', { class: 'detail__meta' },
            h('span', { class: 'meta-item' }, icon('clock', 15), h('span', {}, t('detail.created', { date: formatDate(current.createdAt) }))),
            h('span', { class: 'meta-dot', 'aria-hidden': 'true' }, '·'),
            h('span', { class: 'meta-item' }, h('span', {}, t('detail.updated', { date: formatDate(current.updatedAt) })))
        );

        titleSection.append(titleRow, tagsRow, meta);
    }

    /* --------------------------- Ingredients ---------------------------- */

    function refreshIngredientOptions(preselectId = null) {
        const previous = preselectId || ingredientSelect.value;
        const unused = ingredientCatalog.filter((ingredient) =>
            !recipeIngredients.some((item) => item.ingredient.id === ingredient.id)
        );
        ingredientSelect.replaceChildren();

        let placeholderText;
        if (ingredientCatalog.length === 0) placeholderText = t('detail.noIngredientsCatalog');
        else if (unused.length === 0) placeholderText = t('detail.allIngredientsUsed');
        else placeholderText = t('detail.ingredientPlaceholder');

        ingredientSelect.append(h('option', {
            value: '',
            disabled: true,
            selected: !unused.some((ingredient) => ingredient.id === previous)
        }, placeholderText));

        unused.forEach((ingredient) => {
            ingredientSelect.append(h('option', {
                value: ingredient.id,
                selected: ingredient.id === previous
            }, ingredient.title));
        });

        ingredientSelect.disabled = unused.length === 0;
    }

    async function createIngredientFromRecipe() {
        promptDialog({
            title: t('detail.newIngredientTitle'),
            label: t('detail.newIngredientLabel'),
            placeholder: t('detail.newIngredientPlaceholder'),
            submitText: t('common.create'),
            maxLength: 200,
            requiredMessage: t('error.fieldRequired'),
            onSubmit: async (title) => {
                const created = await api.ingredients.create(title);
                ingredientCatalog = [...ingredientCatalog, created].sort(byTitle);
                refreshIngredientOptions(created.id);
                if (document.contains(ingredientAmountInput)) ingredientAmountInput.focus();
                return created;
            }
        });
    }

    function createIngredientEditForm(item) {
        const amountInput = h('input', {
            class: 'input ingredient-edit__amount',
            type: 'text',
            inputmode: 'decimal',
            value: formatNumber(item.amount, 3),
            maxlength: 12,
            'aria-label': t('detail.amountLabel'),
            autocomplete: 'off'
        });
        const unitSelect = h('select', { class: 'select ingredient-edit__unit', 'aria-label': t('detail.unitLabel') });
        UNITS.forEach((unit) => {
            unitSelect.append(h('option', { value: unit, selected: unit === item.measurementUnit }, unitLabel(unit)));
        });
        const errorEl = h('p', { class: 'form-error ingredient-edit__error', role: 'alert', hidden: true });
        const saveBtn = h('button', {
            type: 'submit',
            class: 'icon-btn icon-btn--primary',
            title: t('common.save'),
            'aria-label': t('common.save')
        }, icon('check', 18));
        const form = h('form', { class: 'ingredient-edit', novalidate: true },
            h('div', { class: 'ingredient-edit__row' },
                amountInput,
                unitSelect,
                h('div', { class: 'row-actions' },
                    saveBtn,
                    h('button', {
                        type: 'button',
                        class: 'icon-btn',
                        title: t('common.cancel'),
                        'aria-label': t('common.cancel'),
                        onclick: () => {
                            ingredientEditId = null;
                            renderIngredientList();
                        }
                    }, icon('x', 18))
                )
            ),
            errorEl
        );

        const cancelEdit = () => {
            ingredientEditId = null;
            renderIngredientList();
        };

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideError(errorEl);
            amountInput.classList.remove('is-invalid');
            const parsed = parseAmountInput(amountInput.value);
            if (parsed === null) {
                amountInput.classList.add('is-invalid');
                showError(errorEl, t('detail.quantityInvalid'));
                amountInput.focus();
                return;
            }
            setButtonLoading(saveBtn, true);
            try {
                const updated = await api.recipeIngredients.update(current.id, item.id, {
                    amount: parsed,
                    measurementUnit: unitSelect.value
                });
                const index = recipeIngredients.findIndex((entry) => entry.id === item.id);
                if (index >= 0) recipeIngredients[index] = { ...recipeIngredients[index], ...updated };
                ingredientEditId = null;
                renderIngredientList();
                toast(t('toast.ingredientUpdatedInRecipe'), 'success');
            } catch (error) {
                setButtonLoading(saveBtn, false);
                showError(errorEl, error?.message || t('error.generic'));
            }
        });
        amountInput.addEventListener('input', () => {
            amountInput.classList.remove('is-invalid');
            hideError(errorEl);
        });
        amountInput.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                cancelEdit();
            }
        });
        requestAnimationFrame(() => {
            if (document.contains(amountInput)) {
                amountInput.focus();
                amountInput.select();
            }
        });
        return form;
    }

    async function removeIngredient(item) {
        try {
            await api.recipeIngredients.remove(current.id, item.id);
            recipeIngredients = recipeIngredients.filter((entry) => entry.id !== item.id);
            ingredientDone.delete(item.id);
            if (ingredientEditId === item.id) ingredientEditId = null;
            renderIngredientList();
            refreshIngredientOptions();
            toast(t('toast.ingredientRemoved'), 'info');
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    function buildIngredientRow(item) {
        if (ingredientEditId === item.id) {
            return createIngredientEditForm(item);
        }

        const title = item.ingredient.title;
        const done = ingredientDone.has(item.id);
        const checkbox = h('input', {
            type: 'checkbox',
            class: 'check',
            checked: done,
            'aria-label': t('detail.ingredientDoneAria', { title })
        });
        const row = h('div', { class: `ingredient-row${done ? ' is-done' : ''}` },
            checkbox,
            h('span', { class: 'ingredient-row__name' }, title),
            h('span', { class: 'ingredient-row__qty' }, formatQuantity(item.amount, item.measurementUnit)),
            h('div', { class: 'row-actions' },
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm',
                    title: t('common.edit'),
                    'aria-label': t('detail.editIngredientAria', { title }),
                    onclick: () => {
                        ingredientEditId = item.id;
                        renderIngredientList();
                    }
                }, icon('pencil', 16)),
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm icon-btn--danger',
                    title: t('common.delete'),
                    'aria-label': t('detail.removeIngredientAria', { title }),
                    onclick: () => removeIngredient(item)
                }, icon('trash', 16))
            )
        );
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) ingredientDone.add(item.id);
            else ingredientDone.delete(item.id);
            row.classList.toggle('is-done', checkbox.checked);
        });
        return row;
    }

    function renderIngredientList() {
        ingredientsCountEl.textContent = tn('count.ingredients', recipeIngredients.length);
        ingredientsListEl.replaceChildren();
        if (recipeIngredients.length === 0) {
            ingredientsListEl.append(panelEmpty(
                'leaf',
                t('detail.noIngredients'),
                t('detail.noIngredientsHint')
            ));
            return;
        }
        recipeIngredients.forEach((item) => ingredientsListEl.append(buildIngredientRow(item)));
    }

    function buildIngredientsPanel() {
        const panel = h('section', { class: 'panel' });
        ingredientsCountEl = h('p', { class: 'panel__count' });

        const head = h('div', { class: 'panel__head' },
            h('div', { class: 'panel__heading' },
                h('span', { class: 'panel__icon panel__icon--ingredients' }, icon('leaf', 22)),
                h('div', {},
                    h('h2', { class: 'panel__title' }, t('detail.ingredients')),
                    ingredientsCountEl
                )
            )
        );

        ingredientFormError = h('p', { class: 'form-error', role: 'alert', hidden: true });
        ingredientSelect = h('select', {
            class: 'select add-form__ingredient',
            'aria-label': t('detail.ingredientPlaceholder')
        });
        ingredientAmountInput = h('input', {
            class: 'input add-form__amount',
            type: 'text',
            inputmode: 'decimal',
            maxlength: 12,
            placeholder: t('detail.amountPlaceholder'),
            'aria-label': t('detail.amountLabel'),
            autocomplete: 'off'
        });
        ingredientUnitSelect = h('select', {
            class: 'select add-form__unit',
            'aria-label': t('detail.unitLabel')
        });
        UNITS.forEach((unit) => {
            ingredientUnitSelect.append(h('option', { value: unit }, unitLabel(unit)));
        });
        ingredientUnitSelect.value = readLastUnit();
        ingredientUnitSelect.addEventListener('change', () => writeLastUnit(ingredientUnitSelect.value));

        const newIngredientBtn = h('button', {
            type: 'button',
            class: 'btn btn--secondary add-form__new',
            title: t('detail.newIngredientTitle'),
            onclick: createIngredientFromRecipe
        }, icon('plus', 16), h('span', {}, t('detail.newIngredient')));
        ingredientSubmitBtn = h('button', { type: 'submit', class: 'btn btn--primary add-form__submit' },
            icon('plus', 16),
            h('span', {}, t('detail.addIngredient'))
        );

        const addForm = h('form', { class: 'add-form', novalidate: true },
            h('div', { class: 'add-form__row' },
                ingredientSelect,
                newIngredientBtn
            ),
            h('div', { class: 'add-form__row' },
                ingredientAmountInput,
                ingredientUnitSelect,
                ingredientSubmitBtn
            ),
            ingredientFormError
        );

        ingredientSelect.addEventListener('change', () => hideError(ingredientFormError));
        ingredientAmountInput.addEventListener('input', () => {
            ingredientAmountInput.classList.remove('is-invalid');
            hideError(ingredientFormError);
        });

        addForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideError(ingredientFormError);
            ingredientAmountInput.classList.remove('is-invalid');
            const ingredientId = ingredientSelect.value;
            if (!ingredientId) {
                showError(ingredientFormError, t('detail.ingredientRequired'));
                ingredientSelect.focus();
                return;
            }
            const rawAmount = ingredientAmountInput.value.trim();
            if (!rawAmount) {
                ingredientAmountInput.classList.add('is-invalid');
                showError(ingredientFormError, t('detail.amountRequired'));
                ingredientAmountInput.focus();
                return;
            }
            const amount = parseAmountInput(rawAmount);
            if (amount === null) {
                ingredientAmountInput.classList.add('is-invalid');
                showError(ingredientFormError, t('detail.quantityInvalid'));
                ingredientAmountInput.focus();
                return;
            }

            setButtonLoading(ingredientSubmitBtn, true);
            try {
                const created = await api.recipeIngredients.create(current.id, {
                    ingredientId,
                    amount,
                    measurementUnit: ingredientUnitSelect.value
                });
                recipeIngredients = [...recipeIngredients, created]
                    .sort((a, b) => byTitle(a.ingredient, b.ingredient));
                ingredientAmountInput.value = '';
                renderIngredientList();
                refreshIngredientOptions();
                ingredientAmountInput.focus();
            } catch (error) {
                showError(ingredientFormError, error?.message || t('error.generic'));
            } finally {
                setButtonLoading(ingredientSubmitBtn, false);
            }
        });

        ingredientsListEl = h('div', { class: 'ingredients-list' });
        panel.append(head, addForm, h('div', { class: 'panel__divider' }), ingredientsListEl);
        return panel;
    }

    /* ------------------------------- Steps ------------------------------ */

    function updateProgress() {
        const total = recipeSteps.length;
        const done = recipeSteps.filter((step) => stepDone.has(step.id)).length;
        progressBar.hidden = done === 0;
        progressText.textContent = t('detail.progress', { done, total });
        progressFill.style.width = total > 0 ? `${Math.round((done / total) * 100)}%` : '0%';
    }

    function createStepEditForm(step, index) {
        const textarea = h('textarea', {
            class: 'textarea step-edit__input',
            rows: 3,
            maxlength: 500,
            'aria-label': t('detail.editStepAria', { n: index + 1 })
        });
        textarea.value = step.description;
        const errorEl = h('p', { class: 'form-error', role: 'alert', hidden: true });
        const saveBtn = h('button', { type: 'submit', class: 'btn btn--primary btn--sm' },
            icon('check', 16),
            h('span', {}, t('common.save'))
        );
        const cancelEdit = () => {
            stepEditId = null;
            renderStepsList();
        };
        const form = h('form', { class: 'step-edit', novalidate: true },
            textarea,
            h('div', { class: 'step-edit__actions' },
                h('span', { class: 'step-edit__hint' }, t('detail.stepHint')),
                h('div', { class: 'step-edit__buttons' },
                    h('button', {
                        type: 'button',
                        class: 'btn btn--secondary btn--sm',
                        onclick: cancelEdit
                    }, t('common.cancel')),
                    saveBtn
                )
            ),
            errorEl
        );

        textarea.addEventListener('input', () => {
            textarea.classList.remove('is-invalid');
            hideError(errorEl);
        });
        textarea.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                cancelEdit();
            } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                form.requestSubmit();
            }
        });
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideError(errorEl);
            textarea.classList.remove('is-invalid');
            const description = textarea.value.trim();
            if (!description) {
                textarea.classList.add('is-invalid');
                showError(errorEl, t('detail.stepRequired'));
                textarea.focus();
                return;
            }
            setButtonLoading(saveBtn, true);
            try {
                const updated = await api.steps.update(current.id, step.id, description);
                const idx = recipeSteps.findIndex((entry) => entry.id === step.id);
                if (idx >= 0) recipeSteps[idx] = { ...recipeSteps[idx], ...updated };
                stepEditId = null;
                renderStepsList();
                toast(t('toast.stepUpdated'), 'success');
            } catch (error) {
                setButtonLoading(saveBtn, false);
                showError(errorEl, error?.message || t('error.generic'));
            }
        });
        requestAnimationFrame(() => {
            if (document.contains(textarea)) {
                textarea.focus();
                textarea.setSelectionRange(textarea.value.length, textarea.value.length);
            }
        });
        return form;
    }

    async function removeStep(step) {
        try {
            await api.steps.remove(current.id, step.id);
            recipeSteps = recipeSteps.filter((entry) => entry.id !== step.id);
            stepDone.delete(step.id);
            if (stepEditId === step.id) stepEditId = null;
            renderStepsList();
            toast(t('toast.stepRemoved'), 'info');
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    async function moveStep(index, delta) {
        if (reorderBusy) return;
        const target = index + delta;
        if (target < 0 || target >= recipeSteps.length) return;
        const previous = [...recipeSteps];
        const next = [...recipeSteps];
        [next[index], next[target]] = [next[target], next[index]];
        recipeSteps = next.map((step, idx) => ({ ...step, orderNumber: idx + 1 }));
        renderStepsList();
        reorderBusy = true;
        try {
            await api.steps.reorder(current.id, recipeSteps.map((step) => step.id));
        } catch (error) {
            recipeSteps = previous;
            renderStepsList();
            toast(error?.message || t('error.generic'), 'error');
        } finally {
            reorderBusy = false;
        }
    }

    function cleanupStepDrag() {
        window.removeEventListener('pointermove', onStepDragMove);
        window.removeEventListener('pointerup', onStepDragEnd);
        window.removeEventListener('pointercancel', onStepDragCancel);
        document.body.classList.remove('is-step-dragging');
        if (stepsListEl) stepsListEl.classList.remove('is-sorting');
        if (dragState?.row) dragState.row.classList.remove('is-dragging');
    }

    function updateStepNumbersFromDom() {
        [...stepsListEl.querySelectorAll('.step[data-step-id]')].forEach((row, index) => {
            const num = row.querySelector('.step__num');
            if (num) num.textContent = String(index + 1);
        });
    }

    function onStepDragMove(event) {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        event.preventDefault();
        const y = event.clientY;
        const rows = [...stepsListEl.querySelectorAll('.step[data-step-id]')]
            .filter((row) => row !== dragState.row);
        let insertBeforeRow = null;
        for (const row of rows) {
            const rect = row.getBoundingClientRect();
            if (y < rect.top + rect.height / 2) {
                insertBeforeRow = row;
                break;
            }
        }
        if (insertBeforeRow) {
            if (dragState.row.nextElementSibling !== insertBeforeRow
                && dragState.row !== insertBeforeRow) {
                stepsListEl.insertBefore(dragState.row, insertBeforeRow);
            }
        } else if (stepsListEl.lastElementChild !== dragState.row) {
            stepsListEl.appendChild(dragState.row);
        }

        const currentIds = [...stepsListEl.querySelectorAll('.step[data-step-id]')]
            .map((row) => row.dataset.stepId);
        if (currentIds.join(',') !== dragState.startIds.join(',')) {
            dragState.moved = true;
            updateStepNumbersFromDom();
        }
    }

    async function applyStepOrder(orderIds, previousSteps) {
        const byId = new Map(previousSteps.map((step) => [step.id, step]));
        recipeSteps = orderIds
            .map((stepId, index) => ({ ...byId.get(stepId), orderNumber: index + 1 }))
            .filter(Boolean);
        renderStepsList();
        reorderBusy = true;
        try {
            await api.steps.reorder(current.id, recipeSteps.map((step) => step.id));
        } catch (error) {
            recipeSteps = previousSteps;
            renderStepsList();
            toast(error?.message || t('error.generic'), 'error');
        } finally {
            reorderBusy = false;
        }
    }

    function onStepDragEnd(event) {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        const state = dragState;
        const orderIds = [...stepsListEl.querySelectorAll('.step[data-step-id]')]
            .map((row) => row.dataset.stepId);
        cleanupStepDrag();
        dragState = null;
        if (!state.moved || orderIds.join(',') === state.startIds.join(',')) {
            renderStepsList();
            return;
        }
        applyStepOrder(orderIds, state.startOrder);
    }

    function onStepDragCancel(event) {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        cleanupStepDrag();
        dragState = null;
        renderStepsList();
    }

    function startStepDrag(event, step, row) {
        if (dragState || reorderBusy || stepEditId || recipeSteps.length < 2) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.preventDefault();
        dragState = {
            pointerId: event.pointerId,
            row,
            stepId: step.id,
            startIds: recipeSteps.map((item) => item.id),
            startOrder: [...recipeSteps],
            moved: false
        };
        row.classList.add('is-dragging');
        stepsListEl.classList.add('is-sorting');
        document.body.classList.add('is-step-dragging');
        window.addEventListener('pointermove', onStepDragMove, { passive: false });
        window.addEventListener('pointerup', onStepDragEnd);
        window.addEventListener('pointercancel', onStepDragCancel);
    }

    function buildStepRow(step, index) {
        if (stepEditId === step.id) {
            return createStepEditForm(step, index);
        }

        const done = stepDone.has(step.id);
        const checkbox = h('input', {
            type: 'checkbox',
            class: 'check check--round step__check',
            checked: done,
            'aria-label': t('detail.stepDoneAria', { n: index + 1 })
        });
        const dragHandle = h('button', {
            type: 'button',
            class: 'step__drag',
            title: t('detail.dragHint'),
            'aria-label': t('detail.dragAria', { n: index + 1 })
        }, icon('grip', 18));

        const row = h('div', {
            class: `step${done ? ' is-done' : ''}`,
            dataset: { stepId: step.id }
        },
            dragHandle,
            checkbox,
            h('span', { class: 'step__num' }, String(index + 1)),
            h('p', { class: 'step__text' }, step.description),
            h('div', { class: 'row-actions step__actions' },
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm',
                    disabled: index === 0,
                    title: t('detail.moveUp'),
                    'aria-label': t('detail.moveUp'),
                    onclick: () => moveStep(index, -1)
                }, icon('chevron-up', 16)),
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm',
                    disabled: index === recipeSteps.length - 1,
                    title: t('detail.moveDown'),
                    'aria-label': t('detail.moveDown'),
                    onclick: () => moveStep(index, 1)
                }, icon('chevron-down', 16)),
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm',
                    title: t('common.edit'),
                    'aria-label': t('detail.editStepAria', { n: index + 1 }),
                    onclick: () => {
                        stepEditId = step.id;
                        renderStepsList();
                    }
                }, icon('pencil', 16)),
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm icon-btn--danger',
                    title: t('common.delete'),
                    'aria-label': t('detail.deleteStepAria', { n: index + 1 }),
                    onclick: () => removeStep(step)
                }, icon('trash', 16))
            )
        );

        dragHandle.addEventListener('pointerdown', (event) => startStepDrag(event, step, row));
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) stepDone.add(step.id);
            else stepDone.delete(step.id);
            row.classList.toggle('is-done', checkbox.checked);
            updateProgress();
        });
        return row;
    }

    function renderStepsList() {
        if (dragState) {
            cleanupStepDrag();
            dragState = null;
        }
        stepsCountEl.textContent = tn('count.steps', recipeSteps.length);
        stepsListEl.replaceChildren();
        updateProgress();
        if (recipeSteps.length === 0) {
            stepsListEl.append(panelEmpty('chef', t('detail.noSteps'), t('detail.noStepsHint')));
            return;
        }
        recipeSteps.forEach((step, index) => stepsListEl.append(buildStepRow(step, index)));
    }

    function buildStepsPanel() {
        const panel = h('section', { class: 'panel' });
        stepsCountEl = h('p', { class: 'panel__count' });
        progressText = h('span', { class: 'steps-progress__text' });
        progressFill = h('div', { class: 'steps-progress__fill' });
        progressBar = h('div', { class: 'steps-progress', hidden: true },
            h('div', { class: 'steps-progress__top' },
                progressText,
                h('button', {
                    type: 'button',
                    class: 'link-btn steps-progress__reset',
                    onclick: () => {
                        stepDone.clear();
                        renderStepsList();
                    }
                }, t('detail.resetSteps'))
            ),
            h('div', { class: 'steps-progress__track' }, progressFill)
        );

        const head = h('div', { class: 'panel__head' },
            h('div', { class: 'panel__heading' },
                h('span', { class: 'panel__icon panel__icon--steps' }, icon('chef', 22)),
                h('div', {},
                    h('h2', { class: 'panel__title' }, t('detail.steps')),
                    stepsCountEl
                )
            )
        );

        stepsListEl = h('div', { class: 'steps-list' });

        stepFormError = h('p', { class: 'form-error', role: 'alert', hidden: true });
        stepTextarea = h('textarea', {
            class: 'textarea step-composer__input',
            rows: 3,
            maxlength: 500,
            placeholder: t('detail.stepPlaceholder'),
            'aria-label': t('detail.stepPlaceholder')
        });
        stepCounter = h('span', { class: 'step-composer__counter' }, t('detail.counter', { count: 0, max: 500 }));
        stepSubmitBtn = h('button', { type: 'submit', class: 'btn btn--primary' },
            icon('plus', 16),
            h('span', {}, t('detail.addStep'))
        );

        const composer = h('form', { class: 'step-composer', novalidate: true },
            stepTextarea,
            h('div', { class: 'step-composer__foot' },
                h('div', { class: 'step-composer__meta' },
                    h('span', { class: 'step-composer__hint' }, t('detail.stepHint')),
                    stepCounter
                ),
                stepSubmitBtn
            ),
            stepFormError
        );

        stepTextarea.addEventListener('input', () => {
            stepCounter.textContent = t('detail.counter', { count: stepTextarea.value.length, max: 500 });
            stepTextarea.classList.remove('is-invalid');
            hideError(stepFormError);
        });
        stepTextarea.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                composer.requestSubmit();
            }
        });
        composer.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideError(stepFormError);
            stepTextarea.classList.remove('is-invalid');
            const description = stepTextarea.value.trim();
            if (!description) {
                stepTextarea.classList.add('is-invalid');
                showError(stepFormError, t('detail.stepRequired'));
                stepTextarea.focus();
                return;
            }
            setButtonLoading(stepSubmitBtn, true);
            try {
                const created = await api.steps.create(current.id, description);
                recipeSteps = [...recipeSteps, created].sort((a, b) => a.orderNumber - b.orderNumber);
                stepTextarea.value = '';
                stepCounter.textContent = t('detail.counter', { count: 0, max: 500 });
                renderStepsList();
                stepTextarea.focus();
            } catch (error) {
                showError(stepFormError, error?.message || t('error.generic'));
            } finally {
                setButtonLoading(stepSubmitBtn, false);
            }
        });

        panel.append(head, progressBar, stepsListEl, composer);
        return panel;
    }

    /* ------------------------------ Mount ------------------------------- */

    titleSection = h('header', { class: 'detail__header' });
    const topBar = h('div', { class: 'detail__top' },
        h('a', { class: 'back-link', href: '#/recipes' },
            icon('arrow-left', 18),
            h('span', {}, t('detail.back'))
        ),
        h('button', {
            type: 'button',
            class: 'btn btn--danger-ghost btn--sm',
            onclick: deleteCurrentRecipe
        }, icon('trash', 16), h('span', {}, t('detail.delete')))
    );

    const ingredientsPanel = buildIngredientsPanel();
    const stepsPanel = buildStepsPanel();

    view.replaceChildren(h('div', { class: 'detail' },
        topBar,
        titleSection,
        h('div', { class: 'detail-grid' }, ingredientsPanel, stepsPanel)
    ));

    renderTitleSection();
    refreshIngredientOptions();
    renderIngredientList();
    renderStepsList();
}

/* -------------------------------------------------------------------------- */
/* Tags & ingredients catalogs                                                */
/* -------------------------------------------------------------------------- */

async function renderCatalogView(view, seq, kind) {
    renderLoading(view);
    const itemsRaw = await api[kind].listAll();
    if (!isCurrent(seq)) return;

    let items = [...itemsRaw].sort(byTitle);
    let query = '';
    const countKey = kind === 'tags' ? 'count.tags' : 'count.ingredients';
    const maxLength = kind === 'tags' ? 150 : 200;
    const createdToast = kind === 'tags' ? 'toast.tagCreated' : 'toast.ingredientCreated';
    const updatedToast = kind === 'tags' ? 'toast.tagUpdated' : 'toast.ingredientUpdated';
    const deletedToast = kind === 'tags' ? 'toast.tagDeleted' : 'toast.ingredientDeleted';

    let searchInput = null;
    let clearBtn = null;
    let resultsInfo = null;
    let grid = null;

    function openCreateItem() {
        promptDialog({
            title: t(`${kind}.new`),
            label: t(`${kind}.nameLabel`),
            placeholder: t(`${kind}.namePlaceholder`),
            submitText: t('common.create'),
            maxLength,
            requiredMessage: t('error.fieldRequired'),
            onSubmit: async (title) => {
                const created = await api[kind].create(title);
                items = [...items, created].sort(byTitle);
                if (kind === 'tags') recipeTagsCache.clear();
                toast(t(createdToast), 'success');
                renderContent();
                return created;
            }
        });
    }

    function openEditItem(item) {
        promptDialog({
            title: t(`${kind}.renameTitle`),
            label: t(`${kind}.nameLabel`),
            value: item.title,
            submitText: t('common.save'),
            maxLength,
            requiredMessage: t('error.fieldRequired'),
            onSubmit: async (title) => {
                const updated = await api[kind].update(item.id, title);
                items = items.map((entry) => entry.id === item.id ? updated : entry).sort(byTitle);
                if (kind === 'tags') recipeTagsCache.clear();
                toast(t(updatedToast), 'success');
                renderContent();
                return updated;
            }
        });
    }

    async function deleteItem(item) {
        const confirmed = await confirmDialog({
            title: t(`${kind}.deleteTitle`),
            message: t(`${kind}.deleteMessage`, { title: item.title }),
            confirmText: t('common.delete')
        });
        if (!confirmed) return;
        try {
            await api[kind].remove(item.id);
            items = items.filter((entry) => entry.id !== item.id);
            if (kind === 'tags') recipeTagsCache.clear();
            toast(t(deletedToast), 'success');
            renderContent();
        } catch (error) {
            toast(error?.message || t('error.generic'), 'error');
        }
    }

    function buildCatalogCard(item) {
        return h('article', { class: 'catalog-card' },
            h('span', { class: `catalog-card__icon catalog-card__icon--${kind}` },
                icon(kind === 'tags' ? 'tag' : 'leaf', 21)
            ),
            h('div', { class: 'catalog-card__body' },
                h('h2', { class: 'catalog-card__title' }, item.title)
            ),
            h('div', { class: 'catalog-card__actions' },
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm',
                    title: t('common.edit'),
                    'aria-label': t(`${kind}.editAria`, { title: item.title }),
                    onclick: () => openEditItem(item)
                }, icon('pencil', 16)),
                h('button', {
                    type: 'button',
                    class: 'icon-btn icon-btn--sm icon-btn--danger',
                    title: t('common.delete'),
                    'aria-label': t(`${kind}.deleteAria`, { title: item.title }),
                    onclick: () => deleteItem(item)
                }, icon('trash', 16))
            )
        );
    }

    function applyCatalogFilter() {
        const q = query.trim().toLowerCase();
        const filtered = items.filter((item) => item.title.toLowerCase().includes(q));
        resultsInfo.hidden = !q;
        if (q) resultsInfo.textContent = t('catalog.found', { count: filtered.length, total: items.length });
        grid.replaceChildren();
        if (filtered.length === 0) {
            grid.append(h('div', { class: 'grid-empty' },
                buildState({
                    iconName: 'search',
                    title: t('catalog.noResultsTitle'),
                    text: t('catalog.noResultsText'),
                    action: h('button', {
                        type: 'button',
                        class: 'btn btn--secondary',
                        onclick: () => {
                            query = '';
                            searchInput.value = '';
                            clearBtn.hidden = true;
                            searchInput.focus();
                            applyCatalogFilter();
                        }
                    }, t('catalog.resetSearch'))
                })
            ));
            return;
        }
        const fragment = document.createDocumentFragment();
        filtered.forEach((item, index) => {
            const card = buildCatalogCard(item);
            card.style.setProperty('--i', String(index));
            fragment.append(card);
        });
        grid.append(fragment);
    }

    function renderContent() {
        view.replaceChildren();
        const countBadge = h('span', { class: 'count-badge' }, tn(countKey, items.length));
        const addBtn = h('button', { type: 'button', class: 'btn btn--primary', onclick: openCreateItem },
            icon('plus', 18),
            h('span', {}, t(`${kind}.new`))
        );
        const header = h('header', { class: 'page-header' },
            h('div', { class: 'page-header__main' },
                h('p', { class: 'eyebrow' }, t(`${kind}.eyebrow`)),
                h('div', { class: 'page-header__title-row' },
                    h('h1', { class: 'page-title' }, t(`${kind}.title`)),
                    countBadge
                ),
                h('p', { class: 'page-subtitle' }, t(`${kind}.subtitle`))
            ),
            h('div', { class: 'page-header__actions' }, addBtn)
        );

        if (items.length === 0) {
            const emptyAction = h('button', { type: 'button', class: 'btn btn--primary', onclick: openCreateItem },
                icon('plus', 18),
                h('span', {}, t(`${kind}.new`))
            );
            view.append(header,
                h('div', { class: 'surface surface--state' },
                    buildState({
                        iconName: kind === 'tags' ? 'tag' : 'leaf',
                        title: t(`${kind}.emptyTitle`),
                        text: t(`${kind}.emptyText`),
                        action: emptyAction
                    })
                )
            );
            return;
        }

        searchInput = h('input', {
            class: 'input search-input',
            type: 'search',
            placeholder: t(`${kind}.searchPlaceholder`),
            'aria-label': t(`${kind}.searchPlaceholder`),
            value: query,
            autocomplete: 'off'
        });
        clearBtn = h('button', {
            type: 'button',
            class: 'search-clear',
            'aria-label': t('recipes.clearSearch'),
            title: t('recipes.clearSearch'),
            hidden: !query,
            onclick: () => {
                query = '';
                searchInput.value = '';
                clearBtn.hidden = true;
                searchInput.focus();
                applyCatalogFilter();
            }
        }, icon('x', 16));
        searchInput.addEventListener('input', () => {
            query = searchInput.value;
            clearBtn.hidden = !query;
            applyCatalogFilter();
        });
        const searchBox = h('div', { class: 'search-box' },
            icon('search', 18, 'search-box__icon'),
            searchInput,
            clearBtn
        );
        const toolbar = h('div', { class: 'toolbar toolbar--simple' }, searchBox);
        resultsInfo = h('div', { class: 'results-info', hidden: true });
        grid = h('div', { class: 'catalog-grid' });

        view.append(header, toolbar, resultsInfo, grid);
        applyCatalogFilter();
    }

    renderContent();
}

/* -------------------------------------------------------------------------- */
/* Start                                                                      */
/* -------------------------------------------------------------------------- */

if (!document.documentElement.dataset.theme) {
    document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    let stored = null;
    try {
        stored = localStorage.getItem(THEME_STORAGE);
    } catch {
        // ignore
    }
    if (stored !== 'light' && stored !== 'dark') {
        applyTheme(event.matches ? 'dark' : 'light', false);
    }
});
updateThemeControls();

boot();

import { t } from './i18n.js';

const BASE = '/api/v1';

export class ApiError extends Error {
    constructor(status, message, detail = '', payload = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.detail = detail;
        this.payload = payload;
    }
}

function errorMessageFor(status, data, path) {
    const detail = data && typeof data === 'object'
        ? (data.detail || data.title || data.message || '')
        : (typeof data === 'string' ? data : '');

    if (path.endsWith('/auth/login') && status === 401) return t('error.invalidCredentials');
    if (/Invalid username or password/i.test(detail)) return t('error.invalidCredentials');
    if (/User with username .* already exists/i.test(detail)) return t('error.userExists');
    if (/Recipe with title .* already exists/i.test(detail)) return t('error.recipeExists');
    if (/Ingredient with title .* already exists/i.test(detail)) return t('error.ingredientExists');
    if (/Recipe tag with title .* already exists/i.test(detail)) return t('error.tagExists');
    if (/Ingredient with id .* is used/i.test(detail)) return t('error.ingredientInUse');
    if (/Recipe tag with id .* is used/i.test(detail)) return t('error.tagInUse');
    if (/maximum amount of tags/i.test(detail)) return t('error.tooManyTags');
    if (/Recipe ingredient that belongs .* already exists/i.test(detail)) return t('error.recipeIngredientExists');
    if (/Recipe with id .* was not found/i.test(detail)) return t('error.recipeNotFound');
    if (/Ingredient with id .* was not found/i.test(detail)) return t('error.ingredientNotFound');
    if (/Recipe tag with id .* was not found/i.test(detail)) return t('error.tagNotFound');
    if (/Recipe step with id .* was not found/i.test(detail)) return t('error.stepNotFound');
    if (/Recipe ingredient with id .* was not found/i.test(detail)) return t('error.recipeIngredientNotFound');
    if (/Recipe step order .* must contain/i.test(detail)) return t('error.invalidStepOrder');

    if (status === 400) return t('error.badRequest');
    if (status === 401) return t('error.unauthorized');
    if (status === 403) return t('error.forbidden');
    if (status === 404) return t('error.notFound');
    if (status === 409) return t('error.conflict');
    if (status >= 500) return t('error.server');
    return detail || t('error.generic');
}

async function request(path, { method = 'GET', body } = {}) {
    const options = {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json'
        }
    };
    if (body !== undefined) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(BASE + path, options);
    } catch {
        throw new ApiError(0, t('error.network'));
    }

    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        const message = errorMessageFor(response.status, data, path);
        const detail = data && typeof data === 'object' ? (data.detail || data.title || '') : '';
        if (response.status === 401 && !path.startsWith('/auth/')) {
            window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        }
        throw new ApiError(response.status, message, detail, data);
    }

    return data;
}

async function fetchAllPages(path, sort) {
    const size = 200;
    const items = [];
    let page = 0;

    while (page < 100) {
        const params = new URLSearchParams({
            page: String(page),
            size: String(size),
            sort
        });
        const data = await request(`${path}?${params.toString()}`);

        if (Array.isArray(data)) return data;

        const content = Array.isArray(data?.content) ? data.content : [];
        items.push(...content);

        const totalPages = typeof data?.totalPages === 'number'
            ? data.totalPages
            : (typeof data?.page?.totalPages === 'number' ? data.page.totalPages : null);

        if (totalPages !== null) {
            if (page + 1 >= totalPages) break;
        } else {
            if (data?.last === true || content.length < size) break;
            if (data && data.last === false) {
                // keep loading
            } else {
                break;
            }
        }

        if (content.length === 0) break;
        page += 1;
    }

    return items;
}

const recipePath = (recipeId) => `/recipes/${encodeURIComponent(recipeId)}`;

export const api = {
    auth: {
        me: () => request('/auth/me'),
        login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
        register: (username, password) => request('/auth/register', { method: 'POST', body: { username, password } }),
        logout: () => request('/auth/logout', { method: 'POST' })
    },
    recipes: {
        listAll: () => fetchAllPages('/recipes', 'createdAt,desc'),
        get: (id) => request(recipePath(id)),
        create: (title) => request('/recipes', { method: 'POST', body: { title } }),
        update: (id, title) => request(recipePath(id), { method: 'PUT', body: { title } }),
        remove: (id) => request(recipePath(id), { method: 'DELETE' }),
        tags: (recipeId) => request(`${recipePath(recipeId)}/tags`),
        addTag: (recipeId, tagId) => request(`${recipePath(recipeId)}/tags/${encodeURIComponent(tagId)}`, { method: 'POST' }),
        removeTag: (recipeId, tagId) => request(`${recipePath(recipeId)}/tags/${encodeURIComponent(tagId)}`, { method: 'DELETE' })
    },
    ingredients: {
        listAll: () => fetchAllPages('/ingredients', 'title,asc'),
        get: (id) => request(`/ingredients/${encodeURIComponent(id)}`),
        create: (title) => request('/ingredients', { method: 'POST', body: { title } }),
        update: (id, title) => request(`/ingredients/${encodeURIComponent(id)}`, { method: 'PUT', body: { title } }),
        remove: (id) => request(`/ingredients/${encodeURIComponent(id)}`, { method: 'DELETE' })
    },
    tags: {
        listAll: () => fetchAllPages('/recipe-tags', 'title,asc'),
        get: (id) => request(`/recipe-tags/${encodeURIComponent(id)}`),
        create: (title) => request('/recipe-tags', { method: 'POST', body: { title } }),
        update: (id, title) => request(`/recipe-tags/${encodeURIComponent(id)}`, { method: 'PUT', body: { title } }),
        remove: (id) => request(`/recipe-tags/${encodeURIComponent(id)}`, { method: 'DELETE' })
    },
    recipeIngredients: {
        list: (recipeId) => request(`${recipePath(recipeId)}/ingredients`),
        create: (recipeId, payload) => request(`${recipePath(recipeId)}/ingredients`, { method: 'POST', body: payload }),
        update: (recipeId, id, payload) => request(`${recipePath(recipeId)}/ingredients/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
        remove: (recipeId, id) => request(`${recipePath(recipeId)}/ingredients/${encodeURIComponent(id)}`, { method: 'DELETE' })
    },
    steps: {
        list: (recipeId) => request(`${recipePath(recipeId)}/steps`),
        create: (recipeId, description) => request(`${recipePath(recipeId)}/steps`, { method: 'POST', body: { description } }),
        update: (recipeId, id, description) => request(`${recipePath(recipeId)}/steps/${encodeURIComponent(id)}`, { method: 'PUT', body: { description } }),
        remove: (recipeId, id) => request(`${recipePath(recipeId)}/steps/${encodeURIComponent(id)}`, { method: 'DELETE' }),
        reorder: (recipeId, stepIds) => request(`${recipePath(recipeId)}/steps/order`, { method: 'PUT', body: { stepIds } })
    }
};

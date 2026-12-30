const dict = {
    'app.name': 'Kochbuch',
    'app.tagline': 'книга рецептов',

    'nav.recipes': 'Рецепты',
    'nav.tags': 'Теги',
    'nav.ingredients': 'Ингредиенты',
    'nav.primary': 'Основная навигация',

    'common.loading': 'Загрузка…',
    'common.save': 'Сохранить',
    'common.cancel': 'Отмена',
    'common.create': 'Создать',
    'common.delete': 'Удалить',
    'common.edit': 'Редактировать',
    'common.close': 'Закрыть',
    'common.done': 'Готово',
    'common.retry': 'Повторить',

    'theme.toggle': 'Переключить тему',

    'auth.loginTab': 'Вход',
    'auth.registerTab': 'Регистрация',
    'auth.login.title': 'С возвращением!',
    'auth.login.subtitle': 'Войдите, чтобы открыть свою книгу рецептов.',
    'auth.register.title': 'Создать аккаунт',
    'auth.register.subtitle': 'Пара секунд — и ваша книга рецептов готова.',
    'auth.username': 'Имя пользователя',
    'auth.usernamePlaceholder': 'Например, anna',
    'auth.usernameHint': 'От 3 до 50 символов',
    'auth.password': 'Пароль',
    'auth.passwordPlaceholder': 'Не меньше 8 символов',
    'auth.passwordHint': 'Не меньше 8 символов',
    'auth.confirmPassword': 'Повторите пароль',
    'auth.confirmPasswordPlaceholder': 'Ещё раз',
    'auth.showPassword': 'Показать пароль',
    'auth.hidePassword': 'Скрыть пароль',
    'auth.login.submit': 'Войти',
    'auth.register.submit': 'Создать аккаунт',
    'auth.login.noAccount': 'Ещё нет аккаунта?',
    'auth.login.goRegister': 'Зарегистрироваться',
    'auth.register.hasAccount': 'Уже есть аккаунт?',
    'auth.register.goLogin': 'Войти',
    'auth.validation.usernameRequired': 'Введите имя пользователя',
    'auth.validation.usernameLength': 'Имя пользователя должно быть от 3 до 50 символов',
    'auth.validation.passwordRequired': 'Введите пароль',
    'auth.validation.passwordLength': 'Пароль должен быть не меньше 8 символов',
    'auth.validation.passwordTooLong': 'Пароль слишком длинный',
    'auth.validation.confirmRequired': 'Повторите пароль',
    'auth.validation.passwordMismatch': 'Пароли не совпадают',
    'auth.welcome': 'Добро пожаловать, {username}!',
    'auth.logout': 'Выйти из аккаунта',
    'auth.foot': '© {year} Kochbuch · ваши рецепты под рукой',
    'toast.loggedOut': 'Вы вышли из аккаунта',

    'recipes.eyebrow': 'Коллекция',
    'recipes.title': 'Рецепты',
    'recipes.subtitle': 'Все любимые блюда собраны здесь.',
    'recipes.new': 'Новый рецепт',
    'recipes.nameLabel': 'Название рецепта',
    'recipes.namePlaceholder': 'Например, домашний борщ',
    'recipes.searchPlaceholder': 'Поиск по названию или тегу…',
    'recipes.clearSearch': 'Очистить поиск',
    'recipes.sortLabel': 'Сортировка',
    'recipes.sort.created': 'Сначала новые',
    'recipes.sort.updated': 'Недавно изменённые',
    'recipes.sort.title': 'По названию А–Я',
    'recipes.filterByTags': 'Фильтр по тегам',
    'recipes.updated': 'Изменён {date}',
    'recipes.found': 'Показано {count} из {total}',
    'recipes.resetFilters': 'Сбросить фильтры',
    'recipes.emptyTitle': 'Здесь пока пусто',
    'recipes.emptyText': 'Создайте первый рецепт — он появится в вашей книге.',
    'recipes.emptyAction': 'Создать рецепт',
    'recipes.noResultsTitle': 'Ничего не найдено',
    'recipes.noResultsText': 'Попробуйте изменить запрос или сбросить фильтры.',
    'recipes.deleteTitle': 'Удалить рецепт?',
    'recipes.deleteMessage': 'Рецепт «{title}» и все его ингредиенты и шаги будут удалены безвозвратно.',
    'recipes.open': 'Открыть рецепт «{title}»',
    'toast.recipeCreated': 'Рецепт создан',
    'toast.recipeDeleted': 'Рецепт удалён',

    'detail.back': 'Все рецепты',
    'detail.delete': 'Удалить',
    'detail.created': 'Создан {date}',
    'detail.updated': 'Изменён {date}',
    'detail.renameTitle': 'Переименовать рецепт',
    'detail.nameLabel': 'Название рецепта',
    'detail.addTag': 'Добавить тег',
    'detail.removeTag': 'Убрать тег «{title}»',
    'detail.tagsLimit': 'Максимум {max} тегов',
    'detail.addTagTitle': 'Теги рецепта',
    'detail.tagPickerHint': 'Выберите теги или создайте новый. На рецепте может быть до {max} тегов.',
    'detail.tagSearchPlaceholder': 'Найти тег…',
    'detail.newTagPlaceholder': 'Новый тег',
    'detail.createAndAddTag': 'Создать и добавить',
    'detail.tagPickerEmpty': 'Подходящих тегов нет',
    'detail.allTagsAdded': 'Все теги уже добавлены',
    'detail.noTagsAvailable': 'Тегов пока нет — создайте первый выше.',
    'detail.maxTagsReached': 'Достигнут лимит тегов для рецепта',
    'detail.tagsCount': '{count} из {max}',
    'detail.ingredients': 'Ингредиенты',
    'detail.newIngredient': 'Новый',
    'detail.newIngredientTitle': 'Новый ингредиент',
    'detail.newIngredientLabel': 'Название ингредиента',
    'detail.newIngredientPlaceholder': 'Например, картофель',
    'detail.ingredientPlaceholder': 'Выберите ингредиент',
    'detail.allIngredientsUsed': 'Все уже добавлены',
    'detail.noIngredientsCatalog': 'Добавьте ингредиент',
    'detail.amountPlaceholder': 'Кол-во',
    'detail.amountLabel': 'Количество',
    'detail.unitLabel': 'Единица измерения',
    'detail.addIngredient': 'Добавить',
    'detail.noIngredients': 'В рецепте пока нет ингредиентов.',
    'detail.noIngredientsHint': 'Добавьте первый ингредиент с количеством и единицей измерения — он появится в списке.',
    'detail.ingredientDoneAria': 'Отметить «{title}»',
    'detail.removeIngredientAria': 'Удалить «{title}» из рецепта',
    'detail.editIngredientAria': 'Изменить количество «{title}»',
    'detail.quantityInvalid': 'Укажите количество больше нуля (до 3 знаков после запятой).',
    'detail.ingredientRequired': 'Выберите ингредиент.',
    'detail.amountRequired': 'Укажите количество.',
    'detail.steps': 'Приготовление',
    'detail.noSteps': 'Как приготовить это блюдо?',
    'detail.noStepsHint': 'Опишите первый шаг в поле ниже — шаги можно менять местами.',
    'detail.stepPlaceholder': 'Опишите следующий шаг…',
    'detail.stepHint': 'Ctrl + Enter — добавить',
    'detail.addStep': 'Добавить шаг',
    'detail.stepRequired': 'Опишите шаг.',
    'detail.stepDoneAria': 'Отметить шаг {n} выполненным',
    'detail.moveUp': 'Переместить шаг выше',
    'detail.moveDown': 'Переместить шаг ниже',
    'detail.dragHint': 'Перетащите, чтобы изменить порядок',
    'detail.dragAria': 'Перетащить шаг {n}',
    'detail.editStepAria': 'Редактировать шаг {n}',
    'detail.deleteStepAria': 'Удалить шаг {n}',
    'detail.progress': 'Выполнено {done} из {total}',
    'detail.resetSteps': 'Сбросить',
    'detail.counter': '{count} / {max}',
    'detail.notFoundTitle': 'Рецепт не найден',
    'detail.notFoundText': 'Возможно, он был удалён или ссылка устарела.',
    'detail.backToRecipes': 'К рецептам',

    'tags.eyebrow': 'Каталог',
    'tags.title': 'Теги',
    'tags.subtitle': 'Группируйте рецепты по поводу, кухне или настроению.',
    'tags.new': 'Новый тег',
    'tags.renameTitle': 'Переименовать тег',
    'tags.nameLabel': 'Название тега',
    'tags.namePlaceholder': 'Например, завтрак',
    'tags.searchPlaceholder': 'Поиск тегов…',
    'tags.emptyTitle': 'Тегов пока нет',
    'tags.emptyText': 'Создайте теги вроде «завтрак» или «праздничный стол» и добавляйте их к рецептам.',
    'tags.deleteTitle': 'Удалить тег?',
    'tags.deleteMessage': 'Тег «{title}» будет удалён. Это возможно, только если он не используется в рецептах.',
    'tags.editAria': 'Редактировать тег «{title}»',
    'tags.deleteAria': 'Удалить тег «{title}»',
    'toast.tagCreated': 'Тег создан',
    'toast.tagUpdated': 'Тег переименован',
    'toast.tagDeleted': 'Тег удалён',
    'toast.tagAdded': 'Тег добавлен',
    'toast.tagRemoved': 'Тег убран',

    'ingredients.eyebrow': 'Кладовка',
    'ingredients.title': 'Ингредиенты',
    'ingredients.subtitle': 'Справочник продуктов, которые вы используете в рецептах.',
    'ingredients.new': 'Новый ингредиент',
    'ingredients.renameTitle': 'Переименовать ингредиент',
    'ingredients.nameLabel': 'Название ингредиента',
    'ingredients.namePlaceholder': 'Например, картофель',
    'ingredients.searchPlaceholder': 'Поиск ингредиентов…',
    'ingredients.emptyTitle': 'Ингредиентов пока нет',
    'ingredients.emptyText': 'Добавьте продукты, которые используете чаще всего: картофель, яйца, молоко…',
    'ingredients.deleteTitle': 'Удалить ингредиент?',
    'ingredients.deleteMessage': 'Ингредиент «{title}» будет удалён. Это возможно, только если он не используется в рецептах.',
    'ingredients.editAria': 'Редактировать ингредиент «{title}»',
    'ingredients.deleteAria': 'Удалить ингредиент «{title}»',
    'toast.ingredientCreated': 'Ингредиент создан',
    'toast.ingredientUpdated': 'Ингредиент переименован',
    'toast.ingredientDeleted': 'Ингредиент удалён',
    'toast.ingredientRemoved': 'Ингредиент убран из рецепта',
    'toast.ingredientUpdatedInRecipe': 'Количество обновлено',
    'toast.stepRemoved': 'Шаг удалён',
    'toast.stepUpdated': 'Шаг сохранён',

    'catalog.found': 'Найдено {count} из {total}',
    'catalog.noResultsTitle': 'Ничего не найдено',
    'catalog.noResultsText': 'Попробуйте изменить запрос.',
    'catalog.resetSearch': 'Сбросить поиск',

    'count.recipes': { one: '{n} рецепт', few: '{n} рецепта', many: '{n} рецептов' },
    'count.tags': { one: '{n} тег', few: '{n} тега', many: '{n} тегов' },
    'count.ingredients': { one: '{n} ингредиент', few: '{n} ингредиента', many: '{n} ингредиентов' },
    'count.steps': { one: '{n} шаг', few: '{n} шага', many: '{n} шагов' },

    'unit.GRAM': 'г',
    'unit.KILOGRAM': 'кг',
    'unit.MILLILITER': 'мл',
    'unit.LITER': 'л',
    'unit.TEASPOON': 'ч. л.',
    'unit.TABLESPOON': 'ст. л.',
    'unit.CUP': 'стакан',
    'unit.PIECE': 'шт.',
    'unit.PINCH': 'щепотка',
    'unit.CLOVE': 'зубчик',
    'unit.DROP': 'капля',
    'unit.SLICE': 'ломтик',
    'unit.BUNCH': 'пучок',
    'unit.PACKAGE': 'упаковка',

    'error.network': 'Не удалось связаться с сервером. Проверьте подключение.',
    'error.generic': 'Что-то пошло не так. Попробуйте ещё раз.',
    'error.fieldRequired': 'Заполните это поле.',
    'error.tooLong': 'Слишком длинный текст — максимум {max} символов.',
    'error.badRequest': 'Проверьте введённые данные.',
    'error.unauthorized': 'Требуется вход в аккаунт.',
    'error.sessionExpired': 'Сессия истекла — войдите снова.',
    'error.forbidden': 'Недостаточно прав для этого действия.',
    'error.notFound': 'Запись не найдена — возможно, она была удалена.',
    'error.conflict': 'Такая запись уже существует.',
    'error.server': 'Ошибка сервера. Попробуйте ещё раз чуть позже.',
    'error.invalidCredentials': 'Неверное имя пользователя или пароль.',
    'error.userExists': 'Пользователь с таким именем уже существует.',
    'error.recipeExists': 'Рецепт с таким названием уже существует.',
    'error.ingredientExists': 'Ингредиент с таким названием уже существует.',
    'error.tagExists': 'Тег с таким названием уже существует.',
    'error.ingredientInUse': 'Ингредиент используется в рецептах. Сначала удалите его из рецептов.',
    'error.tagInUse': 'Тег используется в рецептах. Сначала снимите его с рецептов.',
    'error.tooManyTags': 'У рецепта может быть не больше 5 тегов.',
    'error.recipeIngredientExists': 'Этот ингредиент уже есть в рецепте.',
    'error.recipeNotFound': 'Рецепт не найден — возможно, он был удалён.',
    'error.ingredientNotFound': 'Ингредиент не найден — возможно, он был удалён.',
    'error.tagNotFound': 'Тег не найден — возможно, он был удалён.',
    'error.stepNotFound': 'Шаг не найден — возможно, он был удалён.',
    'error.invalidStepOrder': 'Не удалось изменить порядок шагов. Обновите страницу.',
    'error.recipeIngredientNotFound': 'Ингредиент не найден в рецепте. Обновите страницу.'
};

function interpolate(template, vars) {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, key) =>
        Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
    );
}

export function t(key, vars) {
    const value = dict[key] ?? key;
    if (typeof value !== 'string') return key;
    return interpolate(value, vars);
}

export function tn(key, n) {
    const forms = dict[key];
    if (!forms) return String(n);
    const mod10 = n % 10;
    const mod100 = n % 100;
    let form;
    if (mod10 === 1 && mod100 !== 11) form = forms.one;
    else if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) form = forms.few;
    else form = forms.many;
    return interpolate(form, { n });
}

export function formatDate(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(date);
}

export function formatNumber(value, maxFractionDigits = 3) {
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num)) return String(value ?? '');
    return new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: maxFractionDigits,
        useGrouping: false
    }).format(num);
}

export function unitLabel(unit) {
    return t(`unit.${unit}`);
}

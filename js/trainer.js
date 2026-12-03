
/* =====================================================
   PROTOCOLX TRAINING
   Trainer Dashboard Module
   Design System: AMETHYST v2.0
   Application: v0.4.0
   Step: 3.4.3.2.9
   ===================================================== */


/* MODULE IMPORTS */

import {
    isAuthenticated,
    getCurrentUser,
    getCurrentRole,
    USER_ROLES
} from "./auth.js";

import {
    TRAINER_ROUTES,
    canAccessRoute
} from "./router.js";

import { createIcon } from "./icons.js";


/* TRAINER ACCESS */

export function hasTrainerAccess() {

    return (
        isAuthenticated() &&
        getCurrentRole() === USER_ROLES.TRAINER
    );
}


/* SAFE DOM ELEMENT CREATION */

function createElement(
    tag,
    className = "",
    text = ""
) {

    const element =
        document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = String(text);
    }

    return element;
}


/* PAGE HEADER */

function createPageHeader(
    title,
    description = ""
) {

    const header = createElement(
        "header",
        "page-header"
    );

    const content = createElement(
        "div",
        "stack"
    );

    content.append(
        createElement(
            "h1",
            "card-title",
            title
        )
    );

    if (description) {

        content.append(
            createElement(
                "p",
                "card-description",
                description
            )
        );
    }

    header.append(content);

    return header;
}


/* STATISTIC CARD */

function createStatCard(
    label,
    iconName,
    value = "—"
) {

    const card = createElement(
        "article",
        "card stat-card ui-metric"
    );

    card.append(
        createElement(
            "div",
            "stat-value",
            value
        ),

        createElement(
            "div",
            "stat-label",
            label
        )
    );

    return card;
}


/* EMPTY STATE */

function createEmptyState(
    title,
    description,
    iconName
) {

    const card = createElement(
        "section",
        "card empty-state stack"
    );

    card.append(
        createIcon(iconName),

        createElement(
            "h2",
            "empty-state-title",
            title
        ),

        createElement(
            "p",
            "card-description",
            description
        )
    );

    return card;
}


/* DISABLED DEVELOPMENT BUTTON */

function createDevelopmentButton(text) {

    const button = createElement(
        "button",
        "btn btn-primary btn-block",
        text
    );

    button.type = "button";
    button.disabled = true;

    button.title =
        "Функция пока не подключена";

    return button;
}


/* PROFILE INFORMATION */

function createProfileRow(label, value) {

    const row = createElement(
        "div",
        "page-header"
    );

    row.append(
        createElement(
            "span",
            "text-muted",
            label
        ),

        createElement(
            "span",
            "",
            value
        )
    );

    return row;
}


function createAthletesIdentity() {
    const card = createElement("section", "card stack trainer-identity bento-span-2");
    const row = createElement("div", "identity-row");
    const avatar = createElement("div", "identity-avatar");
    avatar.setAttribute("aria-hidden", "true");
    const content = createElement("div", "identity-details");
    const symbol = createElement("img", "identity-symbol");
    symbol.src = new URL("../assets/icons/bonsai.svg", import.meta.url).href;
    symbol.alt = "";
    content.append(
        createElement("h2", "identity-label", "МОИ АТЛЕТЫ"),
        symbol,
        createElement("p", "identity-name", "—"),
        createElement("p", "identity-status", "Данные не подключены")
    );
    row.append(avatar, content);
    card.append(row, createDevelopmentButton("Мои атлеты"));
    return card;
}

/* TRAINER HOME PAGE */

function renderTrainerHome(user) {

    const page = createElement("section", "page-content");

    const brand = createElement("div", "brand");
    const logo = createElement("img", "brand-logo");
    logo.src = new URL(
        "../assets/images/protocolx-logo-glow.svg",
        import.meta.url
    ).href;
    logo.alt = "ProtocolX Training";
    logo.width = 1123;
    logo.height = 255;
    brand.append(logo);

    const name = user.first_name.trim();
    const greeting = name
        ? `Добро пожаловать, ${name}!`
        : "Добро пожаловать!";

    const statistics = createElement("div", "bento-grid");
    const athletes = createAthletesIdentity();

    const exercises = createStatCard("Мои упражнения", "exercises");
    const shortcut = createDevelopmentButton("Открыть упражнения");
    shortcut.className = "btn btn-secondary btn-block";
    const exerciseActions = createElement("section", "card stack bento-span-2");
    exerciseActions.append(shortcut);

    statistics.append(
        athletes,
        createStatCard("Программы", "programs"),
        createStatCard("Тренировки", "training"),
        exercises,
        createStatCard("Активность", "activity"),
        exerciseActions
    );

    page.append(
        brand,
        createPageHeader("Кабинет тренера", greeting),
        statistics,
        createEmptyState(
            "Последняя активность",
            "Данные пока не подключены.",
            "calendar"
        )
    );

    return page;
}


/* TRAINER ATHLETES PAGE */

function renderTrainerAthletes() {

    const page = createElement("section", "page-content");

    const summary = createElement("div", "bento-grid");
    summary.append(
        createStatCard("Все атлеты", "users"),
        createStatCard("Активные атлеты", "activity")
    );

    const invite = createElement("section", "card card-accent stack");
    invite.append(
        createElement("h2", "card-title", "Приглашение атлета"),
        createElement("p", "card-description",
            "Приглашения будут доступны после подключения сервиса."),
        createDevelopmentButton("Пригласить атлета")
    );

    const directory = createElement("section", "card stack");
    directory.append(
        createElement("h2", "card-title", "Список атлетов"),
        createElement("p", "card-description",
            "Поиск и фильтрация станут доступны после загрузки данных.")
    );

    const controls = createElement("div", "bento-grid");
    const search = createDevelopmentButton("Поиск");
    search.className = "btn btn-secondary btn-block";
    const filter = createDevelopmentButton("Статус");
    filter.className = "btn btn-secondary btn-block";
    controls.append(search, filter);
    directory.append(controls);

    page.append(
        createPageHeader("Мои атлеты", "Управление подопечными"),
        summary,
        invite,
        directory,
        createEmptyState(
            "Данные недоступны",
            "Список атлетов пока не подключён. Количество подопечных неизвестно.",
            "users"
        )
    );

    return page;
}


/* TRAINER PROGRAMS PAGE */

function renderTrainerPrograms() {

    const page = createElement("section", "page-content");

    const programs = createElement("section", "card card-accent stack");
    programs.append(
        createIcon("programs"),
        createElement("h2", "card-title", "Мои программы"),
        createElement("div", "stat-value", "—"),
        createElement("p", "card-description",
            "Данные программ пока не подключены. Редактор: Quick Mode по умолчанию, Advanced Mode по запросу."),
        createDevelopmentButton("Создать программу")
    );

    const exercises = createElement("section", "card stack");
    exercises.append(
        createIcon("exercises"),
        createElement("h2", "card-title", "Мои упражнения"),
        createElement("div", "stat-value", "—"),
        createElement("p", "card-description",
            "Персональная библиотека тренера. Данные пока не подключены."),
        createDevelopmentButton("Создать упражнение")
    );

    const variant = createDevelopmentButton("Создать вариант упражнения");
    variant.className = "btn btn-secondary btn-block";
    const controls = createElement("div", "bento-grid");
    const search = createDevelopmentButton("Поиск");
    search.className = "btn btn-secondary btn-block";
    const archive = createDevelopmentButton("Архив");
    archive.className = "btn btn-secondary btn-block";
    controls.append(search, archive);
    exercises.append(variant, controls);

    const catalog = createElement("section", "card stack");
    const openCatalog = createDevelopmentButton("Открыть справочник");
    openCatalog.className = "btn btn-secondary btn-block";
    catalog.append(
        createIcon("anatomy"),
        createElement("h2", "card-title", "Общий справочник"),
        createElement("p", "card-description",
            "Упражнения, анатомия и техника выполнения. Справочник пока не подключён."),
        openCatalog
    );

    page.append(
        createPageHeader("Программы", "Управление тренировочным процессом"),
        programs,
        exercises,
        catalog
    );

    return page;
}


/* TRAINER PROFILE PAGE */

function renderTrainerProfile(user) {

    const page = createElement("section", "page-content");

    const fullName = [user.first_name, user.last_name]
        .map(value => value.trim())
        .filter(Boolean)
        .join(" ");

    const profileCard = createElement("article", "card card-accent stack");
    profileCard.append(
        createIcon("user"),
        createElement("h2", "card-title", fullName || "Аккаунт тренера"),
        createProfileRow("Роль", "Тренер"),
        createProfileRow("Статус", user.status === "active" ? "Активен" : "Недоступен"),
        createProfileRow("Telegram", user.username.trim() ? "@" + user.username.trim() : "Не указан")
    );

    const privacy = createElement("section", "card stack");
    privacy.append(
        createIcon("security"),
        createElement("h2", "card-title", "Конфиденциальность"),
        createElement("p", "card-description",
            "Доступ к данным атлетов предусмотрен только при активной связи с тренером. Серверная проверка доступа обязательна."),
        createElement("p", "card-description",
            "Управление персональными данными пока не подключено."),
        createDevelopmentButton("Управление данными")
    );

    const application = createElement("section", "card stack");
    application.append(
        createIcon("settings"),
        createElement("h2", "card-title", "О приложении"),
        createProfileRow("Приложение", "ProtocolX Training"),
        createProfileRow("Версия", "v0.4.0"),
        createProfileRow("Состояние", "В разработке")
    );

    page.append(
        createPageHeader("Мой профиль", "Информация об аккаунте"),
        profileCard,
        privacy,
        application
    );

    return page;
}


/* PUBLIC TRAINER PAGE RENDERER */

export function renderTrainerPage(route) {

    if (
        !hasTrainerAccess() ||
        !canAccessRoute(route)
    ) {

        return createEmptyState(
            "Доступ запрещён",
            "Необходим активный аккаунт тренера.",
            "user"
        );
    }

    const user = getCurrentUser();

    if (!user || user.status !== "active") {

        return createEmptyState(
            "Аккаунт недоступен",
            "Не удалось получить данные аккаунта.",
            "user"
        );
    }

    switch (route) {

        case TRAINER_ROUTES.HOME:
            return renderTrainerHome(user);

        case TRAINER_ROUTES.ATHLETES:
            return renderTrainerAthletes();

        case TRAINER_ROUTES.PROGRAMS:
            return renderTrainerPrograms();

        case TRAINER_ROUTES.PROFILE:
            return renderTrainerProfile(user);

        default:
            return createEmptyState(
                "Раздел не найден",
                "Запрошенный раздел недоступен.",
                "user"
            );
    }
}

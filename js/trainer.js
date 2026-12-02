
/* =====================================================
   PROTOCOLX TRAINING
   Trainer Dashboard Module
   Design System: MIDNIGHT VIOLET v1.1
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


/* ICON CONFIGURATION */

const ICON_PATHS = Object.freeze({

    users: [
        "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
        "M22 21v-2a4 4 0 0 0-3-3.87",
        "M16 3.13a4 4 0 0 1 0 7.75",
        "M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0"
    ],

    user: [
        "M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2",
        "M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0"
    ],

    programs: [
        "M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3",
        "M9 3h6v4H9z",
        "M8 12h8",
        "M8 16h8"
    ],

    training: [
        "M6 4v16",
        "M3 8v8",
        "M18 4v16",
        "M21 8v8",
        "M6 12h12"
    ]
});


function createIcon(name) {

    const wrapper = createElement(
        "span",
        "icon-box"
    );

    const namespace =
        "http://www.w3.org/2000/svg";

    const svg =
        document.createElementNS(
            namespace,
            "svg"
        );

    svg.setAttribute(
        "viewBox",
        "0 0 24 24"
    );

    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const paths =
        ICON_PATHS[name] || ICON_PATHS.user;

    for (const data of paths) {

        const path =
            document.createElementNS(
                namespace,
                "path"
            );

        path.setAttribute("d", data);

        svg.append(path);
    }

    wrapper.append(svg);

    return wrapper;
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
        "card stat-card"
    );

    card.append(
        createIcon(iconName),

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


/* TRAINER HOME PAGE */

function renderTrainerHome(user) {

    const page = createElement(
        "section",
        "page-content"
    );

    const name =
        user.first_name.trim();

    const greeting = name
        ? `Добро пожаловать, ${name}!`
        : "Добро пожаловать!";

    page.append(
        createPageHeader(
            greeting,
            "Личный кабинет тренера"
        )
    );

    const statistics = createElement(
        "div",
        "grid-2"
    );

    statistics.append(
        createStatCard(
            "Атлеты",
            "users"
        ),

        createStatCard(
            "Активные атлеты",
            "user"
        ),

        createStatCard(
            "Программы",
            "programs"
        ),

        createStatCard(
            "Тренировки",
            "training"
        )
    );

    page.append(
        statistics,

        createDevelopmentButton(
            "Пригласить атлета"
        ),

        createEmptyState(
            "Последняя активность",
            "Данные пока не подключены.",
            "training"
        )
    );

    return page;
}


/* TRAINER ATHLETES PAGE */

function renderTrainerAthletes() {

    const page = createElement(
        "section",
        "page-content"
    );

    page.append(
        createPageHeader(
            "Мои атлеты",
            "Управление подопечными"
        ),

        createEmptyState(
            "Список атлетов",
            "Ожидается подключение базы данных.",
            "users"
        ),

        createDevelopmentButton(
            "Пригласить атлета"
        )
    );

    return page;
}


/* TRAINER PROGRAMS PAGE */

function renderTrainerPrograms() {

    const page = createElement(
        "section",
        "page-content"
    );

    page.append(
        createPageHeader(
            "Мои программы",
            "Управление тренировочным процессом"
        ),

        createEmptyState(
            "Тренировочные программы",
            "Модуль программ в разработке.",
            "programs"
        ),

        createDevelopmentButton(
            "Создать программу"
        )
    );

    return page;
}


/* TRAINER PROFILE PAGE */

function renderTrainerProfile(user) {

    const page = createElement(
        "section",
        "page-content"
    );

    const fullName = [
        user.first_name,
        user.last_name
    ]
        .filter(Boolean)
        .join(" ")
        .trim();

    const profileCard = createElement(
        "article",
        "card stack"
    );

    profileCard.append(
        createIcon("user"),

        createElement(
            "h2",
            "card-title",
            fullName || "Аккаунт тренера"
        ),

        createProfileRow(
            "Роль",
            "Тренер"
        ),

        createProfileRow(
            "Статус",
            user.status === "active"
                ? "Активен"
                : "Недоступен"
        ),

        createProfileRow(
            "Telegram",
            user.username
                ? `@${user.username}`
                : "Не указан"
        ),

        createProfileRow(
            "Версия приложения",
            "v0.4.0"
        )
    );

    page.append(
        createPageHeader(
            "Мой профиль",
            "Информация об аккаунте"
        ),

        profileCard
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


/* =====================================================
   PROTOCOLX TRAINING
   Athlete Dashboard Module
   Design System: AMETHYST v2.0
   Application: v0.4.0
   Step: 3.4.3.2.10
   ===================================================== */


/* MODULE IMPORTS */

import {
    isAuthenticated,
    getCurrentUser,
    getCurrentRole,
    USER_ROLES
} from "./auth.js";

import {
    ATHLETE_ROUTES,
    canAccessRoute
} from "./router.js";

import { createIcon } from "./icons.js";


/* ATHLETE ACCESS */

export function hasAthleteAccess() {

    return (
        isAuthenticated() &&
        getCurrentRole() === USER_ROLES.ATHLETE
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


/* ATHLETE HOME PAGE */

function renderAthleteHome(user) {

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
            "Личный кабинет спортсмена"
        )
    );

    const nextWorkout = createElement(
        "section",
        "card stack"
    );

    nextWorkout.append(
        createIcon("training"),

        createElement(
            "h2",
            "card-title",
            "Следующая тренировка"
        ),

        createElement(
            "p",
            "card-description",
            "Данные пока не подключены."
        ),

        createDevelopmentButton(
            "Начать тренировку"
        )
    );

    const statistics = createElement(
        "div",
        "grid-2"
    );

    statistics.append(
        createStatCard(
            "Тренировки",
            "training"
        ),

        createStatCard(
            "Тренировки за неделю",
            "calendar"
        ),

        createStatCard(
            "Прогресс",
            "progress"
        ),

        createStatCard(
            "Личные рекорды",
            "records"
        )
    );

    page.append(
        nextWorkout,

        statistics,

        createEmptyState(
            "Мой тренер",
            "Данные пока не подключены.",
            "user"
        )
    );

    return page;
}


/* ATHLETE TRAINING PAGE */

function renderAthleteTraining() {

    const page = createElement(
        "section",
        "page-content"
    );

    page.append(
        createPageHeader(
            "Мой тренинг",
            "Персональный тренировочный процесс"
        ),

        createEmptyState(
            "Тренировочная программа",
            "Ожидается подключение программы.",
            "programs"
        ),

        createDevelopmentButton(
            "Начать тренировку"
        ),

        createEmptyState(
            "История тренировок",
            "Данные пока не подключены.",
            "calendar"
        )
    );

    return page;
}


/* ATHLETE PROGRESS PAGE */

function renderAthleteProgress() {

    const page = createElement(
        "section",
        "page-content"
    );

    page.append(
        createPageHeader(
            "Мой прогресс",
            "Отслеживание результатов"
        )
    );

    const statistics = createElement(
        "div",
        "grid-2"
    );

    statistics.append(
        createStatCard(
            "Масса тела",
            "bodyweight"
        ),

        createStatCard(
            "Тренировки",
            "training"
        ),

        createStatCard(
            "Рабочий объём",
            "progress"
        ),

        createStatCard(
            "Личные рекорды",
            "records"
        )
    );

    page.append(
        statistics,

        createEmptyState(
            "Динамика результатов",
            "Ожидается подключение истории тренировок.",
            "progress"
        )
    );

    return page;
}


/* ATHLETE PROFILE PAGE */

function renderAthleteProfile(user) {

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
            fullName || "Аккаунт спортсмена"
        ),

        createProfileRow(
            "Роль",
            "Спортсмен"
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
            "Тренер",
            "Данные не подключены"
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


/* PUBLIC ATHLETE PAGE RENDERER */

export function renderAthletePage(route) {

    if (
        !hasAthleteAccess() ||
        !canAccessRoute(route)
    ) {

        return createEmptyState(
            "Доступ запрещён",
            "Необходим активный аккаунт спортсмена.",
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

        case ATHLETE_ROUTES.HOME:
            return renderAthleteHome(user);

        case ATHLETE_ROUTES.TRAINING:
            return renderAthleteTraining();

        case ATHLETE_ROUTES.PROGRESS:
            return renderAthleteProgress();

        case ATHLETE_ROUTES.PROFILE:
            return renderAthleteProfile(user);

        default:
            return createEmptyState(
                "Раздел не найден",
                "Запрошенный раздел недоступен.",
                "user"
            );
    }
}

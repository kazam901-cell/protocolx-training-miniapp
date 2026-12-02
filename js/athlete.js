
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


/* TRAINER IDENTITY — CORAL RED 06.2 */
function createTrainerIdentity() {
    const card = createElement("section", "card stack trainer-identity");
    const row = createElement("div", "identity-row");
    const avatar = createElement("div", "identity-avatar");
    avatar.setAttribute("aria-hidden", "true");
    const content = createElement("div", "identity-details");
    content.append(
        createElement("h2", "identity-label", "МОЙ ТРЕНЕР"),
        createElement("p", "identity-name", "—"),
        createElement("p", "identity-status", "Данные не подключены")
    );
    const icon = createElement("span", "icon-box");
    icon.setAttribute("aria-hidden", "true");
    const symbol = createElement("img");
    symbol.src = new URL("../assets/icons/torii.svg", import.meta.url).href;
    symbol.alt = "";
    symbol.width = 24;
    symbol.height = 24;
    icon.append(symbol);
    row.append(avatar, content, icon);
    card.append(row, createDevelopmentButton("Связаться с тренером"));
    return card;
}


/* ATHLETE HOME PAGE */

function renderAthleteHome(user) {

    const page = createElement("section", "page-content");

    const brand = createElement("div", "brand");
    const logo = createElement("img", "brand-logo");
    logo.src = new URL("../assets/images/protocolx-logo-glow.svg", import.meta.url).href;
    logo.alt = "ProtocolX Training";
    logo.width = 1123;
    logo.height = 255;
    brand.append(logo);

    const name = user.first_name.trim();
    const greeting = name ? `Добро пожаловать, ${name}!` : "Добро пожаловать!";

    const statistics = createElement("div", "bento-grid");
    const nextWorkout = createElement("section", "card card-accent stack bento-span-2");
    const heading = createElement("div", "page-header");
    heading.append(
        createElement("h2", "card-title", "Следующая тренировка"),
        createIcon("training")
    );
    nextWorkout.append(
        heading,
        createElement("div", "stat-value", "—"),
        createElement("p", "card-description", "Данные программы пока не подключены."),
        createDevelopmentButton("Начать тренировку")
    );
    statistics.append(
        nextWorkout,
        createStatCard("Тренировки", "training"),
        createStatCard("За неделю", "calendar"),
        createStatCard("Масса тела", "bodyweight"),
        createStatCard("Личные рекорды", "records")
    );

    const stats = createElement("section", "card stack");
    stats.append(createElement("h2", "card-title", "ATHLETE STATS"));
    for (const [code, label] of [
        ["STR", "Сила"],
        ["END", "Мышечная выносливость"],
        ["MUS", "Мышечное развитие"],
        ["DSC", "Дисциплина"],
        ["BW", "Масса тела"]
    ]) {
        stats.append(createProfileRow(code + " — " + label, "N/A"));
    }
    const details = createDevelopmentButton("Подробнее");
    details.className = "btn btn-secondary btn-block";
    stats.append(
        createElement("p", "card-description", "Недостаточно данных для расчёта."),
        details
    );

    page.append(
        brand,
        createPageHeader("Кабинет атлета", greeting),
        createTrainerIdentity(),
        statistics,
        stats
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

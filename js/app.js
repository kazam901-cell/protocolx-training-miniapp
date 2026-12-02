
/* =====================================================
   PROTOCOLX TRAINING
   Application Core
   Application: v0.4.0
   Step: 3.4.3.2.5
   ===================================================== */


/* APPLICATION CONFIGURATION */

const APP_CONFIG = Object.freeze({
    name: "ProtocolX Training",
    version: "0.4.0",
    environment: "development"
});


/* APPLICATION STATE */

const appState = {
    initialized: false,
    environment: "browser",
    telegramAvailable: false,
    authenticated: false,
    role: null,
    status: "loading"
};


/* TELEGRAM SDK */

function getTelegramWebApp() {
    return window.Telegram?.WebApp || null;
}


function initializeTelegram() {

    const telegram = getTelegramWebApp();

    if (!telegram) {

        appState.environment = "browser";
        appState.telegramAvailable = false;

        return false;
    }

    appState.telegramAvailable = true;

    const hasInitData =
        typeof telegram.initData === "string" &&
        telegram.initData.trim().length > 0;

    if (!hasInitData) {

        appState.environment = "browser";

        return false;
    }

    appState.environment = "telegram";

    if (typeof telegram.ready === "function") {
        telegram.ready();
    }

    if (typeof telegram.expand === "function") {
        telegram.expand();
    }

    return true;
}


/* LOADING SCREEN */

function getLoadingScreen() {

    return document.getElementById(
        "loading-screen"
    );
}


function setLoadingText(message) {

    const screen = getLoadingScreen();

    if (!screen) {
        return;
    }

    const element = screen.querySelector(
        ".loading-text"
    );

    if (element) {
        element.textContent = message;
    }
}


function addLoadingIndicator() {

    const screen = getLoadingScreen();

    if (!screen) {
        return;
    }

    if (screen.querySelector(
        ".loading-indicator"
    )) {
        return;
    }

    const indicator =
        document.createElement("div");

    indicator.className =
        "loading-indicator";

    indicator.setAttribute(
        "aria-hidden",
        "true"
    );

    const loadingText = screen.querySelector(
        ".loading-text"
    );

    if (loadingText) {
        loadingText.after(indicator);
    } else {
        screen.append(indicator);
    }
}


function removeLoadingIndicator() {

    const screen = getLoadingScreen();

    if (!screen) {
        return;
    }

    screen.querySelector(
        ".loading-indicator"
    )?.remove();
}


/* APPLICATION STATUS */

function showDevelopmentStatus() {

    removeLoadingIndicator();

    if (appState.environment === "telegram") {

        setLoadingText(
            "Telegram SDK подключён. " +
            "Модуль авторизации в разработке."
        );

    } else {

        setLoadingText(
            "Режим предварительного просмотра. " +
            "Откройте приложение через Telegram."
        );
    }

    appState.status = "development";
}


/* ERROR HANDLING */

function showInitializationError() {

    appState.status = "error";
    appState.initialized = false;
    appState.authenticated = false;
    appState.role = null;

    removeLoadingIndicator();

    setLoadingText(
        "Не удалось запустить приложение. " +
        "Попробуйте открыть его повторно."
    );

    console.error(
        "[ProtocolX] FAIL: Initialization failed"
    );
}


/* APPLICATION INITIALIZATION */

function initializeApp() {

    if (appState.initialized) {
        return;
    }

    try {

        console.info(
            "[ProtocolX] Starting application"
        );

        console.info(
            "[ProtocolX] Version:",
            APP_CONFIG.version
        );

        const appRoot =
            document.getElementById("app");

        const loadingScreen =
            getLoadingScreen();

        if (!appRoot || !loadingScreen) {
            throw new Error(
                "Application root is missing"
            );
        }

        appState.status = "loading";

        setLoadingText(
            "Инициализация приложения..."
        );

        addLoadingIndicator();

        initializeTelegram();

        console.info(
            "[ProtocolX] Environment:",
            appState.environment
        );

        showDevelopmentStatus();

        appState.initialized = true;

        console.info(
            "[ProtocolX] PASS: Core initialized"
        );

    } catch {

        showInitializationError();
    }
}


/* APPLICATION ENTRY POINT */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp,
        { once: true }
    );

} else {

    initializeApp();
}

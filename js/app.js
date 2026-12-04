import { authenticate, resetAuthState, getCurrentRole } from "./auth.js";
import { isApiConfigured, apiRequest } from "./api.js";
import { createSessionClient } from "./session.js";
import { initializeRouter, navigate, getNavigationItems, resetRouter } from "./router.js";
import { renderTrainerPage } from "./trainer.js";
import { renderAthletePage } from "./athlete.js";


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


const sessionClient = createSessionClient(apiRequest, undefined, clearRoute);
let sessionTimer = null;
function stopSessionMonitor() {
    if (sessionTimer !== null) clearInterval(sessionTimer);
    sessionTimer = null;
}
function startSessionMonitor() {
    stopSessionMonitor();
    sessionTimer = setInterval(() => {
        if (!sessionClient.isActive()) clearRoute();
        else sessionClient.check().catch(() => clearRoute());
    }, 60000);
}
export async function logoutApp() {
    stopSessionMonitor();
    try { return await sessionClient.logout(); }
    finally { clearRoute(); }
}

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


function clearRoute() {
    stopSessionMonitor();
    sessionClient.clear();
    resetRouter();
    resetAuthState();
    appState.authenticated = false;
    appState.role = null;
    appState.status = "error";
    const root = document.getElementById("app");
    if (root) {
        const message = document.createElement("p");
        message.textContent = "Раздел недоступен. Откройте приложение повторно.";
        root.replaceChildren(message);
    }
}

function renderRoute(config) {
    const role = getCurrentRole();
    if (!role || config.role !== role) throw new Error("Access denied");
    const root = document.getElementById("app");
    const content = document.createElement("div");
    content.className = "app-content";
    content.append(role === "trainer" ? renderTrainerPage(config.route) : renderAthletePage(config.route));
    const nav = document.createElement("nav");
    nav.className = "bottom-navigation";
    nav.setAttribute("aria-label", "Основная навигация");
    for (const item of getNavigationItems()) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "nav-item";
        button.textContent = item.title;
        if (item.active) button.setAttribute("aria-current", "page");
        button.addEventListener("click", async () => {
            try {
                if (!(await sessionClient.check()).ok) return;
                if (navigate(item.route).status !== "ready") clearRoute();
            } catch { clearRoute(); }
        });
        nav.append(button);
    }
    root.replaceChildren(content, nav);
}

/* APPLICATION INITIALIZATION */

async function initializeApp() {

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

        if (appState.environment === "telegram" && isApiConfigured()) {
            const auth = await authenticate(sessionClient.login);
            if (!auth.authenticated) {
                sessionClient.clear();
                removeLoadingIndicator();
                setLoadingText("Не удалось подтвердить доступ.");
                appState.status = "denied";
                return;
            }
            appState.authenticated = true;
            appState.role = getCurrentRole();
            const result = initializeRouter(renderRoute);
            if (result.status !== "ready") throw new Error("Route initialization failed");
            appState.status = "ready";
            startSessionMonitor();
        } else {
            showDevelopmentStatus();
        }

        appState.initialized = true;

        console.info(
            "[ProtocolX] PASS: Core initialized"
        );

    } catch {

        if (appState.authenticated) clearRoute();
        else { sessionClient.clear(); showInitializationError(); }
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


/* =====================================================
   PROTOCOLX TRAINING
   Authentication Module
   Application: v0.4.0
   Step: 3.4.3.2.6
   ===================================================== */


/* AUTHENTICATION CONSTANTS */

export const AUTH_STATUS = Object.freeze({
    IDLE: "idle",
    UNAVAILABLE: "unavailable",
    PENDING: "pending",
    AUTHENTICATED: "authenticated",
    DENIED: "denied",
    ERROR: "error"
});


export const USER_ROLES = Object.freeze({
    TRAINER: "trainer",
    ATHLETE: "athlete"
});


/* PRIVATE AUTHENTICATION STATE */

let authState = {
    status: AUTH_STATUS.IDLE,
    authenticated: false,
    user: null,
    error: null
};

let authGeneration = 0;


/* TELEGRAM AUTHENTICATION DATA */

export function getTelegramInitData() {

    const telegram =
        window.Telegram?.WebApp;

    if (!telegram) {
        return null;
    }

    if (typeof telegram.initData !== "string") {
        return null;
    }

    if (!telegram.initData.trim()) {
        return null;
    }

    return telegram.initData;
}


export function hasTelegramInitData() {

    return getTelegramInitData() !== null;
}


/* ROLE VALIDATION */

export function isValidRole(role) {

    return (
        role === USER_ROLES.TRAINER ||
        role === USER_ROLES.ATHLETE
    );
}


/* AUTHENTICATION STATE */

export function getAuthState() {

    return Object.freeze({
        status: authState.status,
        authenticated: authState.authenticated,
        user: authState.user
            ? Object.freeze({ ...authState.user })
            : null,
        error: authState.error
    });
}


export function isAuthenticated() {

    return (
        authState.status ===
            AUTH_STATUS.AUTHENTICATED &&
        authState.authenticated === true &&
        authState.user !== null
    );
}


export function getCurrentUser() {

    if (!isAuthenticated()) {
        return null;
    }

    return Object.freeze({
        ...authState.user
    });
}


export function getCurrentRole() {

    const user = getCurrentUser();

    return user ? user.role : null;
}


/* AUTHENTICATION RESET */

export function resetAuthState() {

    authGeneration += 1;

    authState = {
        status: AUTH_STATUS.IDLE,
        authenticated: false,
        user: null,
        error: null
    };

    return getAuthState();
}


/* INTERNAL STATE MANAGEMENT */

function setAuthFailure(status, error) {

    authState = {
        status: status,
        authenticated: false,
        user: null,
        error: error
    };

    return getAuthState();
}


/* SERVER RESPONSE VALIDATION */

function normalizeServerUser(user) {

    if (!user || typeof user !== "object") {
        return null;
    }

    if (
        typeof user.telegram_id !== "string" ||
        !/^[1-9]\d*$/.test(user.telegram_id)
    ) {
        return null;
    }

    if (!isValidRole(user.role)) {
        return null;
    }

    if (user.status !== "active") {
        return null;
    }

    return Object.freeze({
        telegram_id: user.telegram_id,

        username:
            typeof user.username === "string"
                ? user.username
                : "",

        first_name:
            typeof user.first_name === "string"
                ? user.first_name
                : "",

        last_name:
            typeof user.last_name === "string"
                ? user.last_name
                : "",

        role: user.role,
        status: user.status
    });
}


/* SERVER AUTHENTICATION
   Requires a trusted API implementation.
   No local identity verification.
*/

export async function authenticate(
    verifyWithServer
) {

    resetAuthState();

    const generation = authGeneration;

    const initData = getTelegramInitData();

    if (!initData) {

        return setAuthFailure(
            AUTH_STATUS.UNAVAILABLE,
            "TELEGRAM_INIT_DATA_MISSING"
        );
    }

    if (typeof verifyWithServer !== "function") {

        return setAuthFailure(
            AUTH_STATUS.UNAVAILABLE,
            "AUTH_API_NOT_CONFIGURED"
        );
    }

    authState.status = AUTH_STATUS.PENDING;

    try {

        const response =
            await verifyWithServer(initData);

        if (generation !== authGeneration) {
            return getAuthState();
        }

        if (!response || response.ok !== true) {

            return setAuthFailure(
                AUTH_STATUS.DENIED,
                "SERVER_AUTH_DENIED"
            );
        }

        const user = normalizeServerUser(
            response.user
        );

        if (!user) {

            return setAuthFailure(
                AUTH_STATUS.DENIED,
                "INVALID_SERVER_USER"
            );
        }

        authState = {
            status: AUTH_STATUS.AUTHENTICATED,
            authenticated: true,
            user: user,
            error: null
        };

        return getAuthState();

    } catch {

        if (generation !== authGeneration) {
            return getAuthState();
        }

        return setAuthFailure(
            AUTH_STATUS.ERROR,
            "AUTH_REQUEST_FAILED"
        );
    }
}


/* AUTHENTICATION INITIALIZATION */

export function initializeAuth() {

    resetAuthState();

    if (!hasTelegramInitData()) {

        return setAuthFailure(
            AUTH_STATUS.UNAVAILABLE,
            "TELEGRAM_INIT_DATA_MISSING"
        );
    }

    return setAuthFailure(
        AUTH_STATUS.UNAVAILABLE,
        "AUTH_API_NOT_CONFIGURED"
    );
}

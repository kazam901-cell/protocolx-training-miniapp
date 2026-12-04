
/* =====================================================
   PROTOCOLX TRAINING
   API Communication Module
   Application: v0.4.0
   Step: 3.4.3.2.7
   ===================================================== */


/* API CONFIGURATION */

const API_CONFIG = Object.freeze({
    endpoint: "",
    timeout: 15000,
    enabled: false
});


/* API ACTIONS */

export const API_ACTIONS = Object.freeze({
    AUTHENTICATE: "authenticate",
    SESSION_STATUS: "session_status",
    LOGOUT: "logout"
});


/* API ERROR CODES */

export const API_ERRORS = Object.freeze({
    NOT_CONFIGURED: "API_NOT_CONFIGURED",
    INVALID_ACTION: "INVALID_ACTION",
    INVALID_PAYLOAD: "INVALID_PAYLOAD",
    INVALID_INIT_DATA: "INVALID_INIT_DATA",
    TIMEOUT: "REQUEST_TIMEOUT",
    NETWORK: "NETWORK_ERROR",
    HTTP: "HTTP_ERROR",
    INVALID_RESPONSE: "INVALID_RESPONSE",
    SERVER: "SERVER_ERROR"
});


/* API ERROR CLASS */

export class ApiError extends Error {

    constructor(code, message) {

        super(message || code);

        this.name = "ApiError";
        this.code = code;
    }
}


/* CONFIGURATION VALIDATION */

export function isApiConfigured() {

    if (API_CONFIG.enabled !== true) {
        return false;
    }

    if (!API_CONFIG.endpoint) {
        return false;
    }

    try {

        const url = new URL(
            API_CONFIG.endpoint
        );

        return (
            url.protocol === "https:" &&
            url.hostname === "script.google.com" &&
            /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) &&
            !url.port &&
            !url.username &&
            !url.password &&
            !url.search &&
            !url.hash
        );

    } catch {

        return false;
    }
}


/* PUBLIC API STATUS */

export function getApiStatus() {

    return Object.freeze({
        enabled: API_CONFIG.enabled,
        configured: isApiConfigured(),
        timeout: API_CONFIG.timeout
    });
}


/* REQUEST VALIDATION */

function isValidAction(action) {

    return Object.values(
        API_ACTIONS
    ).includes(action);
}


function isValidPayload(payload) {

    return (
        payload !== null &&
        typeof payload === "object" &&
        !Array.isArray(payload)
    );
}


/* RESPONSE VALIDATION */

function validateResponse(response) {

    if (
        !response ||
        typeof response !== "object" ||
        Array.isArray(response)
    ) {

        throw new ApiError(
            API_ERRORS.INVALID_RESPONSE
        );
    }

    if (typeof response.ok !== "boolean") {

        throw new ApiError(
            API_ERRORS.INVALID_RESPONSE
        );
    }

    return response;
}


/* CORE API REQUEST */

export async function apiRequest(
    action,
    payload = {}
) {

    if (!isValidAction(action)) {

        throw new ApiError(
            API_ERRORS.INVALID_ACTION
        );
    }

    if (!isValidPayload(payload)) {

        throw new ApiError(
            API_ERRORS.INVALID_PAYLOAD
        );
    }

    if (!isApiConfigured()) {

        throw new ApiError(
            API_ERRORS.NOT_CONFIGURED
        );
    }

    const controller =
        new AbortController();

    const timeoutId = setTimeout(
        () => controller.abort(),
        API_CONFIG.timeout
    );

    try {

        const requestBody = JSON.stringify({
            action: action,
            payload: payload
        });

        const response = await fetch(
            API_CONFIG.endpoint,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "text/plain;charset=UTF-8"
                },

                body: requestBody,

                signal: controller.signal,

                credentials: "omit",

                cache: "no-store",

                redirect: "follow",

                referrerPolicy: "no-referrer"
            }
        );

        if (!response.ok) {

            throw new ApiError(
                API_ERRORS.HTTP
            );
        }

        let result;

        try {

            result = await response.json();

        } catch (error) {

            if (controller.signal.aborted) {
                throw error;
            }

            throw new ApiError(
                API_ERRORS.INVALID_RESPONSE
            );
        }

        return validateResponse(result);

    } catch (error) {

        if (controller.signal.aborted) {

            throw new ApiError(
                API_ERRORS.TIMEOUT
            );
        }

        if (error instanceof ApiError) {
            throw error;
        }

        throw new ApiError(
            API_ERRORS.NETWORK
        );

    } finally {

        clearTimeout(timeoutId);
    }
}


/* TELEGRAM AUTHENTICATION REQUEST */

export async function verifyTelegramAuth(
    initData
) {

    if (
        typeof initData !== "string" ||
        !initData.trim()
    ) {

        throw new ApiError(
            API_ERRORS.INVALID_INIT_DATA
        );
    }

    return apiRequest(
        API_ACTIONS.AUTHENTICATE,
        {
            initData: initData
        }
    );
}

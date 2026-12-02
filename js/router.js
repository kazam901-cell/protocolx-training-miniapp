
/* =====================================================
   PROTOCOLX TRAINING
   Application Router
   Application: v0.4.0
   Step: 3.4.3.2.8
   ===================================================== */


/* MODULE IMPORTS */

import {
    isAuthenticated,
    getCurrentRole,
    USER_ROLES
} from "./auth.js";


/* ROUTER STATUS */

export const ROUTER_STATUS = Object.freeze({
    IDLE: "idle",
    READY: "ready",
    DENIED: "denied",
    ERROR: "error"
});


/* TRAINER ROUTES */

export const TRAINER_ROUTES = Object.freeze({
    HOME: "trainer/home",
    ATHLETES: "trainer/athletes",
    PROGRAMS: "trainer/programs",
    PROFILE: "trainer/profile"
});


/* ATHLETE ROUTES */

export const ATHLETE_ROUTES = Object.freeze({
    HOME: "athlete/home",
    TRAINING: "athlete/training",
    PROGRESS: "athlete/progress",
    PROFILE: "athlete/profile"
});


/* ROUTE CONFIGURATION */

const ROUTE_CONFIG = Object.freeze({

    [TRAINER_ROUTES.HOME]: Object.freeze({
        role: USER_ROLES.TRAINER,
        title: "Главная",
        icon: "home"
    }),

    [TRAINER_ROUTES.ATHLETES]: Object.freeze({
        role: USER_ROLES.TRAINER,
        title: "Атлеты",
        icon: "users"
    }),

    [TRAINER_ROUTES.PROGRAMS]: Object.freeze({
        role: USER_ROLES.TRAINER,
        title: "Программы",
        icon: "clipboard-list"
    }),

    [TRAINER_ROUTES.PROFILE]: Object.freeze({
        role: USER_ROLES.TRAINER,
        title: "Профиль",
        icon: "user"
    }),

    [ATHLETE_ROUTES.HOME]: Object.freeze({
        role: USER_ROLES.ATHLETE,
        title: "Главная",
        icon: "home"
    }),

    [ATHLETE_ROUTES.TRAINING]: Object.freeze({
        role: USER_ROLES.ATHLETE,
        title: "Тренинг",
        icon: "dumbbell"
    }),

    [ATHLETE_ROUTES.PROGRESS]: Object.freeze({
        role: USER_ROLES.ATHLETE,
        title: "Прогресс",
        icon: "chart"
    }),

    [ATHLETE_ROUTES.PROFILE]: Object.freeze({
        role: USER_ROLES.ATHLETE,
        title: "Профиль",
        icon: "user"
    })
});


/* PRIVATE ROUTER STATE */

let routerState = {
    initialized: false,
    currentRoute: null,
    previousRoute: null,
    status: ROUTER_STATUS.IDLE,
    error: null
};

let routeChangeHandler = null;


/* ROUTE VALIDATION */

export function isValidRoute(route) {

    return (
        typeof route === "string" &&
        Object.prototype.hasOwnProperty.call(
            ROUTE_CONFIG,
            route
        )
    );
}


export function getRouteConfig(route) {

    if (!isValidRoute(route)) {
        return null;
    }

    return Object.freeze({
        route: route,
        ...ROUTE_CONFIG[route]
    });
}


/* ROLE-BASED ROUTE ACCESS */

export function canAccessRoute(route) {

    if (!isValidRoute(route)) {
        return false;
    }

    if (!isAuthenticated()) {
        return false;
    }

    const role = getCurrentRole();

    return ROUTE_CONFIG[route].role === role;
}


/* DEFAULT ROUTES */

export function getDefaultRoute() {

    if (!isAuthenticated()) {
        return null;
    }

    const role = getCurrentRole();

    if (role === USER_ROLES.TRAINER) {
        return TRAINER_ROUTES.HOME;
    }

    if (role === USER_ROLES.ATHLETE) {
        return ATHLETE_ROUTES.HOME;
    }

    return null;
}


/* NAVIGATION ITEMS */

export function getNavigationItems() {

    if (!isAuthenticated()) {
        return Object.freeze([]);
    }

    const role = getCurrentRole();

    const items = Object.entries(
        ROUTE_CONFIG
    )
        .filter(
            ([route, config]) =>
                config.role === role
        )
        .map(
            ([route, config]) =>
                Object.freeze({
                    route: route,
                    title: config.title,
                    icon: config.icon,
                    active:
                        route ===
                        routerState.currentRoute
                })
        );

    return Object.freeze(items);
}


/* ROUTER STATE */

export function getRouterState() {

    const hasAccess =
        canAccessRoute(
            routerState.currentRoute
        );

    return Object.freeze({
        ...routerState,

        currentRoute: hasAccess
            ? routerState.currentRoute
            : null,

        previousRoute: hasAccess &&
            canAccessRoute(
                routerState.previousRoute
            )
            ? routerState.previousRoute
            : null
    });
}


export function getCurrentRoute() {

    if (!canAccessRoute(
        routerState.currentRoute
    )) {
        return null;
    }

    return routerState.currentRoute;
}


/* ROUTER RESET */

export function resetRouter() {

    routerState = {
        initialized: false,
        currentRoute: null,
        previousRoute: null,
        status: ROUTER_STATUS.IDLE,
        error: null
    };

    routeChangeHandler = null;

    return getRouterState();
}


/* INTERNAL ERROR HANDLING */

function setRouterFailure(status, error) {

    routerState.currentRoute = null;
    routerState.previousRoute = null;
    routerState.status = status;
    routerState.error = error;

    return getRouterState();
}


/* ROUTE NAVIGATION */

export function navigate(route) {

    if (!routerState.initialized) {

        return setRouterFailure(
            ROUTER_STATUS.ERROR,
            "ROUTER_NOT_INITIALIZED"
        );
    }

    if (!isValidRoute(route)) {

        return setRouterFailure(
            ROUTER_STATUS.ERROR,
            "INVALID_ROUTE"
        );
    }

    if (!canAccessRoute(route)) {

        return setRouterFailure(
            ROUTER_STATUS.DENIED,
            "ROUTE_ACCESS_DENIED"
        );
    }

    if (
        routerState.currentRoute === route &&
        routerState.status ===
            ROUTER_STATUS.READY
    ) {

        return getRouterState();
    }

    const previousRoute =
        routerState.currentRoute;

    routerState.previousRoute =
        canAccessRoute(previousRoute)
            ? previousRoute
            : null;

    routerState.currentRoute = route;
    routerState.status = ROUTER_STATUS.READY;
    routerState.error = null;

    try {

        if (typeof routeChangeHandler ===
            "function") {

            routeChangeHandler(
                getRouteConfig(route),
                getRouterState()
            );
        }

        return getRouterState();

    } catch {

        return setRouterFailure(
            ROUTER_STATUS.ERROR,
            "ROUTE_RENDER_FAILED"
        );
    }
}


/* HOME NAVIGATION */

export function navigateHome() {

    const route = getDefaultRoute();

    if (!route) {

        return setRouterFailure(
            ROUTER_STATUS.DENIED,
            "AUTHENTICATION_REQUIRED"
        );
    }

    return navigate(route);
}


/* BACK NAVIGATION */

export function navigateBack() {

    const route = routerState.previousRoute;

    if (
        route &&
        canAccessRoute(route)
    ) {

        return navigate(route);
    }

    return navigateHome();
}


/* ROUTER INITIALIZATION */

export function initializeRouter(
    onRouteChange
) {

    resetRouter();

    if (!isAuthenticated()) {

        return setRouterFailure(
            ROUTER_STATUS.DENIED,
            "AUTHENTICATION_REQUIRED"
        );
    }

    if (
        typeof onRouteChange !== "function"
    ) {

        return setRouterFailure(
            ROUTER_STATUS.ERROR,
            "INVALID_ROUTE_HANDLER"
        );
    }

    routeChangeHandler = onRouteChange;

    routerState.initialized = true;

    return navigateHome();
}

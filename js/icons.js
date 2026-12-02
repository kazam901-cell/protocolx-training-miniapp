
/* ==================================================
   PROTOCOLX TRAINING
   ICON ENGINE v1.0
   AMETHYST — NEON GLASS
   ================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

export const ICON_ENGINE_VERSION = "1.0.0";


/* ==============================================
   01. CENTRAL ICON CATALOG
   ============================================== */

const ICON_PATHS = Object.freeze({

    // NAVIGATION

    home:
        "M3 11L12 3L21 11V21H15V14H9V21H3Z",

    users:
        "M15 7A4 4 0 1 1 7 7A4 4 0 1 1 15 7M3 22V19Q3 13 11 13Q19 13 19 19V22M18 4Q25 7 19 11M21 15Q24 17 24 21",

    programs:
        "M5 4H19V22H5ZM9 2H15V6H9ZM9 11H15M9 15H15M9 19H13",

    user:
        "M12 2A5 5 0 1 1 12 12A5 5 0 1 1 12 2M3 23V20Q3 14 12 14Q21 14 21 20V23",

    training:
        "M2 9H5V15H2ZM5 6H8V18H5ZM16 6H19V18H16ZM19 9H22V15H19ZM8 12H16",

    progress:
        "M3 3V21H22M6 16L11 10L15 13L22 5M16 5H22V11",


    // TRAINING PROCESS

    exercises:
        "M3 4H21V20H3ZM7 8H10V12H7ZM13 9H18M7 16H18",

    anatomy:
        "M9 2V5L3 7L1 13L5 15L7 11L8 22H16L17 11L19 15L23 13L21 7L15 5V2M12 7V22M7 9Q9 13 12 12Q15 13 17 9M8 15H16M8 18H16",

    sets:
        "M3 7L12 2L21 7L12 12ZM3 12L12 17L21 12M3 17L12 22L21 17",

    repetitions:
        "M4 10A8 8 0 0 1 20 10L23 7M20 10L17 7M20 14A8 8 0 0 1 4 14L1 17M4 14L7 17",

    weight:
        "M8 7A4 4 0 1 1 16 7M6 7H18L22 22H2Z",

    timer:
        "M12 5A9 9 0 1 1 12 23A9 9 0 1 1 12 5M9 1H15M12 1V5M12 9V14L16 16M19 4L21 6",

    calendar:
        "M3 5H21V22H3ZM3 10H21M7 2V7M17 2V7M7 14H9M12 14H14M17 14H19M7 18H9M12 18H14",

    history:
        "M3 12A9 9 0 1 1 6 19M3 5V12H10M12 6V12L16 15",

    recovery:
        "M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12ZM4 12H8L10 9L13 16L16 12H20",


    // ANALYTICS

    strength:
        "M13 1L4 14H11L9 23L21 9H14Z",

    volume:
        "M3 21V13H7V21ZM10 21V8H14V21ZM17 21V3H21V21Z",

    statistics:
        "M2 2V22H23M4 17L9 11L13 14L18 6L22 3",

    bodyweight:
        "M6 2H18Q22 2 22 6V18Q22 22 18 22H6Q2 22 2 18V6Q2 2 6 2ZM6 10A6 6 0 0 1 18 10ZM12 10L15 6M8 6L9 8M12 4V6",

    measurements:
        "M2 16L16 2L22 8L8 22ZM12 6L15 9M8 10L11 13M4 14L7 17",

    records:
        "M7 2H17V9Q17 15 12 15Q7 15 7 9ZM7 4H2V7Q2 12 8 12M17 4H22V7Q22 12 16 12M12 15V21M6 22H18",

    activity:
        "M1 12H5L8 4L12 20L16 8L19 12H23",

    goals:
        "M2 22H8V16H14V10H20V4H23",


    // MANAGEMENT

    invite:
        "M9 2A4 4 0 1 1 9 10A4 4 0 1 1 9 2M1 22V19Q1 13 9 13Q17 13 17 19V22M20 4V12M16 8H24",

    add:
        "M12 3V21M3 12H21",

    edit:
        "M3 16L17 2L22 7L8 21L2 22ZM14 5L19 10",

    delete:
        "M3 6H21M8 6V2H16V6M5 6L6 22H18L19 6M10 10V18M14 10V18",

    save:
        "M3 2H18L22 6V22H3ZM7 2V9H17V2M7 22V14H18V22",

    search:
        "M10 2A8 8 0 1 1 10 18A8 8 0 1 1 10 2M16 16L23 23",

    filter:
        "M3 3H21L15 12V20L9 23V12Z",

    settings:
        "M9 2H15L16 6L20 7L22 12L19 15L19 19L14 22L10 20L6 21L2 16L4 12L2 8L6 5ZM12 8A4 4 0 1 1 12 16A4 4 0 1 1 12 8",

    notifications:
        "M5 17V9A7 7 0 0 1 19 9V17L22 20H2ZM9 22Q12 25 15 22",

    messages:
        "M2 3H22V17H10L3 22V17H2ZM6 8H18M6 12H15",

    security:
        "M12 2L21 6V12Q21 19 12 23Q3 19 3 12V6ZM7 12L10 15L17 8",

    logout:
        "M12 3H3V21H12M9 12H23M17 6L23 12L17 18",


    // WORKOUT CONTROLS

    play:
        "M6 2L22 12L6 22Z",

    pause:
        "M6 3H10V21H6ZM14 3H18V21H14Z",

    stop:
        "M5 5H19V19H5Z",

    check:
        "M3 12L9 18L22 5",

    back:
        "M21 12H3M10 5L3 12L10 19",

    next:
        "M3 12H21M14 5L21 12L14 19"

});


/* ==============================================
   02. COMPATIBILITY ALIASES
   ============================================== */

const ICON_ALIASES = Object.freeze({

    trainer: "user",

    athlete: "user",

    athletes: "users",

    profile: "user",

    workout: "training",

    workouts: "training",

    dumbbell: "training",

    "clipboard-list": "programs",

    chart: "statistics",

    forecast: "statistics",

    scale: "bodyweight",

    body: "anatomy",

    plus: "add",

    "user-plus": "invite",

    bell: "notifications",

    "arrow-left": "back",

    "arrow-right": "next"

});


/* ==============================================
   03. ICON NAME RESOLUTION
   ============================================== */

function resolveIconName(name) {

    if (typeof name !== "string") {

        return null;

    }

    const normalized = name.trim().toLowerCase();

    if (
        Object.prototype.hasOwnProperty.call(
            ICON_PATHS,
            normalized
        )
    ) {

        return normalized;

    }

    if (
        Object.prototype.hasOwnProperty.call(
            ICON_ALIASES,
            normalized
        )
    ) {

        return ICON_ALIASES[normalized];

    }

    return null;

}


/* ==============================================
   04. PUBLIC CATALOG API
   ============================================== */

export function hasIcon(name) {

    return resolveIconName(name) !== null;

}


export function getIconNames() {

    return Object.freeze(
        Object.keys(ICON_PATHS)
    );

}


export function getIconCount() {

    return Object.keys(ICON_PATHS).length;

}


/* ==============================================
   05. SAFE SVG CREATION
   ============================================== */

export function createIconSymbol(name) {

    const resolved = resolveIconName(name);

    if (!resolved) {

        throw new RangeError(
            "Unknown ProtocolX icon"
        );

    }

    const svg = document.createElementNS(
        SVG_NS,
        "svg"
    );

    svg.setAttribute(
        "viewBox",
        "0 0 24 24"
    );

    svg.setAttribute("width", "24");

    svg.setAttribute("height", "24");

    svg.setAttribute("fill", "none");

    svg.setAttribute("stroke", "currentColor");

    svg.setAttribute("stroke-width", "1");

    svg.setAttribute("stroke-linecap", "round");

    svg.setAttribute("stroke-linejoin", "round");

    svg.setAttribute("aria-hidden", "true");

    svg.setAttribute("focusable", "false");

    svg.classList.add("px-icon-symbol");

    svg.style.strokeWidth =
        "var(--icon-stroke-width, 1)";

    const path = document.createElementNS(
        SVG_NS,
        "path"
    );

    path.setAttribute(
        "d",
        ICON_PATHS[resolved]
    );

    svg.appendChild(path);

    return svg;

}


/* ==============================================
   06. NEON GLASS ICON CONTAINER
   ============================================== */

export function createIcon(name, options = {}) {

    const resolved = resolveIconName(name);

    if (!resolved) {

        throw new RangeError(
            "Unknown ProtocolX icon"
        );

    }

    const config =
        options &&
        typeof options === "object"
            ? options
            : {};

    const wrapper = document.createElement(
        "span"
    );

    wrapper.className = "icon-box";

    wrapper.dataset.icon = resolved;

    wrapper.setAttribute(
        "aria-hidden",
        "true"
    );

    if (config.active === true) {

        wrapper.classList.add("active");

    }

    wrapper.appendChild(
        createIconSymbol(resolved)
    );

    return wrapper;

}


/* ==============================================
   07. INLINE BUTTON ICON
   ============================================== */

export function createInlineIcon(name) {

    const wrapper = document.createElement(
        "span"
    );

    wrapper.className = "btn-icon";

    wrapper.setAttribute(
        "aria-hidden",
        "true"
    );

    wrapper.appendChild(
        createIconSymbol(name)
    );

    return wrapper;

}


/* ==============================================
   08. ICON STATE MANAGEMENT
   ============================================== */

export function setIconActive(element, active) {

    if (
        !(element instanceof HTMLElement) ||
        !element.classList.contains("icon-box")
    ) {

        return false;

    }

    element.classList.toggle(
        "active",
        active === true
    );

    return true;

}


/* ==============================================
   09. CATALOG DIAGNOSTICS
   ============================================== */

export function validateIconCatalog() {

    const names = getIconNames();

    const errors = [];

    if (names.length !== 41) {

        errors.push("INVALID_ICON_COUNT");

    }

    for (const name of names) {

        const path = ICON_PATHS[name];

        if (
            typeof path !== "string" ||
            path.trim().length === 0
        ) {

            errors.push(
                "INVALID_ICON_PATH:" + name
            );

        }

    }

    for (
        const [alias, target]
        of Object.entries(ICON_ALIASES)
    ) {

        if (
            !Object.prototype.hasOwnProperty.call(
                ICON_PATHS,
                target
            )
        ) {

            errors.push(
                "INVALID_ALIAS:" + alias
            );

        }

    }

    return Object.freeze({

        ok: errors.length === 0,

        version: ICON_ENGINE_VERSION,

        iconCount: names.length,

        aliasCount:
            Object.keys(ICON_ALIASES).length,

        errors: Object.freeze(errors)

    });

}


/* ==================================================
   END — PROTOCOLX ICON ENGINE v1.0
   ================================================== */

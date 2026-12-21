
"use strict";

/* =========================================================
   LEARNOVA.AI — MAIN WEBSITE SCRIPT
   Version: 2.1
   ========================================================= */

const LEARNOVA = {
  themeStorageKey: "learnova-theme",
  defaultTheme: "dark",
  serviceWorkerPath: "./service-worker.js"
};

/* =========================================================
   THEME MANAGEMENT
   ========================================================= */

function getSavedTheme() {
  try {
    const savedTheme = localStorage.getItem(
      LEARNOVA.themeStorageKey
    );

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  } catch (error) {
    console.warn("Theme preference could not be read:", error);
  }

  return LEARNOVA.defaultTheme;
}

function updateThemeButtons(theme) {
  document.querySelectorAll(
    "#themeToggle, #theme-toggle, .theme-toggle, [data-theme-toggle]"
  ).forEach((button) => {
    button.setAttribute(
      "aria-label",
      theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme"
    );

    button.setAttribute(
      "title",
      theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme"
    );

    button.setAttribute(
      "aria-pressed",
      String(theme === "dark")
    );

    const icon = button.querySelector("[data-theme-icon]");

    if (icon) {
      icon.textContent = theme === "dark" ? "☼" : "☾";
    } else if (button.children.length === 0) {
      button.textContent = theme === "dark" ? "☼" : "☾";
    }
  });
}

function applyTheme(theme) {
  const selectedTheme =
    theme === "light" ? "light" : "dark";

  document.documentElement.setAttribute(
    "data-theme",
    selectedTheme
  );

  try {
    localStorage.setItem(
      LEARNOVA.themeStorageKey,
      selectedTheme
    );
  } catch (error) {
    console.warn("Theme preference could not be saved:", error);
  }

  updateThemeButtons(selectedTheme);
}

function initialiseTheme() {
  applyTheme(getSavedTheme());

  document.addEventListener("click", function (event) {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest(
      "#themeToggle, #theme-toggle, .theme-toggle, [data-theme-toggle]"
    );

    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "dark";

    applyTheme(
      currentTheme === "dark" ? "light" : "dark"
    );
  }, true);
}

/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function closeMobileNavigation(
  button,
  navigation,
  mobileMenu
) {
  if (navigation) {
    navigation.classList.remove("open", "active");
  }

  if (mobileMenu) {
    mobileMenu.hidden = true;
    mobileMenu.classList.remove("open", "active");
  }

  if (button) {
    button.classList.remove("active");

    button.setAttribute(
      "aria-expanded",
      "false"
    );

    button.setAttribute(
      "aria-label",
      "Open navigation menu"
    );
  }
}

function initialiseMobileMenu() {
  const menuButtons = document.querySelectorAll(
    "#menuToggle, #menu-toggle, .menu-toggle, [data-menu-toggle]"
  );

  menuButtons.forEach((button) => {
    const header = button.closest(
      "header, .topbar, .site-header"
    );

    const navigation =
      header?.querySelector(".nav-links, .desktop-nav") ||
      document.querySelector(".nav-links, .desktop-nav");

    const mobileMenu =
      document.getElementById("mobileMenu") ||
      document.getElementById("mobile-menu");

    const hasNavigation = Boolean(
      navigation || mobileMenu
    );

    if (!hasNavigation) return;

    button.setAttribute("aria-expanded", "false");
    button.setAttribute(
      "aria-label",
      "Open navigation menu"
    );

    button.addEventListener("click", function () {
      const currentlyOpen =
        button.getAttribute("aria-expanded") === "true";

      if (currentlyOpen) {
        closeMobileNavigation(
          button,
          navigation,
          mobileMenu
        );

        return;
      }

      if (mobileMenu) {
        mobileMenu.hidden = false;
        mobileMenu.classList.add("open");
      }

      if (navigation && !mobileMenu) {
        navigation.classList.add("open", "active");
      }

      button.classList.add("active");

      button.setAttribute(
        "aria-expanded",
        "true"
      );

      button.setAttribute(
        "aria-label",
        "Close navigation menu"
      );
    });

    const menuLinks = [
      ...(navigation
        ? navigation.querySelectorAll("a")
        : []),

      ...(mobileMenu
        ? mobileMenu.querySelectorAll("a")
        : [])
    ];

    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileNavigation(
          button,
          navigation,
          mobileMenu
        );
      });
    });

    document.addEventListener("click", function (event) {
      if (
        button.getAttribute("aria-expanded") !== "true" ||
        button.contains(event.target)
      ) {
        return;
      }

      if (
        navigation?.contains(event.target) ||
        mobileMenu?.contains(event.target)
      ) {
        return;
      }

      closeMobileNavigation(
        button,
        navigation,
        mobileMenu
      );
    });
  });
}

/* =========================================================
   FOOTER YEAR
   ========================================================= */

function initialiseFooterYear() {
  const currentYear = new Date().getFullYear();

  document.querySelectorAll(
    "#footerYear, #footer-year, #currentYear, .footer-year, [data-footer-year]"
  ).forEach((element) => {
    element.textContent = currentYear;
  });
}

/* =========================================================
   ACCESSIBILITY — ESCAPE KEY
   ========================================================= */

function initialiseKeyboardNavigation() {
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;

    document.querySelectorAll(
      "#menuToggle, #menu-toggle, .menu-toggle, [data-menu-toggle]"
    ).forEach((button) => {
      const header = button.closest(
        "header, .topbar, .site-header"
      );

      const navigation =
        header?.querySelector(".nav-links, .desktop-nav") ||
        document.querySelector(".nav-links, .desktop-nav");

      const mobileMenu =
        document.getElementById("mobileMenu") ||
        document.getElementById("mobile-menu");

      closeMobileNavigation(
        button,
        navigation,
        mobileMenu
      );
    });
  });
}

/* =========================================================
   3D ANIMATION ENGINE INTEGRATION
   ========================================================= */

/*
  The actual Three.js engine is loaded separately by:

  <script type="module" src="3d-animations.js"></script>

  This function does NOT create another renderer or canvas.

  It communicates with the existing engine through:
  window.LEARNOVA3D
*/

function initialise3DAnimationBridge() {

  // Pause 3D animation when navigating away.
  window.addEventListener("pagehide", function () {

    if (
      window.LEARNOVA3D &&
      typeof window.LEARNOVA3D.pause === "function"
    ) {
      window.LEARNOVA3D.pause();
    }

  });

  // Resume animation when the page is restored.
  window.addEventListener("pageshow", function () {

    if (
      !document.hidden &&
      window.LEARNOVA3D &&
      typeof window.LEARNOVA3D.resume === "function"
    ) {
      window.LEARNOVA3D.resume();
    }

  });

  // Handle browser tab visibility.
  document.addEventListener("visibilitychange", function () {

    if (!window.LEARNOVA3D) return;

    if (document.hidden) {

      if (
        typeof window.LEARNOVA3D.pause === "function"
      ) {
        window.LEARNOVA3D.pause();
      }

    } else {

      if (
        typeof window.LEARNOVA3D.resume === "function"
      ) {
        window.LEARNOVA3D.resume();
      }

    }

  });

  console.info(
    "LEARNOVA.AI 3D animation bridge initialised."
  );
}

/* =========================================================
   OPTIONAL 3D SCENE CONTROL
   ========================================================= */

/*
  Other website components can use:

  LEARNOVA.switch3DScene("neet");
  LEARNOVA.switch3DScene("jee");
  LEARNOVA.switch3DScene("mhtcet-pcm");
  LEARNOVA.switch3DScene("mhtcet-pcb");
  LEARNOVA.switch3DScene("boards");
  LEARNOVA.switch3DScene("galaxy");
*/

function switchLearnova3DScene(sceneName) {

  const allowedScenes = [
    "galaxy",
    "neet",
    "jee",
    "mhtcet-pcm",
    "mhtcet-pcb",
    "boards"
  ];

  if (!allowedScenes.includes(sceneName)) {
    console.warn(
      "LEARNOVA: Invalid 3D scene:",
      sceneName
    );

    return false;
  }

  if (
    !window.LEARNOVA3D ||
    typeof window.LEARNOVA3D.switchScene !== "function"
  ) {
    console.warn(
      "LEARNOVA 3D engine is not ready yet."
    );

    return false;
  }

  window.LEARNOVA3D.switchScene(sceneName);

  return true;
}

/* =========================================================
   SERVICE WORKER / PWA
   ========================================================= */

function initialiseServiceWorker() {

  if (!("serviceWorker" in navigator)) return;

  if (
    window.location.protocol !== "https:" &&
    window.location.hostname !== "localhost"
  ) {
    return;
  }

  window.addEventListener("load", function () {

    navigator.serviceWorker
      .register(LEARNOVA.serviceWorkerPath)

      .then((registration) => {
        console.info(
          "LEARNOVA.AI service worker registered:",
          registration.scope
        );
      })

      .catch((error) => {
        console.warn(
          "Service worker registration failed:",
          error
        );
      });

  });
}

/* =========================================================
   PUBLIC WEBSITE API
   ========================================================= */

LEARNOVA.switch3DScene = switchLearnova3DScene;

/* =========================================================
   WEBSITE INITIALISATION
   ========================================================= */

function initialiseLearnova() {

  initialiseTheme();

  initialiseMobileMenu();

  initialiseFooterYear();

  initialiseKeyboardNavigation();

  initialise3DAnimationBridge();

  initialiseServiceWorker();

  console.info(
    "LEARNOVA.AI website initialised successfully."
  );
}

/* =========================================================
   DOM READY
   ========================================================= */

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initialiseLearnova,
    { once: true }
  );

} else {

  initialiseLearnova();

}

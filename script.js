```javascript
"use strict";

/* =========================================================
   LEARNOVA.AI — MAIN WEBSITE SCRIPT
   Version: 3.0
   File: script.js

   Handles:
   1. Theme management
   2. Mobile navigation
   3. Footer year
   4. Keyboard accessibility
   5. Three.js animation engine integration
   6. Six-scene switching API
   7. Service worker / PWA
   ========================================================= */

const LEARNOVA = {
  themeStorageKey: "learnova-theme",
  sceneStorageKey: "learnova-3d-scene",
  defaultTheme: "dark",
  defaultScene: "galaxy",
  serviceWorkerPath: "./service-worker.js",

  allowedScenes: [
    "galaxy",
    "neet",
    "jee",
    "mhtcet-pcm",
    "mhtcet-pcb",
    "boards"
  ]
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
    console.warn(
      "LEARNOVA: Theme preference could not be read:",
      error
    );
  }

  return LEARNOVA.defaultTheme;
}

function updateThemeButtons(theme) {
  document.querySelectorAll(
    "#themeToggle, #theme-toggle, .theme-toggle, [data-theme-toggle]"
  ).forEach((button) => {
    const isDark = theme === "dark";

    button.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute(
      "title",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute(
      "aria-pressed",
      String(isDark)
    );

    const icon = button.querySelector("[data-theme-icon]");

    if (icon) {
      icon.textContent = isDark ? "☼" : "☾";
    } else if (button.children.length === 0) {
      button.textContent = isDark ? "☼" : "☾";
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
    console.warn(
      "LEARNOVA: Theme preference could not be saved:",
      error
    );
  }

  updateThemeButtons(selectedTheme);

  document.dispatchEvent(
    new CustomEvent("learnova:themechange", {
      detail: {
        theme: selectedTheme
      }
    })
  );
}

function initialiseTheme() {
  applyTheme(getSavedTheme());

  document.addEventListener(
    "click",
    function (event) {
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
    },
    true
  );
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

    if (!navigation && !mobileMenu) return;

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
        button.getAttribute("aria-expanded") !== "true"
      ) {
        return;
      }

      if (
        button.contains(event.target) ||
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
  Three.js is loaded separately through:

  <script type="module" src="3d-animations.js"></script>

  The 3D engine creates and controls its own renderer.

  This file only communicates with:

  window.LEARNOVA3D

  It does not create a second canvas or renderer.
*/

function initialise3DAnimationBridge() {
  let lastVisibilityState = document.hidden;

  function pauseAnimation() {
    if (
      window.LEARNOVA3D &&
      typeof window.LEARNOVA3D.pause === "function"
    ) {
      window.LEARNOVA3D.pause();
    }
  }

  function resumeAnimation() {
    if (
      !document.hidden &&
      window.LEARNOVA3D &&
      typeof window.LEARNOVA3D.resume === "function"
    ) {
      window.LEARNOVA3D.resume();
    }
  }

  window.addEventListener("pagehide", function () {
    pauseAnimation();
  });

  window.addEventListener("pageshow", function () {
    if (!document.hidden) {
      resumeAnimation();
    }
  });

  document.addEventListener(
    "visibilitychange",
    function () {
      if (document.hidden) {
        pauseAnimation();
      } else {
        resumeAnimation();
      }

      lastVisibilityState = document.hidden;
    }
  );

  /*
    Handle engine initialisation after this script
    has already loaded.
  */

  window.addEventListener(
    "learnova3d:ready",
    function () {
      if (document.hidden) {
        pauseAnimation();
      } else {
        resumeAnimation();
      }
    }
  );

  console.info(
    "LEARNOVA.AI 3D animation bridge initialised."
  );
}

/* =========================================================
   3D SCENE MANAGEMENT
   ========================================================= */

/*
  Available scenes:

  galaxy
  neet
  jee
  mhtcet-pcm
  mhtcet-pcb
  boards

  Example:

  LEARNOVA.switch3DScene("neet");
*/

function getSaved3DScene() {
  try {
    const savedScene = localStorage.getItem(
      LEARNOVA.sceneStorageKey
    );

    if (LEARNOVA.allowedScenes.includes(savedScene)) {
      return savedScene;
    }
  } catch (error) {
    console.warn(
      "LEARNOVA: Saved 3D scene could not be read:",
      error
    );
  }

  return LEARNOVA.defaultScene;
}

function save3DScene(sceneName) {
  if (!LEARNOVA.allowedScenes.includes(sceneName)) {
    return false;
  }

  try {
    localStorage.setItem(
      LEARNOVA.sceneStorageKey,
      sceneName
    );

    return true;
  } catch (error) {
    console.warn(
      "LEARNOVA: 3D scene preference could not be saved:",
      error
    );

    return false;
  }
}

function switchLearnova3DScene(sceneName) {
  if (!LEARNOVA.allowedScenes.includes(sceneName)) {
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
      "LEARNOVA: 3D engine is not ready yet."
    );

    return false;
  }

  try {
    window.LEARNOVA3D.switchScene(sceneName);

    save3DScene(sceneName);

    return true;
  } catch (error) {
    console.error(
      "LEARNOVA: Could not switch 3D scene:",
      error
    );

    return false;
  }
}

/* =========================================================
   3D SCENE API
   ========================================================= */

LEARNOVA.switch3DScene = switchLearnova3DScene;

LEARNOVA.getSaved3DScene = getSaved3DScene;

LEARNOVA.getAvailable3DScenes = function () {
  return [...LEARNOVA.allowedScenes];
};

LEARNOVA.getCurrent3DScene = function () {
  if (
    window.LEARNOVA3D &&
    typeof window.LEARNOVA3D.getCurrentScene === "function"
  ) {
    return window.LEARNOVA3D.getCurrentScene();
  }

  return getSaved3DScene();
};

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

  window.addEventListener(
    "load",
    function () {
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
            "LEARNOVA.AI service worker registration failed:",
            error
          );
        });
    },
    { once: true }
  );
}

/* =========================================================
   GLOBAL WEBSITE API
   ========================================================= */

window.LEARNOVA = LEARNOVA;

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
```

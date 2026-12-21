
"use strict";

/* =========================================================
   LEARNOVA.AI — MAIN WEBSITE SCRIPT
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
    const savedTheme = localStorage.getItem(LEARNOVA.themeStorageKey);

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  } catch (error) {
    console.warn("Theme preference could not be read:", error);
  }

  return LEARNOVA.defaultTheme;
}

function applyTheme(theme) {
  const selectedTheme = theme === "light" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", selectedTheme);

  try {
    localStorage.setItem(LEARNOVA.themeStorageKey, selectedTheme);
  } catch (error) {
    console.warn("Theme preference could not be saved:", error);
  }

  updateThemeButtons(selectedTheme);
}

function updateThemeButtons(theme) {
  const themeButtons = document.querySelectorAll(
    "#themeToggle, #theme-toggle, [data-theme-toggle]"
  );

  themeButtons.forEach((button) => {
    button.setAttribute("aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute("title",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute("aria-pressed", String(theme === "dark"));
  });
}

function initialiseTheme() {
  applyTheme(getSavedTheme());

  /*
    Capture theme clicks before older inline theme handlers.
    This prevents multiple handlers from toggling the theme twice.
  */

  document.addEventListener("click", function (event) {
    const button = event.target.closest(
      "#themeToggle, #theme-toggle, [data-theme-toggle]"
    );

    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "dark";

    applyTheme(currentTheme === "dark" ? "light" : "dark");
  }, true);
}

/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function initialiseMobileMenu() {
  const menuButtons = document.querySelectorAll(
    "#menuToggle, #menu-toggle, .menu-toggle, [data-menu-toggle]"
  );

  menuButtons.forEach((button) => {
    const navigation = button.closest("header, .topbar, nav")
      ?.querySelector(".nav-links") ||
      document.querySelector(".nav-links");

    if (!navigation) return;

    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open navigation menu");

    button.addEventListener("click", function () {
      const isOpen = navigation.classList.toggle("open");

      button.setAttribute("aria-expanded", String(isOpen));
      button.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );

      button.classList.toggle("active", isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function () {
        navigation.classList.remove("open");
        button.classList.remove("active");
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Open navigation menu");
      });
    });

    document.addEventListener("click", function (event) {
      if (
        !navigation.contains(event.target) &&
        !button.contains(event.target)
      ) {
        navigation.classList.remove("open");
        button.classList.remove("active");
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Open navigation menu");
      }
    });
  });
}

/* =========================================================
   FOOTER YEAR
   ========================================================= */

function initialiseFooterYear() {
  const currentYear = new Date().getFullYear();

  const yearElements = document.querySelectorAll(
    "#footerYear, #footer-year, .footer-year, [data-footer-year]"
  );

  yearElements.forEach((element) => {
    element.textContent = currentYear;
  });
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
   WEBSITE INITIALISATION
   ========================================================= */

function initialiseLearnova() {
  initialiseTheme();
  initialiseMobileMenu();
  initialiseFooterYear();
  initialiseServiceWorker();

  console.info("LEARNOVA.AI website initialised successfully.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialiseLearnova, {
    once: true
  });
} else {
  initialiseLearnova();
}

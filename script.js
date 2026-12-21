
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

function updateThemeButtons(theme) {
  document.querySelectorAll(
    "#themeToggle, #theme-toggle, .theme-toggle, [data-theme-toggle]"
  ).forEach((button) => {
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute(
      "title",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );

    button.setAttribute("aria-pressed", String(theme === "dark"));

    const icon = button.querySelector("[data-theme-icon]");

    if (icon) {
      icon.textContent = theme === "dark" ? "☼" : "☾";
    } else if (button.children.length === 0) {
      button.textContent = theme === "dark" ? "☼" : "☾";
    }
  });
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

    applyTheme(currentTheme === "dark" ? "light" : "dark");
  }, true);
}

/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function closeMobileNavigation(button, navigation, mobileMenu) {
  if (navigation) {
    navigation.classList.remove("open", "active");
  }

  if (mobileMenu) {
    mobileMenu.hidden = true;
    mobileMenu.classList.remove("open", "active");
  }

  if (button) {
    button.classList.remove("active");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open navigation menu");
  }
}

function initialiseMobileMenu() {
  const menuButtons = document.querySelectorAll(
    "#menuToggle, #menu-toggle, .menu-toggle, [data-menu-toggle]"
  );

  menuButtons.forEach((button) => {
    const header = button.closest("header, .topbar, .site-header");

    const navigation =
      header?.querySelector(".nav-links, .desktop-nav") ||
      document.querySelector(".nav-links, .desktop-nav");

    const mobileMenu =
      document.getElementById("mobileMenu") ||
      document.getElementById("mobile-menu");

    const hasNavigation = Boolean(navigation || mobileMenu);

    if (!hasNavigation) return;

    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open navigation menu");

    button.addEventListener("click", function () {
      const currentlyOpen = button.getAttribute("aria-expanded") === "true";

      if (currentlyOpen) {
        closeMobileNavigation(button, navigation, mobileMenu);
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
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", "Close navigation menu");
    });

    const menuLinks = [
      ...(navigation ? navigation.querySelectorAll("a") : []),
      ...(mobileMenu ? mobileMenu.querySelectorAll("a") : [])
    ];

    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileNavigation(button, navigation, mobileMenu);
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

      closeMobileNavigation(button, navigation, mobileMenu);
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
      const header = button.closest("header, .topbar, .site-header");

      const navigation =
        header?.querySelector(".nav-links, .desktop-nav") ||
        document.querySelector(".nav-links, .desktop-nav");

      const mobileMenu =
        document.getElementById("mobileMenu") ||
        document.getElementById("mobile-menu");

      closeMobileNavigation(button, navigation, mobileMenu);
    });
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
        console.warn("Service worker registration failed:", error);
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
  initialiseKeyboardNavigation();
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

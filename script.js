
"use strict";

/* =========================================
   LEARNOVA.AI — SHARED WEBSITE JAVASCRIPT
========================================= */

const LEARNOVA = {
  themeStorageKey: "learnova-theme",
  defaultTheme: "dark"
};

document.addEventListener("DOMContentLoaded", () => {
  initialiseTheme();
  initialiseMobileMenu();
  initialiseFooterYear();
  initialiseServiceWorker();
});

/* THEME: DARK / LIGHT */

function initialiseTheme() {
  const savedTheme = localStorage.getItem(LEARNOVA.themeStorageKey);
  const theme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : LEARNOVA.defaultTheme;

  applyTheme(theme);

  const toggle = document.getElementById("themeToggle");

  if (toggle) {
    toggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.dataset.theme;
      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      applyTheme(nextTheme);
      localStorage.setItem(LEARNOVA.themeStorageKey, nextTheme);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const icon = document.getElementById("themeIcon");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  if (icon) {
    icon.textContent = theme === "dark" ? "☀" : "☾";
  }

  if (themeMeta) {
    themeMeta.setAttribute(
      "content",
      theme === "dark" ? "#100b24" : "#f7f5fc"
    );
  }
}

/* MOBILE MENU */

function initialiseMobileMenu() {
  const menuButton = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  if (!menuButton || !mobileMenu) return;

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute(
      "aria-label",
      isExpanded ? "Open navigation" : "Close navigation"
    );

    mobileMenu.hidden = isExpanded;
    menuButton.querySelector("span").textContent = isExpanded ? "☰" : "✕";
  });

  mobileMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mobileMenu.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.querySelector("span").textContent = "☰";
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.querySelector("span").textContent = "☰";
    }
  });
}

/* FOOTER YEAR */

function initialiseFooterYear() {
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/* PROGRESSIVE WEB APP */

function initialiseServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  // Register after the page has loaded.
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => {
        console.warn("LEARNOVA.AI offline support could not start:", error);
      });
  });
}

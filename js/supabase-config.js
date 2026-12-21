
"use strict";

/* =========================================
   LEARNOVA.AI — SUPABASE CONFIGURATION
========================================= */

(function () {
  const SUPABASE_CONFIG = {
    // Replace these two placeholders with your own project details.
    projectUrl: "YOUR_SUPABASE_PROJECT_URL",
    publishableKey: "YOUR_SUPABASE_PUBLISHABLE_KEY"
  };

  function initialiseSupabase() {
    if (window.learnovaSupabase) {
      return window.learnovaSupabase;
    }

    if (!window.supabase || !window.supabase.createClient) {
      console.error(
        "LEARNOVA.AI: Supabase JavaScript library is not loaded."
      );
      return null;
    }

    if (
      !SUPABASE_CONFIG.projectUrl ||
      !SUPABASE_CONFIG.publishableKey ||
      SUPABASE_CONFIG.projectUrl.includes("YOUR_") ||
      SUPABASE_CONFIG.publishableKey.includes("YOUR_")
    ) {
      console.error(
        "LEARNOVA.AI: Add your Supabase project URL and publishable key."
      );
      return null;
    }

    try {
      const client = window.supabase.createClient(
        SUPABASE_CONFIG.projectUrl,
        SUPABASE_CONFIG.publishableKey,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      );

      window.learnovaSupabase = client;

      console.info("LEARNOVA.AI: Supabase connected.");

      window.dispatchEvent(
        new CustomEvent("learnova:supabase-ready")
      );

      return client;

    } catch (error) {
      console.error(
        "LEARNOVA.AI: Supabase initialisation failed:",
        error
      );

      return null;
    }
  }

  window.initialiseLearnovaSupabase = initialiseSupabase;

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialiseSupabase,
      { once: true }
    );
  } else {
    initialiseSupabase();
  }
})();

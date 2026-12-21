
"use strict";

(function () {
  const SUPABASE_CONFIG = {
    projectUrl: "https://vwarytaosjswftkyyhss.supabase.co",
    publishableKey: "sb_publishable_viVCFOeDVRckzXZ7Hfyb9A_d8Mehgon"
  };

  function initialiseSupabase() {
    if (window.learnovaSupabase) {
      return window.learnovaSupabase;
    }

    if (!window.supabase?.createClient) {
      console.error("Supabase library is not loaded.");
      return null;
    }

    try {
      window.learnovaSupabase = window.supabase.createClient(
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

      console.info("LEARNOVA.AI Supabase client initialised.");

      window.dispatchEvent(
        new CustomEvent("learnova:supabase-ready")
      );

      return window.learnovaSupabase;
    } catch (error) {
      console.error("Supabase initialisation failed:", error);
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

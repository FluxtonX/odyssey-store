"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";

export default function AuthSyncListener() {
  const { syncWithBackend } = useCartStore();

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const url = new URL(window.location.href);
      const token = url.searchParams.get("token");
      const user = url.searchParams.get("user");

      if (token) {
        // 1. Store JWT token under all supported keys for maximum compatibility
        localStorage.setItem("spoken_odyssey_token", token);
        localStorage.setItem("spokenOdysseyToken", token);
        localStorage.setItem("authToken", token);
        localStorage.setItem("token", token);

        // 2. Store user profile if passed
        if (user) {
          try {
            // Verify JSON parse
            JSON.parse(user);
            localStorage.setItem("spoken_odyssey_user", user);
            localStorage.setItem("user", user);
          } catch (_) {
            localStorage.setItem("spoken_odyssey_user", user);
          }
        }

        // 3. Clean sensitive query parameters from the address bar immediately
        url.searchParams.delete("token");
        url.searchParams.delete("user");
        const cleanPath = url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : "") + url.hash;
        window.history.replaceState({}, document.title, cleanPath);

        // 4. Sync cart with backend now that we are authenticated
        syncWithBackend();

        // 5. Notify all active components (Checkout, Dashboard, Navbar)
        window.dispatchEvent(new Event("spoken_auth_changed"));
      }
    } catch (err) {
      console.warn("AuthSyncListener error:", err);
    }
  }, [syncWithBackend]);

  return null;
}

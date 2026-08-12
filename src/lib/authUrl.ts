/**
 * Helper to build the store authentication URL.
 * Directs to /auth on the current store domain with return-to-page redirect,
 * with options to link to the main Spoken Odyssey Web Platform if desired.
 */

export const getMainAppUrl = (): string => {
  if (process.env.NEXT_PUBLIC_MAIN_APP_URL) {
    return process.env.NEXT_PUBLIC_MAIN_APP_URL;
  }

  if (typeof window !== "undefined") {
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:3000";
    }
  }

  return "https://spoken-odyssey-web.vercel.app";
};

export const getStoreAuthUrl = (customReturnUrl?: string): string => {
  let returnUrl = "";

  if (customReturnUrl) {
    returnUrl = customReturnUrl;
  } else if (typeof window !== "undefined") {
    returnUrl = window.location.pathname + window.location.search;
  } else {
    returnUrl = "/checkout";
  }

  return `/auth?redirect=${encodeURIComponent(returnUrl)}`;
};

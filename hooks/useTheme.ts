"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  applyTheme,
  getStoredTheme,
  storeTheme,
  type Theme,
} from "@/lib/theme";

/*
 * The source of truth is the `dark` class on <html>, which the inline
 * script sets before paint. React subscribes to that class, so every
 * toggle on the page stays in sync without a context provider.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  /*
   * Until the user picks a theme, follow the OS setting live.
   */
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function onSystemChange(event: MediaQueryListEvent) {
      if (!getStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    }

    media.addEventListener("change", onSystemChange);

    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  function setTheme(next: Theme) {
    applyTheme(next);
    storeTheme(next);
  }

  return {
    theme,
    setTheme,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
}

// import { useSyncExternalStore } from "react";

// /**
//  * Gestion du thème clair / sombre.
//  *
//  * - Le thème est appliqué via l'attribut `data-bs-theme` sur <html> (Bootstrap 5.3 / Sneat).
//  * - Il est mémorisé dans le localStorage ; sans choix explicite, il suit le thème du système.
//  * - Ce module applique le thème dès son import (avant le premier rendu React).
//  */

// export type Theme = "light" | "dark";

// const STORAGE_KEY = "theme";

// function readStored(): Theme | null {
//     try {
//         const value = localStorage.getItem(STORAGE_KEY);
//         return value === "light" || value === "dark" ? value : null;
//     } catch {
//         return null; // stockage indisponible (navigation privée, etc.)
//     }
// }

// const systemQuery =
//     typeof window !== "undefined" && window.matchMedia
//         ? window.matchMedia("(prefers-color-scheme: dark)")
//         : null;

// const systemTheme = (): Theme => (systemQuery?.matches ? "dark" : "light");

// let current: Theme = readStored() ?? systemTheme();
// const listeners = new Set<() => void>();

// function apply(theme: Theme) {
//     const root = document.documentElement;
//     root.setAttribute("data-bs-theme", theme);
//     root.style.colorScheme = theme; // barres de défilement et champs natifs assortis
// }

// function update(theme: Theme, remember: boolean) {
//     current = theme;
//     if (remember) {
//         try {
//             localStorage.setItem(STORAGE_KEY, theme);
//         } catch {
//             /* le thème reste appliqué pour cette session */
//         }
//     }
//     apply(theme);
//     listeners.forEach((listener) => listener());
// }

// // Applique tout de suite le thème initial
// apply(current);

// // Suit le thème du système tant que l'utilisateur n'a rien choisi
// systemQuery?.addEventListener?.("change", (e) => {
//     if (readStored() === null) update(e.matches ? "dark" : "light", false);
// });

// // Synchronise les autres onglets ouverts
// window.addEventListener("storage", (e) => {
//     if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
//         update(e.newValue, false);
//     }
// });

// export function setTheme(theme: Theme) {
//     update(theme, true);
// }

// export function toggleTheme() {
//     setTheme(current === "dark" ? "light" : "dark");
// }

// function subscribe(listener: () => void) {
//     listeners.add(listener);
//     return () => {
//         listeners.delete(listener);
//     };
// }

// export function useTheme() {
//     const theme = useSyncExternalStore(
//         subscribe,
//         () => current,
//         () => "light" as Theme
//     );
//     return { theme, setTheme, toggleTheme };
// }
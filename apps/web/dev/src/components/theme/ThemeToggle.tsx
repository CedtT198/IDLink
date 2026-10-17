// import { useTheme } from "@/util/theme";

// /** Bouton de bascule clair / sombre : lune en mode clair, soleil en mode sombre. */
// export function ThemeToggle() {
//     const { theme, toggleTheme } = useTheme();
//     const isDark = theme === "dark";
//     const label = isDark ? "Switch to light mode" : "Switch to dark mode";

//     return (
//         <button
//             type="button"
//             className="btn btn-icon btn-sm btn-outline-secondary rounded-pill"
//             onClick={toggleTheme}
//             aria-label={label}
//             title={label}
//         >
//             <i className={`bx ${isDark ? "bx-sun" : "bx-moon"}`} />
//         </button>
//     );
// }
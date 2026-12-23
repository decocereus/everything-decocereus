export const THEME_KEY = "portfolio-theme";

/** Runs before the first paint, so a saved dark theme never flashes light. */
export const THEME_BOOT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

/** Switches the page and remembers the choice. Browser only. */
export function toggleTheme() {
  const { dataset } = document.documentElement;
  dataset.theme = dataset.theme === "dark" ? "light" : "dark";
  window.localStorage.setItem(THEME_KEY, dataset.theme);
}

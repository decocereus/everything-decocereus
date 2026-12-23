"use client";

import { toggleTheme } from "@/lib/theme.ts";
import styles from "./theme-toggle.module.css";

/** Both icons render; CSS shows the one for the theme you'd switch to. */
export function ThemeToggle() {
  return (
    <button
      aria-label="Switch between light and dark"
      className={styles.toggle}
      onClick={toggleTheme}
      title="Switch theme"
      type="button"
    >
      <svg aria-hidden="true" className={styles.moon} viewBox="0 0 20 20">
        <path d="M15.6 12.6A6.6 6.6 0 0 1 7.4 4.4 6.6 6.6 0 1 0 15.6 12.6Z" />
      </svg>
      <svg aria-hidden="true" className={styles.sun} viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="3.1" />
        <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M15.8 4.2l-1.4 1.4M5.6 14.4l-1.4 1.4" />
      </svg>
    </button>
  );
}

import Link from "next/link";
import { PORTFOLIO_CONTACT } from "@/lib/constants.ts";
import { Mark } from "./icons.tsx";
import styles from "./portfolio.module.css";
import { ThemeToggle } from "./theme-toggle.tsx";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.mast}>
        <Link
          aria-label="decocereus home"
          className={styles.brand}
          href="/#start"
        >
          <Mark />
          decocereus
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <Link href="/#desk">On my desk</Link>
          <Link href="/#work">Work</Link>
          <Link href="/#lore">Lore</Link>
          <Link className={styles.skillsLink} href="/skills">
            Skills
          </Link>
        </nav>
        <div className={styles.mastEnd}>
          <ThemeToggle />
          <Link className={styles.touch} href="/#contact">
            {PORTFOLIO_CONTACT.cta.button}
          </Link>
        </div>
      </div>
    </header>
  );
}

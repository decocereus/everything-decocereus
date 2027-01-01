import Link from "next/link";
import type { ReactNode } from "react";
import { PORTFOLIO_CONTACT } from "@/lib/constants.ts";
import { SITE } from "@/lib/site.ts";
import { Header } from "./header.tsx";
import styles from "./skills.module.css";

export default function SkillsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <footer className={styles.footer}>
        <Link href="/">{SITE.name}</Link>
        <Link href="/#contact">
          {PORTFOLIO_CONTACT.cta.button} <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </div>
  );
}

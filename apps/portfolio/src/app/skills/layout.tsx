import type { ReactNode } from "react";
import { Header } from "@/components/portfolio/header.tsx";
import styles from "./skills.module.css";

export default function SkillsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
    </div>
  );
}

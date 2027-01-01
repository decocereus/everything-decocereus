import Image from "next/image";
import Link from "next/link";
import { SKILL_GUIDES, skillInstall } from "@/lib/constants.ts";
import { CopyBlock } from "./copy-block.tsx";
import styles from "./skill-list.module.css";

export function SkillArrow() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="24"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function SkillList() {
  return (
    <ul className={styles.list}>
      {SKILL_GUIDES.map(({ slug, name, summary }) => (
        <li key={slug}>
          <Link className={styles.row} href={`/skills/${slug}`}>
            <Image alt="" height={80} src={`/skills/${slug}.svg`} width={80} />
            <div>
              <h2>{name}</h2>
              <p>{summary}</p>
            </div>
            <span className={styles.open}>
              Guide <SkillArrow />
            </span>
          </Link>
          <CopyBlock
            compact
            label="Install command"
            terminal
            text={skillInstall(slug).command}
          />
        </li>
      ))}
    </ul>
  );
}

import Image from "next/image";
import { InterestPopover } from "@/components/portfolio/interest-popover.tsx";
import { SKILLS } from "@/lib/constants.ts";
import { SITE } from "@/lib/site.ts";
import { pageMetadata } from "./metadata.ts";
import { SkillList } from "./skill-list.tsx";
import styles from "./skills.module.css";

export const metadata = pageMetadata(
  `${SKILLS.title} | ${SITE.name}`,
  SKILLS.description,
  "/skills"
);

export default function Skills() {
  return (
    <>
      <div className={styles.band}>
        <div className={styles.intro}>
          <h1>{SKILLS.title}</h1>
          <p>{SKILLS.intro}</p>
          <div className={styles.books}>
            <Image
              alt=""
              height={245}
              loading="eager"
              src="/skills/books.svg"
              width={303}
            />
            <InterestPopover
              interest="cat"
              label="Meet my cat"
              spot={{ inset: 0 }}
            />
          </div>
        </div>
      </div>
      <div className={styles.directory}>
        <SkillList />
      </div>
    </>
  );
}

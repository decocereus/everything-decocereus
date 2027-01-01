import Image from "next/image";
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
          <h1>
            AI <em className="underline-stroke">skills.</em>
          </h1>
          <p>{SKILLS.intro}</p>
          <Image
            alt="An orange cat asleep on three books."
            height={245}
            loading="eager"
            src="/skills/books.svg"
            width={303}
          />
        </div>
      </div>
      <div className={styles.directory}>
        <SkillList />
      </div>
    </>
  );
}

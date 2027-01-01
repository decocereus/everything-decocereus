import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SKILL_GUIDES, skillInstall } from "@/lib/constants.ts";
import { SITE } from "@/lib/site.ts";
import { CopyBlock } from "../copy-block.tsx";
import { pageMetadata } from "../metadata.ts";
import { SkillArrow } from "../skill-list.tsx";
import styles from "../skills.module.css";
import { Install } from "./install.tsx";

export function generateStaticParams() {
  return SKILL_GUIDES.map(({ slug }) => ({ slug }));
}

function findGuide(slug: string) {
  return SKILL_GUIDES.find((guide) => guide.slug === slug) ?? notFound();
}

export async function generateMetadata({
  params,
}: PageProps<"/skills/[slug]">) {
  const guide = findGuide((await params).slug);
  return pageMetadata(
    `${guide.name} | AI skills by ${SITE.name}`,
    guide.summary,
    `/skills/${guide.slug}`
  );
}

export default async function Guide({ params }: PageProps<"/skills/[slug]">) {
  const guide = findGuide((await params).slug);
  return (
    <article>
      <div className={styles.band}>
        <div className={styles.guideIntro}>
          <Link className={styles.back} href="/skills">
            <SkillArrow /> All skills
          </Link>
          <div className={styles.heading}>
            <div>
              <h1>{guide.name}</h1>
              <Link className={styles.by} href="/" rel="author">
                By {SITE.name}
              </Link>
            </div>
            <Image
              alt=""
              height={124}
              src={`/skills/${guide.slug}.svg`}
              width={124}
            />
          </div>
        </div>
      </div>
      <div className={styles.guide}>
        <p className={styles.introText}>{guide.intro}</p>
        <Install
          {...skillInstall(guide.slug)}
          requirements={guide.requirements}
        />
        <h2>How to use it</h2>
        <p>{guide.how}</p>
        <CopyBlock label="Example prompt" text={guide.prompt} />
        <p className={styles.tip}>{guide.tip}</p>
      </div>
    </article>
  );
}

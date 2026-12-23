import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import {
  PORTFOLIO_BIO,
  PORTFOLIO_CONTACT,
  PORTFOLIO_DESK_HINT,
  PORTFOLIO_LORE,
  PORTFOLIO_WORK,
} from "@/lib/constants.ts";
import type { GitHubContributions } from "@/lib/github-contributions.ts";
import type { PortfolioFeed } from "@/lib/portfolio-feed.ts";
import { AgentUsage } from "./agent-usage.tsx";
import { Anagram } from "./anagram.tsx";
import { ContactMenu } from "./contact-menu.tsx";
import { DeskScene } from "./desk-scene.tsx";
import { DeskStrip } from "./desk-strip.tsx";
import { GitHubContributionGraph } from "./github-contributions.tsx";
import { ArrowIcon, Mark, SocialIcon } from "./icons.tsx";
import { InterestPopover } from "./interest-popover.tsx";
import { LinkPreviewPopover } from "./link-preview-popover.tsx";
import { MusicPlayerProvider } from "./music-player.tsx";
import styles from "./portfolio.module.css";
import { ThemeToggle } from "./theme-toggle.tsx";

const DESK = readFileSync(join(process.cwd(), "src/assets/desk.svg"), "utf8");

type Paragraph = (typeof PORTFOLIO_BIO)[number];
type Project = (typeof PORTFOLIO_WORK)[number];

function BioSegment({ segment }: { segment: Paragraph["segments"][number] }) {
  if ("href" in segment) {
    return (
      <LinkPreviewPopover href={segment.href} previewKey={segment.preview}>
        {segment.text}
      </LinkPreviewPopover>
    );
  }
  if ("interest" in segment) {
    return (
      <InterestPopover interest={segment.interest}>
        {segment.text}
      </InterestPopover>
    );
  }
  return segment.text;
}

function Bio({ paragraph }: { paragraph: Paragraph }) {
  return (
    <p>
      {paragraph.segments.map((segment) => (
        <BioSegment key={`${paragraph.id}-${segment.text}`} segment={segment} />
      ))}
    </p>
  );
}

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.mast}>
        <a aria-label="decocereus home" className={styles.brand} href="#start">
          <Mark />
          decocereus
        </a>
        <nav aria-label="Main" className={styles.nav}>
          <a href="#desk">On my desk</a>
          <a href="#work">Work</a>
          <a href="#lore">Lore</a>
        </nav>
        <div className={styles.mastEnd}>
          <ThemeToggle />
          <a className={styles.touch} href="#contact">
            {PORTFOLIO_CONTACT.cta.button}
          </a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className={styles.hero} id="start">
      <div className={styles.heroInner}>
        <div className={styles.intro}>
          <h1>
            <em className="underline-stroke">Amartya Singh</em>
          </h1>
          <Bio paragraph={PORTFOLIO_BIO[0]} />
          <ul className={styles.links}>
            {PORTFOLIO_CONTACT.links.map(({ href, label }) => (
              <li key={label}>
                <Link
                  aria-label={label}
                  href={href}
                  rel="noreferrer"
                  target="_blank"
                  title={label}
                >
                  <SocialIcon name={label} />
                </Link>
              </li>
            ))}
            <li>
              <a className={styles.wordLink} href={PORTFOLIO_CONTACT.mailHref}>
                Email
              </a>
            </li>
            <li>
              <a
                className={styles.wordLink}
                href={PORTFOLIO_CONTACT.resumeHref}
              >
                Résumé
              </a>
            </li>
          </ul>
        </div>
        <div className={styles.desk}>
          <DeskScene>
            <div
              // biome-ignore lint/security/noDangerouslySetInnerHtml: our own drawing, written by drawings/desk.mjs
              dangerouslySetInnerHTML={{ __html: DESK }}
            />
          </DeskScene>
          <p className={styles.hint}>{PORTFOLIO_DESK_HINT}</p>
        </div>
      </div>
    </section>
  );
}

function WorkItem({ project }: { project: Project }) {
  return (
    <li>
      <article className={styles.project}>
        <div>
          <h3>
            <Link href={project.href} rel="noreferrer" target="_blank">
              {project.name}
              <ArrowIcon />
            </Link>
          </h3>
          <p className={styles.scope}>{project.scope}</p>
        </div>
        <div className={styles.details}>
          <p>
            {project.summary}
            {"storeHref" in project ? (
              <>
                {" "}
                <Link
                  className={styles.textLink}
                  href={project.storeHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  {project.storeLabel}
                </Link>
                .
              </>
            ) : null}
          </p>
          {"caseStudy" in project ? (
            <details>
              <summary>{project.caseStudy.label}</summary>
              <div className={styles.caseStudy}>
                {project.caseStudy.sections.map((section) => (
                  <section key={section.title}>
                    <h4>{section.title}</h4>
                    <p>{section.body}</p>
                  </section>
                ))}
                <Link
                  className={styles.textLink}
                  href={project.caseStudy.href}
                  rel="noreferrer"
                  target="_blank"
                >
                  {project.caseStudy.linkLabel}
                </Link>
              </div>
            </details>
          ) : null}
          {"sourceHref" in project ? (
            <Link
              className={styles.textLink}
              href={project.sourceHref}
              rel="noreferrer"
              target="_blank"
            >
              View source
            </Link>
          ) : null}
        </div>
        {"image" in project ? (
          <Image
            alt={project.image.alt}
            className={styles.shot}
            height={630}
            sizes="(max-width: 860px) calc(100vw - 40px), 340px"
            src={project.image.src}
            width={1200}
          />
        ) : null}
      </article>
    </li>
  );
}

export function Portfolio({
  contributions,
  feed,
}: {
  contributions: GitHubContributions | null;
  feed: PortfolioFeed;
}) {
  return (
    <MusicPlayerProvider>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <Header />
      <main>
        <Hero />
        <section
          aria-labelledby="desk-title"
          className={styles.paper}
          id="desk"
        >
          <div className={styles.wrap}>
            <div className={styles.biography}>
              {PORTFOLIO_BIO.slice(1).map((paragraph) => (
                <Bio key={paragraph.id} paragraph={paragraph} />
              ))}
            </div>
            <DeskStrip projects={feed.projects} updatedAt={feed.updatedAt} />
          </div>
        </section>
        <section aria-labelledby="work-title" className={styles.milk} id="work">
          <div className={styles.wrap}>
            <div className={styles.workHeading}>
              <h2 id="work-title">
                <em className="underline-stroke">Selected work</em>
              </h2>
              <p>
                A few products and systems I’ve built, from solo tools to
                privacy infrastructure.
              </p>
            </div>
            <ol className={styles.work}>
              {PORTFOLIO_WORK.map((project) => (
                <WorkItem key={project.name} project={project} />
              ))}
            </ol>
          </div>
        </section>
        <section aria-labelledby="lore-title" className={styles.lore} id="lore">
          <div className={styles.wrap}>
            <h2 id="lore-title">{PORTFOLIO_LORE.title}</h2>
            <p>{PORTFOLIO_LORE.story}</p>
            <Anagram />
          </div>
        </section>
        <section aria-label="Activity" className={styles.paper}>
          <div className={`${styles.wrap} ${styles.activity}`}>
            <AgentUsage usage={feed.usage} />
            <GitHubContributionGraph contributions={contributions} />
          </div>
        </section>
        <section
          aria-labelledby="contact-title"
          className={styles.contact}
          id="contact"
        >
          <div className={styles.wrap}>
            <h2 id="contact-title">{PORTFOLIO_CONTACT.cta.title}</h2>
            <p>{PORTFOLIO_CONTACT.cta.body}</p>
            <ContactMenu />
          </div>
        </section>
      </main>
    </MusicPlayerProvider>
  );
}

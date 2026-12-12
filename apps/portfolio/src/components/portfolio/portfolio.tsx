"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PORTFOLIO_WORK } from "@/lib/constants.ts";
import type { GitHubContributions } from "@/lib/github-contributions.ts";
import type { PortfolioFeed } from "@/lib/portfolio-feed.ts";
import { AgentUsage } from "./agent-usage.tsx";
import { DeskStrip } from "./desk-strip.tsx";
import { GitHubContributionGraph } from "./github-contributions.tsx";
import { MusicPlayerProvider } from "./music-player.tsx";
import styles from "./portfolio.module.css";
import { AnagramStory, ThemeToggle } from "./portfolio-interactions.tsx";
import sharedStyles from "./portfolio-shell.module.css";
import {
  Introduction,
  PortfolioHeaderActions,
  PortfolioShell,
} from "./portfolio-shell.tsx";

export function Portfolio({
  contributions,
  feed,
}: {
  contributions: GitHubContributions | null;
  feed: PortfolioFeed;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("portfolio-theme");
    if (storedTheme === "dark") {
      setTheme("dark");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("portfolio-theme", nextTheme);
    setTheme(nextTheme);
  }, [theme]);

  return (
    <MusicPlayerProvider>
      <PortfolioShell theme={theme}>
        <Introduction
          actions={
            <PortfolioHeaderActions
              action={<ThemeToggle onChange={toggleTheme} theme={theme} />}
            />
          }
          theme={theme}
        />
        <DeskStrip projects={feed.projects} updatedAt={feed.updatedAt} />
        <section aria-labelledby="work-title" className={sharedStyles.section}>
          <div className={styles.workHeading}>
            <h2 id="work-title">Selected work</h2>
            <p>
              A few products and systems I’ve built, from solo tools to privacy
              infrastructure.
            </p>
          </div>
          <ol className={styles.workList}>
            {PORTFOLIO_WORK.map((project) => (
              <li key={project.name}>
                <article>
                  <div className={styles.workTitle}>
                    <h3>
                      <Link
                        href={project.href}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span>{project.name}</span>
                        <span aria-hidden="true" className={styles.arrow}>
                          ↗
                        </span>
                      </Link>
                    </h3>
                    {"image" in project ? (
                      <Image
                        alt={project.image.alt}
                        className={styles.workGlimpse}
                        height={62}
                        src={project.image.src}
                        width={118}
                      />
                    ) : null}
                  </div>
                  <div className={styles.workDetails}>
                    <p className={styles.workScope}>{project.scope}</p>
                    <p>
                      {project.summary}
                      {"storeHref" in project ? (
                        <>
                          {" "}
                          <Link
                            className={styles.summaryLink}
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
                      <details className={styles.caseStudy}>
                        <summary>{project.caseStudy.label}</summary>
                        <div className={styles.caseStudyContent}>
                          {project.caseStudy.sections.map((section) => (
                            <section key={section.title}>
                              <h4>{section.title}</h4>
                              <p>{section.body}</p>
                            </section>
                          ))}
                          <Link
                            className={styles.sourceLink}
                            href={project.caseStudy.href}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {project.caseStudy.linkLabel} ↗
                          </Link>
                        </div>
                      </details>
                    ) : null}
                    {"sourceHref" in project ? (
                      <Link
                        className={styles.sourceLink}
                        href={project.sourceHref}
                        rel="noreferrer"
                        target="_blank"
                      >
                        View source ↗
                      </Link>
                    ) : null}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
        <AgentUsage usage={feed.usage} />
        <GitHubContributionGraph contributions={contributions} />
        <AnagramStory theme={theme} />
      </PortfolioShell>
    </MusicPlayerProvider>
  );
}

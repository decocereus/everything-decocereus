"use client";

import { Tabs } from "@base-ui/react/tabs";
import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useCallback, useState } from "react";
import type { DeskProject } from "@/lib/portfolio-feed.ts";
import styles from "./desk-strip.module.css";

const UPDATED_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
  year: "numeric",
});

export function DeskStrip({
  projects,
  updatedAt,
}: {
  projects: DeskProject[];
  updatedAt: string;
}) {
  const [selected, setSelected] = useState(projects[0].id);
  const selectOnHover = useCallback((event: PointerEvent<HTMLElement>) => {
    const { project } = event.currentTarget.dataset;
    if (event.pointerType === "mouse" && project) {
      setSelected(project);
    }
  }, []);

  return (
    <section aria-labelledby="desk-title" className={styles.section}>
      <div className={styles.heading}>
        <h2 id="desk-title">On my desk</h2>
        <p>
          Updated{" "}
          <time dateTime={updatedAt}>
            {UPDATED_FORMATTER.format(new Date(updatedAt))}
          </time>
        </p>
      </div>
      <Tabs.Root onValueChange={setSelected} value={selected}>
        <Tabs.List
          activateOnFocus
          aria-labelledby="desk-title"
          className={styles.strip}
        >
          {projects.map((project) => (
            <Tabs.Tab
              aria-label={project.name}
              className={styles.tile}
              data-project={project.id}
              key={project.id}
              onPointerEnter={selectOnHover}
              value={project.id}
            >
              {project.image ? (
                <Image
                  alt=""
                  className={styles.image}
                  data-fit={project.image.fit}
                  fill
                  sizes="(max-width: 680px) 25vw, 171px"
                  src={project.image.src}
                />
              ) : (
                <span className={styles.paper}>{project.name}</span>
              )}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className={styles.notes}>
          {projects.map((project) => (
            <Tabs.Panel
              className={styles.note}
              keepMounted
              key={project.id}
              tabIndex={-1}
              value={project.id}
            >
              <strong>
                {project.href ? (
                  <Link href={project.href} rel="noreferrer" target="_blank">
                    {project.name} <span aria-hidden="true">↗</span>
                  </Link>
                ) : (
                  project.name
                )}
              </strong>{" "}
              {project.note}
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
    </section>
  );
}

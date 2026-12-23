"use client";

import { Menu } from "@base-ui/react/menu";
import { PORTFOLIO_CONTACT } from "@/lib/constants.ts";
import styles from "./contact-menu.module.css";

export function ContactMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger className={`btn ${styles.trigger}`}>
        {PORTFOLIO_CONTACT.cta.button}
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="start"
          className={styles.positioner}
          side="top"
          sideOffset={10}
        >
          <Menu.Popup className={styles.popup}>
            <Menu.LinkItem
              className={styles.item}
              closeOnClick
              href={PORTFOLIO_CONTACT.links[1].href}
              rel="noreferrer"
              target="_blank"
            >
              {PORTFOLIO_CONTACT.cta.xLabel}
              <span aria-hidden="true">↗</span>
            </Menu.LinkItem>
            <Menu.LinkItem
              className={styles.item}
              closeOnClick
              href={PORTFOLIO_CONTACT.mailHref}
            >
              {PORTFOLIO_CONTACT.cta.emailLabel}
              <span aria-hidden="true">↗</span>
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

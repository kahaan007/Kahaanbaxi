"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { analyticsAttrs } from "@/lib/analytics";
import { primaryNav } from "@/lib/navigation";
import styles from "./SiteHeader.module.css";

type Props = {
  ownerName: string;
  /** Path of the current page, to mark its nav link. */
  currentPath?: string;
};

/** Matches the breakpoint in SiteHeader.module.css where the links fold into the menu button. */
const MENU_QUERY = "(max-width: 720px)";

/**
 * The 48px header. Wide screens show the links inline; phones and small tablets
 * fold them behind a menu button that opens a full-screen panel in the house style.
 */
export function SiteHeader({ ownerName, currentPath }: Props) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Each page renders its own header, so a page change starts with the menu closed;
  // links also close it straight away for a same-page tap.

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    root.dataset.menu = "open";

    // Escape closes; Tab stays inside the header while the panel covers the page.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key !== "Tab" || !headerRef.current) return;
      const focusables = Array.from(headerRef.current.querySelectorAll<HTMLElement>("a[href], button")).filter(
        (el) => el.offsetParent !== null,
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active ? headerRef.current.contains(active) : false;
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    // Turning a phone sideways past the breakpoint shows the inline links again.
    const media = window.matchMedia(MENU_QUERY);
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onMediaChange);
      root.style.overflow = previousOverflow;
      delete root.dataset.menu;
    };
  }, [open, close]);

  return (
    // The slot keeps the header's 48px in the page when the open header pins to the top,
    // so the page behind the menu doesn't jump.
    <div className={styles.slot}>
      <header ref={headerRef} className={styles.header} data-open={open ? "true" : undefined}>
        <Link
          href="/"
          className={styles.brand}
          onClick={() => setOpen(false)}
          {...analyticsAttrs("navigation_click", { link_text: ownerName, nav_location: "header_brand" })}
        >
          {ownerName}
        </Link>
        <nav aria-label="Primary" className={styles.nav}>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="visually-hidden">Menu</span>
            <span aria-hidden="true" className={styles.bars}>
              <span className={styles.bar} />
              <span className={styles.bar} />
            </span>
          </button>
          <ul id={menuId} className={styles.list}>
            {primaryNav.map((item, index) => (
              <li key={item.href} className={styles.item} style={{ "--index": index } as React.CSSProperties}>
                <Link
                  href={item.href}
                  className={styles.link}
                  aria-current={currentPath === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  {...analyticsAttrs("navigation_click", { link_text: item.label, nav_location: "header" })}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href="https://www.linkedin.com/in/kahaan-baxi-b27883bb/"
          className={styles.social}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kahaan Baxi on LinkedIn"
          {...analyticsAttrs("navigation_click", { link_text: "LinkedIn", nav_location: "header_social" })}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>
          </svg>
        </a>
      </header>
    </div>
  );
}

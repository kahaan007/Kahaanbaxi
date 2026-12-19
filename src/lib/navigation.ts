/**
 * Site structure (docs/design/navigation-architecture.md).
 * Routes are added in phase 7; until then the header is not shown on the live site.
 */
export type NavItem = { href: string; label: string };

export const primaryNav: NavItem[] = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/notes", label: "Notes" },
  { href: "/contact", label: "Contact" },
];

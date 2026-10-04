import type { MouseEvent } from "react";
import { Link, NavLink } from "react-router";
import { APP_ROUTES } from "../routing/routes";

const primaryLinks = [
  { to: APP_ROUTES.explorer, label: "Styles" },
  { to: APP_ROUTES.compare, label: "Compare" },
  { to: APP_ROUTES.evolution, label: "Evolution" },
  { to: APP_ROUTES.methodology, label: "Methodology" },
] as const;

/** Height of the sticky header pinned at the top of the viewport, if any. */
function getStickyHeaderHeight() {
  return Array.from(document.querySelectorAll<HTMLElement>(".site-header, .app-header, .landing-nav"))
    .filter((element) => getComputedStyle(element).position === "sticky")
    .reduce((total, element) => total + element.getBoundingClientRect().height, 0);
}

/**
 * First focusable element of every route: moves keyboard focus past the
 * navigation. It focuses the target directly instead of writing a fragment,
 * so back and forward keep the reading position, and lands below any
 * sticky header.
 */
export function SkipLink({ targetId = "main", label = "Skip to content" }: { targetId?: string; label?: string }) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();
    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - getStickyHeaderHeight() - 8 });
  };

  return (
    <a className="skip-link" href={`#${targetId}`} onClick={handleClick}>
      {label}
    </a>
  );
}

/** Primary research navigation shared by the Compare, Evolution, and Methodology routes. */
export function SiteHeader() {
  return (
    <header className="site-header">
      <SkipLink />
      <Link className="site-brand" to={APP_ROUTES.landing}>
        <span aria-hidden="true">UI</span>
        <strong>Interface Style Research</strong>
      </Link>
      <SiteNav />
    </header>
  );
}

export function SiteNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Research sections" className={className ? `site-nav ${className}` : "site-nav"}>
      {primaryLinks.map((link) => (
        <NavLink
          className={({ isActive }) => (isActive ? "is-active" : undefined)}
          end={link.to !== APP_ROUTES.explorer}
          key={link.to}
          to={link.to}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

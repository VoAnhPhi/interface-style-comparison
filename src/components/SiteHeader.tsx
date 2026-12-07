import type { MouseEvent, ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { APP_ROUTES, PRIMARY_LINKS } from "../routing/routes";
import { getAskRoute } from "./ask/askRoute";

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

type SkipLinkTarget = { targetId: string; label: string };

const DEFAULT_SKIP_LINKS: readonly SkipLinkTarget[] = [{ targetId: "main", label: "Skip to content" }];

type SiteHeaderProps = {
  /** Sticky pins the header while the page scrolls; static leaves it above the page in normal flow. */
  position?: "sticky" | "static";
  /**
   * "content" keeps the brand and links on the shared page frame; "full"
   * keeps them at the viewport gutter, for app shells whose panels run edge
   * to edge.
   */
  frame?: "content" | "full";
  className?: string;
  navClassName?: string;
  /** Pass a link only when its target exists on the page, or it moves nowhere. */
  skipLinks?: readonly SkipLinkTarget[];
  /**
   * Route controls after the navigation, such as the Explorer search. Left
   * out, the header shows its "Explore styles" call to action, as on the
   * landing, so every route has the same header.
   */
  actions?: ReactNode;
  onBrandClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * Primary research navigation shared by every route except Not Found. It
 * renders as a direct child of the page root, where pages measure it with
 * ':scope > .site-header'.
 */
export function SiteHeader({
  position = "sticky",
  frame = "content",
  className,
  navClassName,
  skipLinks = DEFAULT_SKIP_LINKS,
  actions,
  onBrandClick,
}: SiteHeaderProps) {
  const headerClassName = [
    "site-header",
    position === "static" && "site-header--static",
    frame === "full" && "site-header--full",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClassName}>
      {skipLinks.map((link) => (
        <SkipLink key={link.targetId} label={link.label} targetId={link.targetId} />
      ))}
      <Link className="site-brand" onClick={onBrandClick} to={APP_ROUTES.landing}>
        <span aria-hidden="true">UI</span>
        <strong>Interface Style Research</strong>
      </Link>
      <SiteNav className={navClassName} />
      <div className="site-header-actions">
        {/* The local AI trial: dev server only; the build folds this branch away. */}
        {import.meta.env.DEV ? <Link className="site-header-ask" to={getAskRoute()}>Ask AI</Link> : null}
        {actions ?? <Link className="site-header-cta" to={APP_ROUTES.explorer}>Explore styles</Link>}
      </div>
    </header>
  );
}

export function SiteNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Research sections" className={className ? `site-nav ${className}` : "site-nav"}>
      {PRIMARY_LINKS.map((link) => (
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

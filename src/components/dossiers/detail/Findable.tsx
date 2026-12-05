import { useEffect, useRef, type ReactNode } from "react";

/**
 * Read-layer text that stays in the page while it is folded away, so
 * find-in-page reaches it (`hidden="until-found"`) and print shows it. The
 * browser unfolds it in place when a search matches inside. React 19 writes
 * `hidden` as a boolean, so the value is set here instead; browsers without
 * until-found keep it plainly hidden.
 */
export function Findable({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.setAttribute("hidden", "until-found");
  }, []);

  return (
    // Starts as plain `hidden` so the first paint never shows it; the effect turns it into until-found.
    <div aria-label={label} className={className ? `findable ${className}` : "findable"} hidden ref={ref} role="region">
      {children}
    </div>
  );
}

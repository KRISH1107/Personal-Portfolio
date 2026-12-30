"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

type SectionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * Link to a home page section ("/#projects") or its top ("/").
 *
 * On the home page it scrolls there itself: next/link does nothing when the
 * URL already has that hash, or when going from "/#projects" back to "/".
 * Everywhere else, and for any other href, it is a plain Link.
 */
export default function SectionLink({ href, onClick, ...props }: SectionLinkProps) {
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || pathname !== "/") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = href === "/" ? "home" : href.startsWith("/#") ? href.slice(2) : null;
    const section = target ? document.getElementById(target) : null;
    if (!section) return;
    event.preventDefault();
    if (window.location.pathname + window.location.hash !== href) {
      window.history.pushState(null, "", href);
    }
    if (target === "home") window.scrollTo({ top: 0 });
    else section.scrollIntoView();
    // like a native fragment link: Tab continues from the section
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  };

  return <Link {...props} href={href} onClick={handleClick} />;
}

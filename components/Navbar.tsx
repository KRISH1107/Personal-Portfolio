"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SectionLink from "@/components/SectionLink";
import SocialIcon from "@/components/SocialIcon";
import { socials } from "@/lib/socials";

const navLinks = [
  { id: "home", href: "/", label: "Home" },
  { id: "experience", href: "/#experience", label: "Experience" },
  { id: "projects", href: "/#projects", label: "Projects" },
  { id: "skills", href: "/#skills", label: "Skills" },
  { id: "about", href: "/#about", label: "About" },
  { id: "contact", href: "/#contact", label: "Contact" },
];

const iconOrder = ["GitHub", "LinkedIn", "Email"];
const icons = iconOrder.flatMap((label) => socials.filter((s) => s.label === label));

function SocialLinks() {
  return icons.map((social) => {
    const external = social.href.startsWith("http");
    return (
      <a
        key={social.href}
        href={social.href}
        aria-label={social.label}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="nav-icon"
      >
        <SocialIcon label={social.label} />
      </a>
    );
  });
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const [section, setSection] = useState("home");

  const isActive = (id: string) =>
    pathname === "/" ? section === id : pathname.startsWith(`/${id}`);

  // follow the scroll: the current section is the one crossing 40% down the screen
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setSection(current.target.id);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const { id } of navLinks) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav">
      <nav className="nav-bar" aria-label="Main">
        <SectionLink href="/" className="wordmark" aria-label="Duke, Krish Patel home" onClick={() => setOpen(false)}>
          Duke
        </SectionLink>

        <ul className="hidden lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <SectionLink
                href={link.href}
                className="nav-link"
                aria-current={isActive(link.id) ? "true" : undefined}
              >
                {link.label}
              </SectionLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center">
          <SocialLinks />
          <button
            ref={toggleRef}
            type="button"
            className="nav-icon lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              {open ? (
                <path d="M1 1h2v2H1zM3 3h2v2H3zM5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM9 1h2v2H9zM7 3h2v2H7zM3 7h2v2H3zM1 9h2v2H1z" />
              ) : (
                <path d="M1 2h10v2H1zM1 5h10v2H1zM1 8h10v2H1z" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open ? (
        <div id="mobile-menu" className="frame mx-2 mt-1 lg:hidden">
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.href}>
                <SectionLink
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.id) ? "true" : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 text-lg aria-[current=true]:text-sky"
                >
                  <span className="caret text-gold" aria-hidden="true" />
                  {link.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}

import Link from "next/link";
import { socials } from "@/lib/socials";

export default function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-zinc-900 bg-ink">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <p className="text-sm text-zinc-400">© {new Date().getFullYear()} Krish Patel</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-bold text-zinc-300">
          <li>
            <Link href="/hobbies" className="hover:text-gold">
              Hobbies
            </Link>
          </li>
          {socials.map((social) => {
            const isExternal = social.href.startsWith("http");
            return (
              <li key={social.href}>
                <a
                  href={social.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="hover:text-gold"
                >
                  {social.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}

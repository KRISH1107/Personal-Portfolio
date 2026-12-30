import SocialIcon from "@/components/SocialIcon";
import { socials } from "@/lib/socials";

export default function Contact() {
  return (
    <ul className="flex flex-col gap-3">
      {socials.map((social) => {
        const isExternal = social.href.startsWith("http");
        return (
          <li key={social.href}>
            <a
              href={social.href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="frame frame-card flex items-center gap-4"
            >
              <span className="ml-1 h-8 w-8 shrink-0 text-sky">
                <SocialIcon label={social.label} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold">{social.label}</span>
                <span className="block break-words text-zinc-300">{social.handle}</span>
              </span>
              <span className="caret mr-1 text-sky" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

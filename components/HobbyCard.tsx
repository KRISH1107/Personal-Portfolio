import Link from "next/link";
import type { Hobby } from "@/lib/hobbies";

export default function HobbyCard({ hobby }: { hobby: Hobby }) {
  return (
    <article className="frame frame-card frame-link relative flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/item-${hobby.slug}.png`} alt="" width={72} height={72} className="pixelated ml-1 shrink-0" />
      <div className="flex-1">
        <h3 className="title text-xl">
          {hobby.href ? (
            <Link href={hobby.href} className="after:absolute after:inset-0">
              {hobby.title}
            </Link>
          ) : (
            hobby.title
          )}
        </h3>
        <p className="leading-snug text-zinc-200">{hobby.blurb}</p>
      </div>
      {hobby.href ? <span className="caret mr-1 text-sky" aria-hidden="true" /> : null}
    </article>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { GRID } from "@/lib/world";

type AreaHeaderProps = {
  /** Set on home page sections: labels the section and makes the title an h2 */
  id?: string;
  title: string;
  /** Campus place this page is "set" in */
  place: string;
  children?: ReactNode;
  /** Centre column and top row of the artwork crop, in grid pixels */
  view: { x: number; y: number };
  /** Show the character standing on the overlook wall */
  krish?: boolean;
};

/** Page or section header: a close-up of the same campus artwork the home page uses. */
export default function AreaHeader({ id, title, place, children, view, krish }: AreaHeaderProps) {
  const style = {
    "--ax": view.x / GRID.w,
    // vertical offsets are relative to the art *width* because --k is a width
    "--ay": view.y / GRID.w,
  } as CSSProperties;

  const Title = id ? "h2" : "h1";

  return (
    <header className="area" data-krish={krish || undefined} style={style}>
      {krish ? <div className="krish area-krish" aria-hidden="true" /> : null}
      <div className="mx-auto w-full max-w-5xl px-5 pb-5">
        <p className="font-bold text-gold">{place}</p>
        <Title id={id} className="text-5xl sm:text-6xl">
          {title}
        </Title>
        {children ? <p className="mt-2 max-w-2xl text-zinc-100">{children}</p> : null}
      </div>
    </header>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import SectionLink from "@/components/SectionLink";
import { profile } from "@/lib/profile";
import { GRID, places, type Place } from "@/lib/world";

const START = places.findIndex((place) => place.id === "chapel");

const cards = [
  { href: "/#experience", art: "chapel", title: "Experience", sub: "My journey so far" },
  { href: "/#projects", art: "books", title: "Projects", sub: "Explore what I've built" },
  { href: "/#skills", art: "skills", title: "Skills", sub: "What I work with" },
  { href: "/#about", art: "about", title: "About Me", sub: "Learn more about me" },
];

const fireflies = [
  [4, 74, 0], [9, 66, 2.4], [14, 71, 4.1], [30, 73, 1.2],
  [58, 72, 3.3], [67, 74, 5.2], [92, 77, 0.8], [96, 70, 2.9],
];

function placeStyle({ box }: Place): CSSProperties {
  return {
    left: `${(box.x / GRID.w) * 100}%`,
    top: `${(box.y / GRID.h) * 100}%`,
    width: `${(box.w / GRID.w) * 100}%`,
    height: `${(box.h / GRID.h) * 100}%`,
  };
}

export default function CampusHero({ xp }: { xp: number }) {
  const [exploring, setExploring] = useState(false);
  const [index, setIndex] = useState(START);
  const enterRef = useRef<HTMLAnchorElement>(null);
  const exploreRef = useRef<HTMLButtonElement>(null);
  const place = places[index];

  const move = useCallback((step: number) => {
    setIndex((current) => (current + step + places.length) % places.length);
  }, []);

  const start = () => {
    window.scrollTo({ top: 0 });
    setIndex(START);
    setExploring(true);
  };
  const stop = useCallback(() => {
    setExploring(false);
    // the button is `visibility: hidden` until the next frame
    requestAnimationFrame(() => exploreRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (!exploring) return;
    enterRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
      if (step) {
        event.preventDefault();
        move(step);
        enterRef.current?.focus({ preventScroll: true });
      } else if (event.key === "Escape") {
        stop();
      }
    };
    // scrolling on to the next section ends the tour and frees the arrow keys
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.6) setExploring(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [exploring, move, stop]);

  const focusX = exploring ? (place.box.x + place.box.w / 2) / GRID.w : 0.53;

  // pan down towards places high in the picture, up towards low ones
  const isKrish = place.id === "krish";
  const panY = isKrish ? 0 : place.box.y < 230 ? 1 : 0.5;
  // the stage scales from its bottom edge, so a closer zoom lifts the character above the dialogue
  const zoom = exploring && isKrish ? { "--z": 1.7 } : null;

  return (
    <section id="home" className="hero" data-explore={exploring} aria-label="Duke West Campus at sunset">
      <div className="scene">
        <div className="stage" style={{ "--fx": focusX, "--ty": panY, ...zoom } as CSSProperties}>
          <div className="sky-band" />
          <div className="clouds" />
          {/* Pre-scaled pixel art: next/image would resample and blur the grid. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="stage-img"
            src="/art/campus@2x.webp"
            srcSet="/art/campus@2x.webp 1672w, /art/campus@4x.webp 3344w"
            sizes="max(100vw, 178vh)"
            width={1672}
            height={940}
            fetchPriority="high"
            alt="Pixel-art view over Duke's West Campus at sunset: Duke Chapel above a green quad, ringed by Gothic buildings and trees"
          />
          {[1, 2, 3].map((n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={n} className="stage-img lights" src={`/art/lights-${n}.webp`} alt="" />
          ))}
          <div className="banner" />
          <div className="krish" />
          {fireflies.map(([left, top, delay]) => (
            <span
              key={left}
              className="firefly"
              style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
            />
          ))}

          {places.map((item, i) => {
            const label = (
              <>
                <span className="place-label">
                  {item.place}
                  <small>{item.section}</small>
                </span>
                <span className="place-pin" />
              </>
            );
            // Idle: a mouse shortcut that duplicates the nav, so it stays out of the tab order.
            return exploring ? (
              <button
                key={item.id}
                type="button"
                className="place"
                style={placeStyle(item)}
                aria-pressed={i === index}
                onClick={() => {
                  setIndex(i);
                  enterRef.current?.focus({ preventScroll: true });
                }}
              >
                {label}
              </button>
            ) : (
              <SectionLink
                key={item.id}
                href={item.href}
                className="place"
                data-place={item.id}
                style={placeStyle(item)}
                tabIndex={-1}
                aria-hidden="true"
              >
                {label}
              </SectionLink>
            );
          })}
        </div>
      </div>

      <div className="hero-layout" inert={exploring}>
        <section className="hud-profile frame ui ui-left" aria-label="Player profile">
          <div className="flex flex-col items-center gap-1">
            <div className="avatar" role="img" aria-label="Pixel-art portrait of Krish" />
          </div>
          <div>
            <p className="hud-name font-bold uppercase">{profile.name}</p>
            <p className="mt-1">{profile.school}</p>
            <p>{profile.major}</p>
          </div>
          <p className="hud-name font-bold" title={`Level ${profile.level}: one per year at Duke`}>
            LV.{String(profile.level).padStart(2, "0")}
          </p>
          <div
            className="xp"
            role="meter"
            aria-label={`Progress through ${profile.year} academic year`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={xp}
            title={`${xp}% through the current academic year`}
          >
            <div className="xp-fill" style={{ width: `${xp}%` }} />
          </div>
        </section>

        <SectionLink
          href="/#projects"
          className="hud-quest frame ui ui-right hidden px-1 sm:max-lg:absolute sm:max-lg:right-6 sm:max-lg:top-6 sm:block"
        >
          <span className="flex items-center gap-2 font-bold text-gold">
            <svg viewBox="0 0 9 9" className="h-[1em] w-[1em]" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M4 0h1v2h1v1h1v1h2v1H7v1H6v1H5v2H4V7H3V6H2V5H0V4h2V3h1V2h1z" />
            </svg>
            CURRENT QUEST
          </span>
          <span className="flex items-center justify-between gap-3 whitespace-nowrap">
            {profile.quest}
            <span className="caret" aria-hidden="true" />
          </span>
        </SectionLink>

        <div className="hero-copy ui ui-left">
          <h1>Hi, I’m Krish.</h1>
          <p className="hero-sub">
            <span>I&apos;m a {profile.year} {profile.major} </span>
            <span>
              student at <span className="text-sky">Duke University</span>.
              <i className="hero-cursor" aria-hidden="true" />
            </span>
          </p>
          <button
            ref={exploreRef}
            type="button"
            onClick={start}
            className="btn frame frame-btn btn-explore max-lg:mt-3"
          >
            <span className="caret" aria-hidden="true" />
            Explore My World
          </button>
        </div>

        <nav className="cards ui ui-down" aria-label="Portfolio areas">
          {cards.map((card) => (
            <SectionLink key={card.href} href={card.href} className="card frame frame-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="card-art"
                data-art={card.art}
                src={`/art/icon-${card.art}.webp`}
                alt=""
              />
              <span>
                <span className="card-title">{card.title}</span>
                <span className="card-sub">{card.sub}</span>
              </span>
              <span className="caret" aria-hidden="true" />
            </SectionLink>
          ))}
        </nav>

        <span className="scroll-cue ui" aria-hidden="true">
          Scroll <span className="caret caret-down" />
        </span>
      </div>

      {exploring ? (
        <div className="dialogue frame" role="dialog" aria-label="Explore campus">
          <div className="flex items-center gap-4 px-1 sm:gap-6 sm:px-3">
            <div className="avatar hidden shrink-0 sm:block" style={{ width: 92 }} />
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="text-sm font-bold text-gold">
                {place.place} <span className="text-zinc-400">{index + 1}/{places.length}</span>
              </p>
              <h2 className="title text-2xl">{place.section}</h2>
              <p className="mt-1 min-h-[3em] leading-snug text-zinc-100">{place.line}</p>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 px-1 sm:px-3">
            <SectionLink ref={enterRef} href={place.href} className="btn frame frame-btn" onClick={() => setExploring(false)}>
              <span className="caret" aria-hidden="true" />
              Enter
            </SectionLink>
            <button type="button" className="btn frame frame-card" onClick={() => move(-1)} aria-label="Previous place">
              <span className="caret caret-left my-1" aria-hidden="true" />
            </button>
            <button type="button" className="btn frame frame-card" onClick={() => move(1)} aria-label="Next place">
              <span className="caret my-1" aria-hidden="true" />
            </button>
            <p className="ml-2 hidden text-sm text-zinc-400 lg:block">
              Arrow keys to travel, Enter to go in, Esc to leave
            </p>
            <button type="button" className="btn frame frame-card ml-auto max-sm:absolute max-sm:top-0 max-sm:right-0 max-sm:text-sm" onClick={stop}>
              Leave
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

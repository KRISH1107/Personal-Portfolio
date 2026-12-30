"use client";

import Image from "next/image";
import { useState } from "react";

type AboutHeadshotProps = {
  remoteSrc: string;
  fallbackSrc: string;
  alt: string;
};

export default function AboutHeadshot({
  remoteSrc,
  fallbackSrc,
  alt,
}: AboutHeadshotProps) {
  const [activeSrc, setActiveSrc] = useState(remoteSrc);
  const [didFallback, setDidFallback] = useState(false);

  return (
    <div className="relative h-44 w-44 shrink-0 overflow-hidden border-4 border-zinc-700 bg-[rgb(70_84_98)]">
      <Image
        src={activeSrc}
        alt={alt}
        fill
        sizes="(max-width: 640px) 160px, 176px"
        preload
        unoptimized
        className="object-cover"
        onError={() => {
          if (!didFallback) {
            setDidFallback(true);
            setActiveSrc(fallbackSrc);
          }
        }}
      />
    </div>
  );
}

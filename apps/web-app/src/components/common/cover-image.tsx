"use client";

import Image from "next/image";
import { useState } from "react";

type CoverImageProps = { src: string; alt: string; sizes: string };

/* The event's one cover image (Q-030). If it fails to load, a plain dark block stays instead of a
   broken image icon; the block has no text, so screen readers skip it. */
export function CoverImage({ src, alt, sizes }: CoverImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative size-full bg-leaf">
      {failed ? null : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
          onError={() => {
            setFailed(true);
          }}
        />
      )}
    </div>
  );
}

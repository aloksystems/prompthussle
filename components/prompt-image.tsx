"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/images/placeholder.svg";

/**
 * next/image wrapper that gracefully falls back to a branded placeholder when
 * a remote image fails to load (broken URL / offline). Keeps the grid aligned
 * because the container keeps its aspect ratio via `fill`.
 */
export function PromptImage({ src, alt, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      src={failed ? PLACEHOLDER : src}
      alt={alt}
      {...props}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}

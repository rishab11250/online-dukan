"use client";

import { useState } from "react";

type ProductImageProps = {
  src?: string;
  alt: string;
  className?: string;
};

const FALLBACK_SRC = "/images/logo.webp";

export default function ProductImage({ src, alt, className }: ProductImageProps) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SRC);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== FALLBACK_SRC) {
          setImgSrc(FALLBACK_SRC);
        }
      }}
    />
  );
}

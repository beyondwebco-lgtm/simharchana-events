"use client";

import { useEffect, useState } from "react";
import { getImageBlob, isIndexedDbImage } from "@/lib/imageStore";
import { ImageOff } from "lucide-react";

interface ResolvedImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}

export function ResolvedImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  loading = "lazy",
}: ResolvedImageProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(() => {
    if (!src) return null;
    if (isIndexedDbImage(src)) return null;
    return src;
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    setFailed(false);

    if (!src) {
      setResolvedUrl(null);
      return;
    }

    if (!isIndexedDbImage(src)) {
      setResolvedUrl(src);
      return;
    }

    setResolvedUrl(null);
    getImageBlob(src)
      .then((blob) => {
        if (!active) return;
        if (!blob) {
          setFailed(true);
          return;
        }
        createdObjectUrl = URL.createObjectURL(blob);
        setResolvedUrl(createdObjectUrl);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
      });

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-cream text-warm-grey/70"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-5 w-5" strokeWidth={1.4} />
        <span className="text-[10px] tracking-[0.16em] uppercase">
          Image unavailable
        </span>
      </div>
    );
  }

  if (!resolvedUrl) {
    return <div className="h-full w-full animate-pulse bg-cream" aria-hidden="true" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedUrl}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

"use client";

import { getInitials } from "@/lib/utils";
import { useState } from "react";

const COLORS = ["bg-teal-600", "bg-orange-500", "bg-indigo-500", "bg-rose-500", "bg-emerald-600", "bg-sky-600"];

export default function Avatar({
  name,
  size = 32,
  src,
}: {
  name: string;
  size?: number;
  src?: string | null;
}) {
  const color = COLORS[name.length % COLORS.length];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white ${color}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {src && failedSrc !== src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
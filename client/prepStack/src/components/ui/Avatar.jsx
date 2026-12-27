import React, { useState } from "react";

const WARM_PALETTES = [
  { bg: "#6E3522", fg: "#FBE9E2" }, // Burnt Terracotta
  { bg: "#4D5F56", fg: "#EBF2EE" }, // Deep Sage
  { bg: "#7B5320", fg: "#FDF3E2" }, // Warm Ochre
  { bg: "#4F5A62", fg: "#EDF1F3" }, // Muted Slate
  { bg: "#6B423D", fg: "#F7ECEA" }, // Dusty Clay
  { bg: "#5D5736", fg: "#F4F2E8" }, // Olive Stone
];

function getInitials(name = "U") {
  if (!name || typeof name !== "string") return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getPalette(seed = "U") {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return WARM_PALETTES[Math.abs(hash) % WARM_PALETTES.length];
}

function Avatar({
  src,
  name = "User",
  className = "w-10 h-10 rounded-full",
  style = {},
  textClassName = "text-xs font-bold",
  alt,
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const palette = getPalette(name || "User");
  const initials = getInitials(name);
  const canShowImage = Boolean(src) && failedSrc !== src;

  if (canShowImage) {
    return (
      <img
        src={src}
        alt={alt || name}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className={`object-cover bg-[#1d1c19] shrink-0 ${className}`}
        style={style}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt || name}
      className={`flex items-center justify-center shrink-0 select-none ${className} ${textClassName}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        ...style,
      }}
    >
      {initials}
    </div>
  );
}

export default Avatar;

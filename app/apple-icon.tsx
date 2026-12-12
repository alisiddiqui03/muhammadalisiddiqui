import { ImageResponse } from "next/og";
import { emblemSvg } from "@/lib/brand/emblem";

/* iOS home screen and bookmark icon. iOS fills any transparency with black
   and rounds the corners itself, so the emblem sits on the obsidian ground
   at a slightly smaller scale, rendered to a crisp 180px PNG at build time. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const svg = emblemSvg({ idPrefix: "apple", background: "#0B0D10", scale: 0.8 });
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return new ImageResponse(<img src={src} width={180} height={180} alt="" />, size);
}

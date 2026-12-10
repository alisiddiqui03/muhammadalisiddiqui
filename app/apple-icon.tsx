import { ImageResponse } from "next/og";
import { monogramSvg } from "@/lib/brand/monogram";

/* iOS home screen / bookmark icon: the same monogram, full bleed (iOS
   rounds the corners itself), rendered to a crisp 180px PNG at build time. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const src = `data:image/svg+xml;base64,${Buffer.from(monogramSvg({ bleed: true })).toString("base64")}`;
  return new ImageResponse(
    <img src={src} width={180} height={180} alt="" />,
    size,
  );
}

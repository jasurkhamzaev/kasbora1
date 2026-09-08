import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * Generates an absolute, 100% valid URL for the student's Skill Passport.
 * Works seamlessly in both production (kasbora.uz) and development/preview environments.
 */
export function passportUrl(username: string): string {
  const cleanUser = encodeURIComponent((username || "alikarimov").trim());
  if (typeof window !== "undefined" && window.location && window.location.origin) {
    const origin = window.location.origin.replace(/\/$/, "");
    const pathname = window.location.pathname.replace(/\/$/, "");
    return `${origin}${pathname}/#/p/${cleanUser}`;
  }
  return `https://kasbora.uz/#/p/${cleanUser}`;
}

export interface QrCodeProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  darkColor?: string;
  lightColor?: string;
}

/**
 * Dedicated, 100% valid scannable QR Code component.
 * Rendered using the industry-standard 'qrcode' engine with high error correction ('M' or 'H'),
 * crisp contrast, and pixel-perfect high-DPI scaling for smartphone camera scanning.
 */
export default function QrCode({
  value,
  size = 92,
  label = "KASBORA Skill Passport QR",
  className = "",
  errorCorrectionLevel = "M",
  darkColor = "#0D2B20",
  lightColor = "#FFFFFF",
}: QrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isSubscribed = true;
    const targetValue = value || passportUrl("alikarimov");

    QRCode.toDataURL(targetValue, {
      width: Math.max(300, size * 3), // High-resolution raster for crisp scanning
      margin: 1,
      errorCorrectionLevel,
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (isSubscribed) {
          setDataUrl(url);
          setHasError(false);
        }
      })
      .catch((err) => {
        console.error("QR Code generation error:", err);
        if (isSubscribed) setHasError(true);
      });

    return () => {
      isSubscribed = false;
    };
  }, [value, size, errorCorrectionLevel, darkColor, lightColor]);

  if (hasError) {
    return (
      <div
        className={`rounded-md border border-line bg-white flex items-center justify-center font-mono text-[10px] text-coral p-1 text-center ${className}`}
        style={{ width: size, height: size }}
        aria-label={label}
      >
        QR Error
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`rounded-md border-[1.5px] border-ink bg-white shrink-0 animate-pulse ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`relative inline-block shrink-0 group ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={dataUrl}
        width={size}
        height={size}
        alt={label}
        title={`${label} (${value})`}
        loading="lazy"
        className="rounded-md border-[1.5px] border-ink bg-white shrink-0 block transition-transform duration-200 group-hover:scale-105"
        style={{
          imageRendering: "pixelated",
          boxShadow: "2px 2px 0 0 rgba(10,61,45,0.25)",
        }}
      />
    </div>
  );
}

// Named alias for convenience across legacy components
export { QrCode as QrReal };

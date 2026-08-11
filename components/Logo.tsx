import Image from "next/image";
import Link from "next/link";

/**
 * Logo — BAN wordmark + icon lockup.
 * Location: /components/Logo.tsx
 * Typography mirrors the official raster logo (uppercase, charcoal + BAN Blue accent).
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Blockchain Association of Namibia, home">
      <span className="relative block h-9 w-9 overflow-hidden rounded-lg bg-white ring-1 ring-base-300">
        <Image
          src="/brand/logo-icon.jpeg"
          alt=""
          fill
          sizes="36px"
          className="object-cover"
          priority
        />
      </span>
      {!compact && (
        <span className="ban-wordmark text-[0.62rem] sm:text-[0.68rem]">
          <span className="ban-wordmark-line">Blockchain</span>
          <span className="ban-wordmark-line">Association of</span>
          <span className="ban-wordmark-accent">Namibia</span>
        </span>
      )}
    </Link>
  );
}

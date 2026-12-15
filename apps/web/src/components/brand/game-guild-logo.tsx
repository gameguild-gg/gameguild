import { Link } from "@/i18n/navigation";
import Image from "next/image";

export function GameGuildMark({ className }: { className: string }) {
  return (
    <Image
      src="/assets/brand/gameguild-mark.svg"
      alt=""
      width={36}
      height={36}
      unoptimized
      className={className}
    />
  )
}

/** The dark-background GameGuild lockup that links home from auth screens. */
export function GameGuildLogo({
  locale = "en-US",
  href,
  className = "",
}: {
  locale?: string;
  href?: string;
  className?: string;
}) {
  // Offset the trailing clear space in the SVG so the visible mark stays centered.
  return (
    <Link
      href={href ?? `/${locale}`}
      className={`inline-flex translate-x-5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent [@media(max-width:639px)_and_(max-height:640px)]:translate-x-4 ${className}`}
      translate="no"
    >
      <Image
        src="/assets/brand/gameguild-logo-reversed.svg"
        alt="GameGuild"
        width={186}
        height={43}
        unoptimized
        loading="eager"
        className="h-auto w-[186px] [@media(max-width:639px)_and_(max-height:640px)]:w-40"
      />
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  href?: string;
}

const sizes = {
  sm: { img: 20, text: "text-sm" },
  md: { img: 28, text: "text-base" },
  lg: { img: 36, text: "text-lg" },
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className,
  href = "/",
}: BrandLogoProps) {
  const { img, text } = sizes[size];

  const inner = (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur border border-white/30 shadow-sm hover:shadow-md transition-shadow",
        className
      )}
    >
      <Image
        src="/brand/rakta-logo.png"
        alt="Rakta"
        width={img}
        height={img}
        className="object-contain"
        priority
      />
      {showWordmark && (
        <span
          className={cn(
            "font-heading font-bold tracking-tight text-[#0B3A8D]",
            text
          )}
        >
          Rakta
        </span>
      )}
    </span>
  );

  return href ? <Link href={href}>{inner}</Link> : inner;
}

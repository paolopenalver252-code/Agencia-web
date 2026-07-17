import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="POTENARIS — Inicio"
      className={cn(
        "group relative inline-flex items-center transition-opacity hover:opacity-90",
        className
      )}
    >
      <span className="relative flex items-center justify-center rounded-lg bg-white p-1.5 shadow-[0_1px_0_0_rgba(255,255,255,0.4)_inset]">
        <span className="absolute inset-0 rounded-lg bg-accent-400/20 blur-md opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <Image
          src="/logo.png"
          alt="POTENARIS — AI Growth Systems"
          width={1024}
          height={1024}
          priority
          className="relative h-9 w-9 object-contain"
        />
      </span>
    </Link>
  );
}

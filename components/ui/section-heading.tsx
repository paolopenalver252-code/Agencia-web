"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { revealUp, revealCamera } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils";

const sizes = {
  md: "text-[34px] md:text-[46px]",
  lg: "text-[42px] md:text-[62px]",
  xl: "text-[52px] md:text-[84px]",
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  size = "md",
  layout = "stack",
  className,
  titleClassName,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  size?: "md" | "lg" | "xl";
  layout?: "stack" | "split";
  className?: string;
  titleClassName?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (eyebrowRef.current) revealUp(eyebrowRef.current, { delay: 0, reducedMotion });
      if (titleRef.current) revealCamera(titleRef.current, { delay: 0.08, reducedMotion });
      if (descRef.current) {
        revealUp(descRef.current, { delay: layout === "split" ? 0.18 : 0.16, reducedMotion });
      }
    },
    { scope: rootRef, dependencies: [layout, reducedMotion] }
  );

  if (layout === "split") {
    return (
      <div ref={rootRef} className={cn("grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6", className)}>
        <div className="flex flex-col gap-5 lg:col-span-7">
          {eyebrow && (
            <div ref={eyebrowRef}>
              <Eyebrow>{eyebrow}</Eyebrow>
            </div>
          )}
          <h2
            ref={titleRef}
            className={cn(
              "font-display text-fg max-w-[16ch] font-normal leading-[1.02] text-balance",
              sizes[size],
              titleClassName
            )}
          >
            {title}
          </h2>
        </div>
        {description && (
          <p
            ref={descRef}
            className="max-w-[38ch] self-end text-[16.5px] leading-[1.75] text-fg-muted lg:col-span-4 lg:col-start-9"
          >
            {description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex flex-col gap-6",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {eyebrow && (
        <div ref={eyebrowRef}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      )}
      <h2
        ref={titleRef}
        className={cn(
          "font-display text-fg max-w-[18ch] font-normal leading-[1.04] text-balance",
          sizes[size],
          titleClassName
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          ref={descRef}
          className={cn(
            "max-w-[44ch] text-[16.5px] leading-[1.75] text-fg-muted",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

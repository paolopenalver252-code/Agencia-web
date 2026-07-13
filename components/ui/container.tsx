import { cn } from "@/lib/utils";

export function Container({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: React.ReactNode;
  // Bounded to plain HTML tag names (not the fully generic React.ElementType)
  // so this doesn't collide with @react-three/fiber's global JSX.IntrinsicElements
  // augmentation (adds `mesh`, `ambientLight`, etc.) introduced by the
  // Cinematic Engine — an unconstrained ElementType resolves to `never` once
  // that merge is in scope.
  as?: keyof HTMLElementTagNameMap;
}) {
  return (
    <Tag className={cn("mx-auto w-full max-w-[1280px] px-6 md:px-10 lg:px-16", className)}>
      {children}
    </Tag>
  );
}

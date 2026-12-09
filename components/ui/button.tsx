import Link from "next/link";
import { Arrow } from "@/components/ui/arrow";
import { cn } from "@/lib/utils";

/**
 * Botón del sistema. Píldora con un solo radio en toda la web.
 *  - primary: azul corporativo, la acción principal (Solicitar propuesta)
 *  - secondary: blanco con borde, la alternativa (Ver proyectos)
 *  - text: enlace con flecha, para acciones terciarias
 *  - inverse / inverse-outline: sobre fondo azul corporativo
 */
type Variant = "primary" | "secondary" | "text" | "inverse" | "inverse-outline";
type Size = "md" | "lg";

type Common = {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
  size?: Size;
  /** Muestra la flecha. "external" la orienta hacia arriba-derecha. */
  arrow?: boolean | "external";
};

type AsLink = Common & {
  href: string;
  /** Abre en una pestaña nueva con rel seguro. */
  external?: boolean;
  type?: never;
  disabled?: never;
  onClick?: never;
};

type AsButton = Common & {
  href?: never;
  external?: never;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
};

const base =
  "group relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[3.25rem] px-6 text-base",
};

const variants: Record<Variant, string> = {
  primary:
    "sheen bg-brand text-white shadow-[0_1px_2px_rgb(17_24_39/0.12),0_8px_20px_-10px_rgb(23_61_99/0.55)] hover:bg-brand-hover hover:shadow-[0_1px_2px_rgb(17_24_39/0.12),0_14px_28px_-12px_rgb(23_61_99/0.6)]",
  secondary: "border border-line-strong bg-surface text-ink hover:border-ink/30 hover:bg-white",
  text: "h-auto rounded-none px-0 text-brand",
  inverse: "sheen bg-white text-brand hover:bg-brand-tint",
  "inverse-outline": "border border-white/35 text-white hover:border-white hover:bg-white/10",
};

export function Button(props: AsLink | AsButton) {
  const { children, className, variant = "primary", size = "md", arrow = false } = props;
  const isText = variant === "text";

  const classes = cn(base, !isText && sizes[size], variants[variant], className);

  const content = (
    <>
      <span className={cn(isText && "link-underline")}>{children}</span>
      {arrow && <Arrow direction={arrow === "external" ? "up-right" : "right"} className="arrow-nudge" />}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a href={props.href} target="_blank" rel="noopener noreferrer" className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={props.type ?? "button"} disabled={props.disabled} onClick={props.onClick} className={classes}>
      {content}
    </button>
  );
}

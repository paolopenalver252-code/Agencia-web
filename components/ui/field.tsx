import { cn } from "@/lib/utils";

/**
 * Campos de formulario. Etiqueta siempre visible,
 * error asociado con aria-describedby y estado aria-invalid.
 */

const control =
  "w-full rounded-xl border border-line-strong bg-canvas px-4 py-3.5 text-base text-ink placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-200 hover:border-ink/25 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15 aria-[invalid=true]:border-danger";

export function Field({
  id,
  label,
  optional,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[0.9375rem] font-medium text-ink">
        {label}
        {optional ? <span className="t-xs font-normal text-muted">Opcional</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="t-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="t-small flex items-start gap-2 text-danger">
          <span aria-hidden className="mt-[0.45rem] inline-block size-1.5 shrink-0 rounded-full bg-current" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-[3.25rem]", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-36 resize-y leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, "h-[3.25rem] appearance-none pr-11", className)} {...props}>
        {children}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 12 8"
        fill="none"
        className="pointer-events-none absolute right-4 top-1/2 size-3 -translate-y-1/2 text-ink"
      >
        <path d="M1 1.5 6 6.5l5-5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </div>
  );
}

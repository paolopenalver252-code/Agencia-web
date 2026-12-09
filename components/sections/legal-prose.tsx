export function LegalProse({ updated, children }: { updated: string; children: React.ReactNode }) {
  return (
    <section className="py-16 md:py-24">
      <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <p className="t-small text-muted lg:col-span-3">Última actualización: {updated}</p>
        <div className="flex max-w-[68ch] flex-col gap-5 text-ink-soft lg:col-span-8 lg:col-start-5 [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_h2]:t-h3 [&_h2]:mt-8 [&_h2]:text-ink [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </section>
  );
}

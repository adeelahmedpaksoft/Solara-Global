export function PageHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <section className="relative overflow-hidden bg-hero py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_85%_30%,rgba(217,180,91,0.16),transparent_70%)]" />
      <div className="container-x relative">
        <span className="eyebrow !text-gold-400">{eyebrow}</span>
        <h1 className="max-w-3xl font-serif text-5xl font-medium leading-tight sm:text-6xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg font-light leading-relaxed text-white/80">{lead}</p>}
      </div>
    </section>
  );
}

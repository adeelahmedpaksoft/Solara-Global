import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { team } from '@/content/site';

export const metadata: Metadata = { title: 'Team' };

export default function TeamPage() {
  return (
    <>
      <PageHero eyebrow="Our people" title="The team behind Solara Global" lead="Experienced professionals committed to running the project with transparency and discipline." />
      <section className="bg-sky-fade py-20">
        <div className="container-x grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m, i) => (
            <article key={i} className="card text-center">
              <div className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-hero font-serif text-4xl text-gold-400 ring-4 ring-gold-200">
                {m.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
              </div>
              <h2 className="mt-5 font-serif text-2xl text-navy-900">{m.name}</h2>
              <p className="text-sm font-medium text-gold-700">{m.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-navy-600">{m.bio}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

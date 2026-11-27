import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';
import { PageHero } from '@/components/PageHero';
import { site } from '@/content/site';

export const metadata: Metadata = { title: 'Contact' };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="We would love to hear from you" lead="Questions about the project or your investment? Send us a message and our team will reply shortly." />
      <section className="bg-sky-fade py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-6">
            {[
              { Icon: Mail, label: 'Email', value: site.contact.email },
              { Icon: Phone, label: 'Phone / WhatsApp', value: site.contact.phone },
              { Icon: MapPin, label: 'Office', value: site.contact.address },
            ].map(({ Icon, label, value }) => (
              <div key={label} className="card flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-800 text-gold-400"><Icon size={20} /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">{label}</p>
                  <p className="mt-1 text-navy-800">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="card !p-8"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}

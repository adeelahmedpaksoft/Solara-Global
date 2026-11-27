import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from './Icons';
import { nav, site } from '@/content/site';

const socials = [
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: LinkedinIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
] as const;

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white/80">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <img src="/logo-full-light.svg" alt="Solara Global" className="h-32 w-auto" />
          <p className="mt-5 max-w-xs font-serif text-xl text-white">{site.tagline}</p>
          <div className="mt-6 flex gap-3">
            {socials.map(({ key, label, Icon }) => (
              <a key={key} href={site.social[key]} aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-gold-400 hover:text-gold-400">
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-gold-300">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/login" className="hover:text-gold-300">
                Investor login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><Mail size={16} className="mt-0.5 shrink-0 text-gold-400" />{site.contact.email}</li>
            <li className="flex gap-3"><Phone size={16} className="mt-0.5 shrink-0 text-gold-400" />{site.contact.phone}</li>
            <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-gold-400" />{site.contact.address}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/55 md:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/legal/privacy" className="hover:text-white">Privacy Notice</Link>
            <Link href="/legal/terms" className="hover:text-white">Terms of Investment</Link>
            <Link href="/legal/risk" className="hover:text-white">Risk Disclosure</Link>
          </div>
        </div>
        <p className="container-x pb-8 text-[11px] leading-relaxed text-white/40">
          Investing involves risk, including the possible loss of capital. Nothing on this website is a guarantee of returns.
        </p>
      </div>
    </footer>
  );
}

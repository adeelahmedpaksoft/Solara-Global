'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CreditCard, Download, FileSignature, FileText, FolderOpen, LayoutDashboard, LogOut, Megaphone, Menu, PieChart, Receipt, ShieldAlert, Upload, Users, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Logo } from './Logo';
import { Loading } from './ui';

type Item = { label: string; href: string; Icon: React.ComponentType<{ size?: number }> };

const NAV: Record<'portal' | 'admin', Item[]> = {
  portal: [
    { label: 'Dashboard Overview', href: '/portal', Icon: LayoutDashboard },
    { label: 'Investment Summary', href: '/portal/investments', Icon: PieChart },
    { label: 'Payment History', href: '/portal/payments', Icon: CreditCard },
    { label: 'Project Updates', href: '/portal/updates', Icon: Megaphone },
    { label: 'Quarterly Reports', href: '/portal/reports', Icon: FileText },
    { label: 'Document Center', href: '/portal/documents', Icon: FolderOpen },
    { label: 'Signed Agreements', href: '/portal/agreements', Icon: FileSignature },
  ],
  admin: [
    { label: 'Overview', href: '/admin', Icon: LayoutDashboard },
    { label: 'Manage Investors', href: '/admin/investors', Icon: Users },
    { label: 'Upload Reports', href: '/admin/reports', Icon: Upload },
    { label: 'Post Updates', href: '/admin/updates', Icon: Megaphone },
    { label: 'View Transactions', href: '/admin/transactions', Icon: Receipt },
    { label: 'Export Data', href: '/admin/export', Icon: Download },
    { label: 'Security Monitoring', href: '/admin/security', Icon: ShieldAlert },
  ],
};

/** Sign-in guard + sidebar layout shared by the investor portal and the admin panel. */
export function DashboardShell({ area, children }: { area: 'portal' | 'admin'; children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (area === 'admin' && user.role !== 'admin') router.replace('/portal');
  }, [loading, user, area, pathname, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (loading || !user || (area === 'admin' && user.role !== 'admin')) {
    return <div className="grid min-h-screen place-items-center bg-navy-50/40"><Loading label="Checking your session…" /></div>;
  }

  const items = NAV[area];
  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <Logo className="h-9" />
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-400">{area === 'admin' ? 'Admin panel' : 'Investor portal'}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {items.map(({ label, href, Icon }) => {
          const active = href === `/${area}` ? pathname === href : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${active ? 'bg-white/10 text-gold-300' : 'text-white/75 hover:bg-white/5 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-5">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-white/55">{user.email}</p>
        <div className="mt-4 flex gap-2">
          <Link href="/" className="btn btn-outline btn-sm flex-1">Website</Link>
          <button onClick={async () => { await logout(); router.replace('/'); }} className="btn btn-outline btn-sm flex-1"><LogOut size={14} /> Sign out</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-50/40 lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      <div className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-5 py-3 text-white lg:hidden">
        <Logo className="h-8" />
        <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85%]">{sidebar}</div>
          <button className="flex-1 bg-black/50 p-4 text-right text-white" onClick={() => setOpen(false)} aria-label="Close menu"><X className="ml-auto" /></button>
        </div>
      )}

      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}

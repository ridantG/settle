import Link from 'next/link';
import LogoutButton from './LogoutButton';

const NAV = [
    { href: '/admin/dashboard', label: 'Overview' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/reports', label: 'Reports' },
];

export default function AdminShell({ active, title, subtitle, children }: { active?: string; title: string; subtitle?: string; children?: React.ReactNode }) {
    return (
        <div className="min-h-screen">
            <header className="bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-8">
                        <Link href="/admin/dashboard" className="font-display text-xl font-bold tracking-wide">
                            <span className="text-green-400">Set</span>tle <span className="ml-1 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gray-300">Admin</span>
                        </Link>
                        <nav className="hidden sm:flex items-center gap-1">
                            {NAV.map(({ href, label }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={active === href ? 'page' : undefined}
                                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active === href ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
                                >
                                    {label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-gray-400 hover:text-white">View site</Link>
                        <LogoutButton className="rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20 disabled:opacity-50" />
                    </div>
                </div>
            </header>
            <main className="page">
                <h1 className="page-title">{title}</h1>
                {subtitle && <p className="page-subtitle">{subtitle}</p>}
                {children && <div className="mt-8">{children}</div>}
            </main>
        </div>
    );
}

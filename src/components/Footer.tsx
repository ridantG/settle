import Link from 'next/link';

// Only routes that actually exist. Add About/Privacy/Terms here once those pages are built.
const links = [
    { href: '/safety', label: 'Safety Center' },
    { href: '/forum', label: 'Community Forum' },
    { href: '/rentals', label: 'Rentals' },
];

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <Link href="/dashboard" className="flex items-center gap-3" aria-label="Settle home">
                    {/* The PNG has wide transparent padding, so crop it inside a fixed box. */}
                    <span className="h-14 w-14 overflow-hidden flex items-center justify-center">
                        <img src="/logo.png" alt="" className="h-14 w-14 scale-[2.6] object-contain" />
                    </span>
                    <span className="text-sm text-gray-500">Find your place. Find your people.</span>
                </Link>
                <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                    {links.map(({ href, label }) => (
                        <Link key={href} href={href} className="text-sm text-gray-500 hover:text-green-600 transition-colors">
                            {label}
                        </Link>
                    ))}
                </nav>
                <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} Settle, Inc.</p>
            </div>
        </footer>
    );
}

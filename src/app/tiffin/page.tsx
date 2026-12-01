import LoggedInHeader from '@/components/LoggedInHeader';
import Link from 'next/link';
import { FaLeaf, FaTruck, FaUtensils } from 'react-icons/fa';

const PERKS = [
    { Icon: FaUtensils, title: 'Home-cooked', text: 'Real home-style food, not takeaway.' },
    { Icon: FaLeaf, title: 'Healthy', text: 'Wholesome meals you can eat every day.' },
    { Icon: FaTruck, title: 'To your doorstep', text: 'Delivered right to where you live.' },
];

export default function TiffinServicePage() {
    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page">
                <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-green-600 to-emerald-500 px-6 py-16 sm:px-12 sm:py-20 text-center text-white">
                    <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-black/10 blur-2xl" />
                    <span className="relative inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest">Coming soon</span>
                    <h1 className="relative mt-5 font-display text-4xl sm:text-5xl font-extrabold tracking-tight">Settle Tiffin Service</h1>
                    <p className="relative mt-4 max-w-xl mx-auto text-lg text-green-50">
                        Delicious, home-cooked meals delivered right to your doorstep. The perfect way to truly <em>settle</em> in without the hassle of cooking.
                    </p>
                    <Link href="/dashboard" className="relative mt-8 inline-flex btn bg-white text-green-700 hover:bg-green-50 btn-lg">Back to dashboard</Link>
                </section>

                <section className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {PERKS.map(({ Icon, title, text }) => (
                        <div key={title} className="card p-6">
                            <div className="h-11 w-11 rounded-xl bg-green-50 text-green-700 flex items-center justify-center"><Icon /></div>
                            <h2 className="mt-4 font-semibold text-gray-900">{title}</h2>
                            <p className="mt-1 text-sm text-gray-500">{text}</p>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    );
}

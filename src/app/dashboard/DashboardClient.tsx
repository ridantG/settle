"use client";

import { createClient } from "@/lib/supabase/client";
import { type User } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import type { IconType } from "react-icons";
import {
    FaArrowRight, FaComments, FaCouch, FaHeart, FaHome, FaSearch, FaShieldAlt,
    FaUserEdit, FaUserFriends, FaUtensils,
} from "react-icons/fa";

const PrimaryCard = ({ onClick, title, description, Icon, accent }: { onClick: () => void; title: string; description: string; Icon: IconType; accent: string }) => (
    <button
        type="button"
        onClick={onClick}
        className="group relative w-full overflow-hidden text-left card p-7 sm:p-8 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
        <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full ${accent} opacity-10 transition-transform duration-500 group-hover:scale-125`} />
        <div className={`h-14 w-14 rounded-2xl ${accent} text-white flex items-center justify-center shadow-lg`}>
            <Icon className="h-6 w-6" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-900">{title}</h2>
        <p className="mt-2 text-gray-500 max-w-sm">{description}</p>
        <span className="mt-6 inline-flex items-center gap-2 font-semibold text-green-700">
            Get started <FaArrowRight className="transition-transform group-hover:translate-x-1" />
        </span>
    </button>
);

const ShortcutCard = ({ href, title, description, Icon, badge }: { href: string; title: string; description: string; Icon: IconType; badge?: string }) => (
    <Link href={href} className="group card p-5 flex items-start gap-4 transition hover:shadow-md hover:border-green-200">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-green-50 text-green-700 flex items-center justify-center transition group-hover:bg-green-600 group-hover:text-white">
            <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                {title}
                {badge && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">{badge}</span>}
            </h3>
            <p className="mt-0.5 text-sm text-gray-500">{description}</p>
        </div>
    </Link>
);

const STEPS = [
    { Icon: FaUserEdit, title: "Create your profile", text: "Tell us about your lifestyle, habits, and what you're looking for. The more we know, the better the match." },
    { Icon: FaSearch, title: "Discover matches", text: "Our compatibility score ranks the people and places that fit you best, so you see the right ones first." },
    { Icon: FaShieldAlt, title: "Connect securely", text: "When interest is mutual, chat on Settle, arrange a meeting, and move in with confidence." },
];

type DashboardClientProps = {
    user: User;
    profile: { name: string | null; age: number | null; gender: string | null; city: string | null; role: string | null; } | null;
};

export default function DashboardClient({ user, profile }: DashboardClientProps) {
    const router = useRouter();
    const supabase = createClient();

    // The Logic: Set Role -> Check Profile -> Redirect
    const handleNavigation = async (role: 'seeker' | 'lister', destination: string) => {
        const toastId = toast.loading("Setting your preferences...");

        try {
            // 1. Save the role selection to Supabase
            const { data: updatedProfile, error } = await supabase
                .from('profiles')
                .update({ role: role })
                .eq('id', user.id)
                .select()
                .single();

            if (error) throw error;

            toast.dismiss(toastId);

            // 2. Check if the user is fully onboarded
            const isProfileComplete = updatedProfile && updatedProfile.age && updatedProfile.gender && updatedProfile.city;

            if (isProfileComplete) {
                router.push(destination);
            } else {
                // If not ready, go to Onboarding, passing the intended destination
                router.push(`/onboarding?next=${destination}`);
            }

        } catch (error) {
            console.error(error);
            toast.dismiss(toastId);
            toast.error("Could not save your choice. Please try again.");
        }
    };

    const firstName = profile?.name?.split(' ')[0] || 'there';

    return (
        <main className="flex-grow">
            {/* Hero */}
            <section className="relative overflow-hidden bg-linear-to-b from-green-50 to-gray-50">
                <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_at_top_right,rgba(34,197,94,0.15),transparent_55%)]" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-20">
                    <span className="eyebrow">Your dashboard</span>
                    <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">
                        Hi {firstName}, <span className="text-green-600">let&apos;s find your place.</span>
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-gray-500">
                        Tell us what you&apos;re looking for and we&apos;ll rank the most compatible people and homes for you.
                    </p>
                </div>
            </section>

            {/* Primary actions */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <PrimaryCard
                        onClick={() => handleNavigation('seeker', '/seeker-results')}
                        title="Find a Room"
                        description="Browse rooms in shared flats, ranked by how well you'd get along with the people living there."
                        Icon={FaHome}
                        accent="bg-green-600"
                    />
                    <PrimaryCard
                        onClick={() => handleNavigation('lister', '/roommate-results')}
                        title="Find a Roommate"
                        description="Have a place, or about to? Meet compatible people looking for a room like yours."
                        Icon={FaUserFriends}
                        accent="bg-emerald-500"
                    />
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <ShortcutCard href="/likes-you" title="Likes" description="See who's interested in you" Icon={FaHeart} />
                    <ShortcutCard href="/forum" title="Community" description="Ask questions, meet neighbours" Icon={FaComments} />
                    <ShortcutCard href="/rentals" title="Rentals" description="Rent furniture and essentials" Icon={FaCouch} />
                    <ShortcutCard href="/tiffin" title="Tiffin" description="Home-cooked meal delivery" Icon={FaUtensils} badge="Soon" />
                </div>
            </section>

            {/* How it works */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center max-w-2xl mx-auto">
                    <span className="eyebrow">How it works</span>
                    <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">Three steps to a better home</h2>
                </div>
                <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {STEPS.map(({ Icon, title, text }, i) => (
                        <li key={title} className="card p-7">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-green-600 text-white flex items-center justify-center shadow-md shadow-green-600/20">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <span className="font-display text-4xl font-extrabold text-gray-100">0{i + 1}</span>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-gray-900">{title}</h3>
                            <p className="mt-2 text-gray-500 leading-relaxed">{text}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Founder's note */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <figure className="relative overflow-hidden rounded-3xl bg-gray-900 text-white p-8 sm:p-12 md:flex items-center gap-12">
                    <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-green-500/20 blur-3xl" />
                    <div className="relative shrink-0 flex md:flex-col items-center gap-4 md:w-56">
                        <div className="h-24 w-24 md:h-40 md:w-40 rounded-full ring-4 ring-white/10 overflow-hidden bg-gray-700">
                            <img src="/founder.jpeg" alt="Ridant Gunjar" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        </div>
                        <figcaption className="md:text-center">
                            <p className="font-display text-lg font-bold">Ridant Gunjar</p>
                            <p className="text-sm text-green-400">Founder &amp; CEO</p>
                        </figcaption>
                    </div>
                    <blockquote className="relative mt-8 md:mt-0">
                        <span className="font-display text-7xl leading-none text-green-500/40" aria-hidden="true">&ldquo;</span>
                        <p className="-mt-6 text-lg sm:text-xl leading-relaxed text-gray-200">
                            Finding a home has become a game of chance and risk. We&apos;re changing the rules. Settle was built to eliminate the uncertainty from one of life&apos;s most important decisions. Our commitment is to a community built on trust, deep compatibility, and the simple idea that your home should be a source of strength, not stress. This is the new standard for co-living. Welcome.
                        </p>
                    </blockquote>
                </figure>
            </section>
        </main>
    );
}

export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';
import LoggedInHeader from '@/components/LoggedInHeader';
import EmptyState from '@/components/EmptyState';
import Avatar, { photoOf } from '@/components/Avatar';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FaMapMarkerAlt } from 'react-icons/fa';

type Profile = {
    id: string;
    name: string | null;
    age: number | null;
    image_url: string | null;
    avatar_url: string | null;
    city: string | null;
    role: 'seeker' | 'lister' | null;
};

const LikedYouCard = ({ profile }: { profile: Profile }) => {
    const photo = photoOf(profile);
    return (
        <Link
            href={profile.role === 'seeker' ? `/roommate-results/${profile.id}` : `/seeker-results/${profile.id}`}
            className="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
            <div className="relative aspect-[4/5] bg-green-50">
                {photo ? (
                    <img loading="lazy" decoding="async" src={photo} alt={profile.name || 'Settle member'} className="h-full w-full object-cover" />
                ) : (
                    <div className="h-full w-full flex items-center justify-center">
                        <Avatar name={profile.name} className="h-20 w-20 text-2xl" />
                    </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-4 pt-12 text-white">
                    <h3 className="font-semibold truncate">{profile.name || 'Settle member'}{profile.age ? `, ${profile.age}` : ''}</h3>
                    {profile.city && <p className="text-xs text-white/80 flex items-center gap-1"><FaMapMarkerAlt />{profile.city}</p>}
                </div>
            </div>
            <div className="px-4 py-3 text-sm font-semibold text-green-700 group-hover:text-green-800">
                {profile.role === 'lister' ? 'Has a place' : 'Looking for a place'} &rarr;
            </div>
        </Link>
    );
};

async function fetchLikers(userId: string): Promise<Profile[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('likes')
        .select('liker:profiles!likes_liker_id_fkey(id, name, age, image_url, avatar_url, city, role)')
        .eq('liked_id', userId);

    if (error) {
        console.error("Fetch Likers Error:", error);
        return [];
    }

    // The join returns each related profile inside an array; flatten it.
    return data
        .map(item => item.liker)
        .flat()
        .filter((p): p is Profile => p !== null);
}

export default async function LikesYouPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/');

    const likers = await fetchLikers(user.id);

    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page">
                <h1 className="page-title">Who&apos;s interested in you</h1>
                <p className="page-subtitle">
                    {likers.length > 0
                        ? `${likers.length} ${likers.length === 1 ? 'person has' : 'people have'} shown interest. Like them back to start chatting.`
                        : 'People who show interest in you will appear here.'}
                </p>
                <div className="mt-8">
                    {likers.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                            {likers.map(profile => <LikedYouCard key={profile.id} profile={profile} />)}
                        </div>
                    ) : (
                        <EmptyState
                            title="No likes yet"
                            message="A complete profile with a clear photo and an honest bio gives people a reason to say hello."
                            actionText="Edit my profile"
                            actionHref="/preferences"
                        />
                    )}
                </div>
            </main>
        </div>
    );
}

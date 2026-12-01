export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';
import LoggedInHeader from '@/components/LoggedInHeader';
import EmptyState from '@/components/EmptyState';
import Avatar, { photoOf } from '@/components/Avatar';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FaChevronRight } from 'react-icons/fa';

type ChatProfile = { id: string; name: string | null; image_url: string | null; avatar_url?: string | null; city?: string | null };
type MatchWithProfiles = { id: string; user1: ChatProfile; user2: ChatProfile };

async function fetchMatches(userId: string): Promise<MatchWithProfiles[]> {
    const supabase = createClient();
    const { data, error } = await supabase.from('matches').select(`id, user1:profiles!matches_user1_id_fkey(*), user2:profiles!matches_user2_id_fkey(*)`).or(`user1_id.eq.${userId},user2_id.eq.${userId}`);
    if (error) return [];
    return (data as any[]) || [];
}

export default async function ChatsListPage() {
    const { data: { user } } = await createClient().auth.getUser();
    if (!user) redirect('/');
    const matches = await fetchMatches(user.id);

    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page-narrow">
                <h1 className="page-title">Messages</h1>
                <p className="page-subtitle">Everyone you&apos;ve matched with. Say hello!</p>
                <div className="mt-8">
                    {matches.length > 0 ? (
                        <ul className="card divide-y divide-gray-100 overflow-hidden">
                            {matches.map((match) => {
                                const other = match.user1.id === user.id ? match.user2 : match.user1;
                                return (
                                    <li key={match.id}>
                                        <Link href={`/chat/${match.id}`} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-gray-50">
                                            <Avatar src={photoOf(other)} name={other.name} className="h-12 w-12 text-base" />
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-gray-900 truncate">{other.name || 'Settle member'}</p>
                                                <p className="text-sm text-gray-500 truncate">{other.city ? `${other.city} · ` : ''}Open conversation</p>
                                            </div>
                                            <FaChevronRight className="text-gray-300 transition group-hover:text-green-600 group-hover:translate-x-0.5" />
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <EmptyState
                            title="No matches yet"
                            message="When you and someone else are both interested, you'll be able to chat here."
                            actionText="Find matches"
                            actionHref="/dashboard"
                        />
                    )}
                </div>
            </main>
        </div>
    );
}

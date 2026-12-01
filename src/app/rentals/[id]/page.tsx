// File: app/rentals/[id]/page.tsx
// FINAL, UPGRADED VERSION: Now uses the interactive ContactSellerButton.

import { createClient } from '@/lib/supabase/server';
import LoggedInHeader from '@/components/LoggedInHeader';
import { notFound, redirect } from 'next/navigation';
import ContactSellerButton from './ContactSellerButton';
import Avatar, { photoOf } from '@/components/Avatar';
import Link from 'next/link';
import { FaArrowLeft, FaMapMarkerAlt } from 'react-icons/fa';

async function fetchRental(id: string) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('rentals')
        .select('*, owner:profiles(id, name, image_url, avatar_url)')
        .eq('id', id)
        .single();
    if (error) { console.error("Fetch Rental Error:", error); notFound(); }
    return data;
}

export default async function RentalDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/');
    
    const rental = await fetchRental(id);

    const photos: string[] = rental.image_urls?.filter(Boolean) ?? [];

    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page max-w-6xl">
                <Link href="/rentals" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                    <FaArrowLeft /> Back to rentals
                </Link>

                <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Gallery + description */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card overflow-hidden">
                            {photos.length > 0 ? (
                                <img src={photos[0]} alt={rental.title} className="w-full aspect-[16/10] object-cover" />
                            ) : (
                                <div className="w-full aspect-[16/10] bg-gray-100 flex items-center justify-center text-gray-400">No photos</div>
                            )}
                        </div>
                        {photos.length > 1 && (
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                                {photos.slice(1).map((url, i) => (
                                    <a key={url} href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-gray-200">
                                        <img loading="lazy" decoding="async" src={url} alt={`${rental.title}, photo ${i + 2}`} className="aspect-square w-full object-cover transition hover:opacity-90" />
                                    </a>
                                ))}
                            </div>
                        )}
                        <section className="card p-6">
                            <h2 className="text-lg font-bold text-gray-900">Description</h2>
                            <p className="mt-3 text-gray-600 leading-relaxed whitespace-pre-wrap">{rental.description || 'No description provided.'}</p>
                        </section>
                    </div>

                    {/* Price + seller */}
                    <aside className="card p-6 lg:sticky lg:top-24">
                        {rental.category && <span className="chip capitalize">{rental.category}</span>}
                        <h1 className="mt-3 text-2xl font-bold text-gray-900">{rental.title}</h1>
                        {rental.city && <p className="mt-1 text-sm text-gray-500 flex items-center gap-1.5"><FaMapMarkerAlt className="text-gray-400" />{rental.city}</p>}
                        <p className="mt-5 font-display text-4xl font-extrabold text-gray-900">
                            ₹{Number(rental.price).toLocaleString('en-IN')}<span className="text-base font-medium text-gray-500">/month</span>
                        </p>

                        <div className="mt-6 pt-6 border-t border-gray-100 flex items-center gap-3">
                            <Avatar src={photoOf(rental.owner)} name={rental.owner?.name} className="h-12 w-12 text-base" />
                            <div>
                                <p className="text-xs text-gray-500">Listed by</p>
                                <p className="font-semibold text-gray-900">{rental.owner?.name || 'Settle member'}</p>
                            </div>
                        </div>
                        <div className="mt-5">
                            <ContactSellerButton ownerId={rental.owner.id} currentUserId={user.id} />
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

"use client";

import { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FaMapMarkerAlt, FaPlus, FaSearch } from 'react-icons/fa';
import EmptyState from '@/components/EmptyState';

const CATEGORIES = [
    { value: '', label: 'All' },
    { value: 'furniture', label: 'Furniture' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'books', label: 'Books' },
    { value: 'other', label: 'Other' },
];

const RentalCard = ({ rental }: { rental: any }) => (
    <Link href={`/rentals/${rental.id}`} className="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
            {rental.image_urls?.[0] ? (
                <img loading="lazy" decoding="async" src={rental.image_urls[0]} alt={rental.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            ) : (
                <div className="h-full w-full flex items-center justify-center text-sm text-gray-400">No photo</div>
            )}
            {rental.category && (
                <span className="absolute top-3 left-3 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-semibold capitalize text-gray-700">{rental.category}</span>
            )}
        </div>
        <div className="p-4">
            <h3 className="font-semibold text-gray-900 truncate">{rental.title}</h3>
            {rental.city && <p className="mt-0.5 text-sm text-gray-500 flex items-center gap-1"><FaMapMarkerAlt className="text-gray-400" />{rental.city}</p>}
            <p className="mt-3 text-lg font-bold text-gray-900">
                ₹{Number(rental.price).toLocaleString('en-IN')}<span className="text-sm font-normal text-gray-500">/month</span>
            </p>
        </div>
    </Link>
);

export default function RentalsClient({ initialRentals }: { initialRentals: any[] }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
    const activeCategory = searchParams.get('category') || '';

    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams);
        if (value) params.set(key, value);
        else params.delete(key);
        router.push(`${pathname}?${params.toString()}`);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        updateParams('q', searchTerm);
    };

    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                    <h1 className="page-title">Rentals</h1>
                    <p className="page-subtitle">Rent furniture, electronics and essentials from people nearby.</p>
                </div>
                <Link href="/rentals/new" className="btn-primary shrink-0"><FaPlus /> Post a rental</Link>
            </div>

            <form onSubmit={handleSearch} className="mt-8 relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search for a desk, fridge, books…"
                    aria-label="Search rentals"
                    className="input pl-11 pr-28 py-3"
                />
                <button type="submit" className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 py-2">Search</button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                    <button
                        key={c.value}
                        type="button"
                        onClick={() => updateParams('category', c.value)}
                        aria-pressed={activeCategory === c.value}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${activeCategory === c.value ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'}`}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div className="mt-8">
                {initialRentals.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {initialRentals.map(rental => <RentalCard key={rental.id} rental={rental} />)}
                    </div>
                ) : (
                    <EmptyState title="No listings found" message="Nothing matches your search yet. Why not be the first to post something?" actionText="Post a rental" actionHref="/rentals/new" />
                )}
            </div>
        </>
    );
}

"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
    FaMapMarkerAlt, FaBriefcase, FaUtensils, FaSmoking, FaWineGlassAlt, FaPaw,
    FaChevronRight, FaHeart, FaTimes, FaRupeeSign,
} from 'react-icons/fa';

// Profiles carry both the onboarding fields (bio, avatar_url, smoking_habit...) and
// older legacy columns (description, image_url, smokes...). Everything is optional.
export type MatchProfile = {
    id: string;
    name?: string | null;
    age?: number | null;
    gender?: string | null;
    city?: string | null;
    bio?: string | null;
    description?: string | null;
    avatar_url?: string | null;
    image_url?: string | null;
    occupation?: string | null;
    status?: string | null;
    employer_college?: string | null;
    organization?: string | null;
    dietary_preference?: string | null;
    diet?: string | null;
    smoking_habit?: string | null;
    smokes?: boolean | null;
    drinking_habit?: string | null;
    drinks?: boolean | null;
    pets_description?: string | null;
    has_pets?: boolean | null;
    flat_image_urls?: string[] | null;
    preferences?: { budget?: number; city?: string } | null;
    compatibility_score?: number | null;
};

type MatchCardProps = {
    profile: MatchProfile;
    // 'room': the person is offering a place (shown to room seekers).
    // 'roommate': the person is looking for a place (shown to listers).
    variant: 'room' | 'roommate';
    onLike: (id: string) => void;
    onDismiss: (id: string) => void;
    isProcessing: boolean;
};

const fromBool = (value: boolean | null | undefined, yes: string, no: string) =>
    value == null ? null : value ? yes : no;

export function normalize(p: MatchProfile) {
    const occupation = p.occupation || p.status;
    const workplace = p.employer_college || p.organization;
    return {
        name: p.name || 'Settle member',
        photo: p.avatar_url || p.image_url || null,
        about: p.bio || p.description || null,
        work: [occupation, workplace].filter(Boolean).join(' · ') || null,
        city: p.city || p.preferences?.city || null,
        budget: p.preferences?.budget ?? null,
        flatPhotos: p.flat_image_urls?.filter(Boolean) ?? [],
        score: typeof p.compatibility_score === 'number' ? Math.round(p.compatibility_score) : null,
        lifestyle: [
            { Icon: FaUtensils, label: p.dietary_preference || p.diet },
            { Icon: FaSmoking, label: p.smoking_habit || fromBool(p.smokes, 'Smoker', 'Non-smoker') },
            { Icon: FaWineGlassAlt, label: p.drinking_habit || fromBool(p.drinks, 'Drinks', 'Non-drinker') },
            { Icon: FaPaw, label: p.pets_description || fromBool(p.has_pets, 'Has pets', 'No pets') },
        ].filter((item): item is { Icon: typeof FaUtensils; label: string } => Boolean(item.label)),
    };
}

const initials = (name: string) =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');

function Avatar({ src, name, className }: { src: string | null; name: string; className: string }) {
    return src ? (
        <img src={src} alt={name} className={`${className} object-cover`} />
    ) : (
        <div className={`${className} flex items-center justify-center bg-green-100 text-green-700 font-bold`} aria-label={name}>
            {initials(name)}
        </div>
    );
}

function ScoreBadge({ score }: { score: number }) {
    const tone = score > 70 ? 'bg-green-600' : score > 40 ? 'bg-amber-500' : 'bg-gray-500';
    return (
        <span className={`${tone} text-white text-xs font-bold px-2.5 py-1 rounded-full shadow`}>
            {score}% match
        </span>
    );
}

export function CardSkeletons() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8" aria-busy="true" aria-label="Loading matches">
            {[0, 1, 2].map(i => <div key={i} className="h-[30rem] rounded-2xl bg-white border border-gray-200 animate-pulse" />)}
        </div>
    );
}

export default function MatchCard({ profile, variant, onLike, onDismiss, isProcessing }: MatchCardProps) {
    const p = normalize(profile);
    const [photoIndex, setPhotoIndex] = useState(0);
    const href = variant === 'room' ? `/seeker-results/${profile.id}` : `/roommate-results/${profile.id}`;

    // Buttons live inside the card link, so they must not trigger navigation.
    const act = (fn: () => void) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); fn(); };

    const ageGender = [profile.age, profile.gender].filter(Boolean).join(' · ');

    return (
        <Link href={href} className="block h-full group">
            <article className="h-full flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
                {variant === 'room' ? (
                    <div className="relative h-52 bg-gray-100">
                        {p.flatPhotos.length > 0 ? (
                            <img src={p.flatPhotos[photoIndex]} alt={`${p.name}'s place, photo ${photoIndex + 1}`} className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full w-full flex items-center justify-center text-sm text-gray-400">No photos of the place yet</div>
                        )}
                        {p.score !== null && <div className="absolute top-3 left-3"><ScoreBadge score={p.score} /></div>}
                        {p.flatPhotos.length > 1 && (
                            <button
                                type="button"
                                onClick={act(() => setPhotoIndex(i => (i + 1) % p.flatPhotos.length))}
                                aria-label="Next photo"
                                className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/60 hover:bg-black/75 text-white text-xs px-2.5 py-1 rounded-full"
                            >
                                {photoIndex + 1} / {p.flatPhotos.length} <FaChevronRight className="h-2.5 w-2.5" />
                            </button>
                        )}
                        <Avatar src={p.photo} name={p.name} className="absolute -bottom-7 left-5 h-14 w-14 rounded-full border-4 border-white shadow text-lg" />
                    </div>
                ) : (
                    <div className="relative h-24 bg-linear-to-r from-green-500 to-emerald-400">
                        {p.score !== null && <div className="absolute top-3 right-3"><ScoreBadge score={p.score} /></div>}
                        <Avatar src={p.photo} name={p.name} className="absolute -bottom-10 left-5 h-20 w-20 rounded-full border-4 border-white shadow text-2xl" />
                    </div>
                )}

                <div className={`flex-1 flex flex-col px-5 pb-5 ${variant === 'room' ? 'pt-10' : 'pt-12'}`}>
                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-green-700 transition-colors">
                        {p.name}
                        {ageGender && <span className="ml-2 text-base font-medium text-gray-500">{ageGender}</span>}
                    </h2>

                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                        {p.city && <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-gray-400 shrink-0" />{p.city}</p>}
                        {p.work && <p className="flex items-center gap-2"><FaBriefcase className="text-gray-400 shrink-0" /><span className="truncate">{p.work}</span></p>}
                        {variant === 'roommate' && p.budget !== null && (
                            <p className="flex items-center gap-2 font-semibold text-green-700"><FaRupeeSign className="shrink-0" />Budget {p.budget.toLocaleString('en-IN')}/month</p>
                        )}
                    </div>

                    <p className="mt-3 text-sm text-gray-500 line-clamp-3">
                        {p.about || 'No bio yet.'}
                    </p>

                    {p.lifestyle.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Lifestyle">
                            {p.lifestyle.map(({ Icon, label }) => (
                                <li key={label} className="flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                                    <Icon className="text-gray-400" />{label}
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="mt-auto pt-5 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            disabled={isProcessing}
                            onClick={act(() => onDismiss(profile.id))}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
                        >
                            <FaTimes /> Pass
                        </button>
                        <button
                            type="button"
                            disabled={isProcessing}
                            onClick={act(() => onLike(profile.id))}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
                        >
                            <FaHeart /> {isProcessing ? 'Sending…' : 'Interested'}
                        </button>
                    </div>
                </div>
            </article>
        </Link>
    );
}

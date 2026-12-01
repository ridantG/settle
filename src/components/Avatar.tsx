// Shows a profile photo, or the person's initials when there is none.
export default function Avatar({ src, name, className = 'h-10 w-10 text-sm' }: { src?: string | null; name?: string | null; className?: string }) {
    const label = name || 'Settle member';
    if (src) return <img loading="lazy" decoding="async" src={src} alt={label} className={`${className} rounded-full object-cover`} />;
    const initials = label.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');
    return (
        <div role="img" aria-label={label} className={`${className} rounded-full flex items-center justify-center bg-green-100 text-green-700 font-bold shrink-0`}>
            {initials}
        </div>
    );
}

// Profiles store the photo in avatar_url (onboarding) or image_url (older rows).
export const photoOf = (p?: { avatar_url?: string | null; image_url?: string | null } | null) =>
    p?.avatar_url || p?.image_url || null;

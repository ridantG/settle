"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FaSignOutAlt } from 'react-icons/fa';
import { createClient } from '@/lib/supabase/client';

export default function LogoutButton({ className = '' }: { className?: string }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    const logout = async () => {
        setBusy(true);
        await createClient().auth.signOut();
        router.push('/');
        router.refresh();
    };

    return (
        <button type="button" onClick={logout} disabled={busy} className={`inline-flex items-center gap-2 ${className}`}>
            <FaSignOutAlt /> {busy ? 'Logging out…' : 'Log out'}
        </button>
    );
}

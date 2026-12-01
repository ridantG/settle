// File: app/not-found.tsx
// FINAL, DEFINITIVE, AND INTELLIGENT VERSION
// This page now checks the user's auth status and provides a relevant link back to safety.

"use client";

import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useState, useEffect } from 'react';

export default function NotFound() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    // Only create the Supabase client and check auth on the client side.
    // This prevents build errors during static prerendering (e.g. on Vercel).
    useEffect(() => {
        const checkSession = async () => {
            try {
                const supabase = createClient();
                const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
                if (user) {
                    setIsLoggedIn(true);
                }
            } catch {
                // Supabase not configured or unavailable — just show default
            }
            setLoading(false);
        };
        checkSession();
    }, []);

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
            <div className="text-center max-w-lg mx-auto">
                <p className="font-display text-8xl font-extrabold tracking-tight text-green-600">404</p>
                <h1 className="mt-4 text-3xl font-bold text-gray-900">Page not found</h1>
                <p className="mt-4 text-lg text-gray-500">
                    Sorry, we couldn't find the page you were looking for. It might have been moved, deleted, or you may have typed the address incorrectly.
                </p>
                <div className="mt-10">
                    {/* The "smart" button now directs the user to the correct location. */}
                    {!loading && (
                        <Link
                            href={isLoggedIn ? "/dashboard" : "/"}
                            className="btn-primary btn-lg"
                        >
                            {isLoggedIn ? "Go to My Dashboard" : "Go to Homepage"}
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
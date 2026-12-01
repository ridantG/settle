"use client";

import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FaLock } from 'react-icons/fa';
import { GoogleIcon } from '@/components/GoogleIcon';

export default function AdminLoginPage() {
    const supabase = createClient();

    const handleAdminGoogleAuth = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                // After Google sign-in, the callback finalizes the session and sends admins to the dashboard.
                redirectTo: `${location.origin}/auth/callback?next=/admin/dashboard`,
            },
        });

        if (error) {
            console.error('Admin Auth Error:', error.message);
            toast.error('Sign-in failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center p-4 relative overflow-hidden">
            <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-green-500/20 blur-3xl" />
            <div className="relative w-full max-w-md card p-8 sm:p-10 text-center shadow-2xl">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-gray-900 text-green-400 flex items-center justify-center">
                    <FaLock className="h-5 w-5" />
                </div>
                <Link href="/" className="mt-6 inline-block font-display text-3xl font-extrabold tracking-wide text-gray-900">
                    <span className="text-green-600">Set</span>tle
                </Link>
                <h1 className="mt-1 text-lg font-semibold text-gray-600">Admin portal</h1>
                <p className="mt-4 text-sm text-gray-500">Sign in with an authorized Google account to continue.</p>
                <button
                    onClick={handleAdminGoogleAuth}
                    className="mt-8 w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-xl shadow-sm hover:bg-gray-50 transition"
                >
                    <GoogleIcon />
                    Sign in with Google
                </button>
            </div>
            <Link href="/" className="relative mt-6 text-sm text-gray-400 hover:text-white">&larr; Back to Settle</Link>
        </div>
    );
}

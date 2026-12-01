"use client";

import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { GoogleIcon } from '@/components/GoogleIcon';

// Inline SVG icons for feature highlights
const SmartMatchingIcon = () => <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6a2 2 0 11-4 0 2 2 0 014 0zM12 18a2 2 0 11-4 0 2 2 0 014 0zM12 6V3m0 18v-3" /></svg>;
const VerifiedProfilesIcon = () => <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 0118-8.618z" /></svg>;
const SeamlessCommsIcon = () => <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;

export default function LandingPage() {
    const supabase = createClient();
    const router = useRouter();

    const handleGoogleAuth = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        });

        if (error) {
            console.error('Google Auth Error:', error.message);
            toast.error('Google sign-in failed. Please try again.');
        }
    };

    // This effect listens for when a user successfully signs in
    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session) {
                router.push('/dashboard');
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [supabase, router]);

    const features = [
        { Icon: SmartMatchingIcon, title: 'Smart Matching', text: 'Find roommates based on lifestyle, habits, and compatibility.' },
        { Icon: VerifiedProfilesIcon, title: 'Verified Profiles', text: 'Safety is our priority. Connect with people you can trust.' },
        { Icon: SeamlessCommsIcon, title: 'Seamless Chat', text: 'Message your matches directly on our secure platform.' },
    ];

    return (
        <div className="min-h-screen bg-linear-to-b from-green-50 via-white to-white">
            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                <section className="text-center lg:text-left">
                    <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                        Roommates · Rooms · Community
                    </span>
                    <h1 className="mt-6 text-5xl sm:text-6xl font-extrabold tracking-tight text-gray-900">
                        <span className="text-green-600">Set</span>tle
                    </h1>
                    <p className="mt-4 text-2xl sm:text-3xl font-semibold text-gray-700">
                        Find your place. Find your people.
                    </p>
                    <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto lg:mx-0">
                        The modern, secure way to find compatible roommates and quality shared living spaces.
                    </p>
                </section>

                <section className="w-full max-w-md mx-auto bg-white p-8 sm:p-10 rounded-3xl shadow-xl ring-1 ring-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900">Get started</h2>
                    <p className="mt-1 text-gray-500">Sign in or create an account in one click.</p>
                    <button
                        onClick={handleGoogleAuth}
                        className="mt-8 w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-800 font-semibold py-3.5 px-6 rounded-xl text-lg shadow-sm hover:bg-gray-50 hover:shadow transition"
                    >
                        <GoogleIcon />
                        Continue with Google
                    </button>
                    <p className="mt-6 text-xs text-gray-400 text-center">
                        By continuing, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </section>
            </main>

            <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
                {features.map(({ Icon, title, text }) => (
                    <div key={title} className="bg-white p-6 rounded-2xl ring-1 ring-gray-100 shadow-sm">
                        <div className="h-11 w-11 rounded-xl bg-green-50 flex items-center justify-center">
                            <Icon />
                        </div>
                        <h3 className="mt-4 font-bold text-lg text-gray-900">{title}</h3>
                        <p className="mt-1 text-sm text-gray-600">{text}</p>
                    </div>
                ))}
            </section>

            <div className="pb-10 text-center">
                <Link href="/admin/login" className="text-sm text-gray-400 hover:text-green-600 hover:underline">
                    Admin Login
                </Link>
            </div>
        </div>
    );
}

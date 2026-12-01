// File: src/components/LoggedInHeader.tsx
// FINAL, CORRECTED VERSION: Both Logout and Delete Account functions now
// correctly redirect to the main landing page ('/').

"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useState, useEffect, useRef, useMemo } from 'react';
import toast from 'react-hot-toast';
import Avatar, { photoOf } from './Avatar';
import ConfirmModal from './ConfirmModal';

// --- SVG Icon Components ---
const HeartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 20.25l-7.682-7.682a4.5 4.5 0 010-6.364z" /></svg>;
const TiffinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>;
const ChatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>;
const ForumIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
const ProfileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const SwitchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>;
const RentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h16v12H4zM4 16h16M12 4v16" /></svg>;

const NAV_LINKS = [
    { href: '/likes-you', label: 'Likes', Icon: HeartIcon },
    { href: '/chat', label: 'Chats', Icon: ChatIcon },
    { href: '/forum', label: 'Forum', Icon: ForumIcon },
    { href: '/tiffin', label: 'Tiffin', Icon: TiffinIcon },
    { href: '/rentals', label: 'Rent', Icon: RentIcon },
];

// --- Main Header Component ---
export default function LoggedInHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const supabase = useMemo(() => createClient(), []);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [me, setMe] = useState<{ name: string | null; photo: string | null; role: string | null; isAdmin: boolean } | null>(null);

    useEffect(() => {
        (async () => {
            // getSession reads the local session (no network call); middleware already verified it.
            const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
            if (!user) return;
            const { data } = await supabase.from('profiles').select('name, avatar_url, image_url, role, is_admin').eq('id', user.id).single();
            setMe({ name: data?.name ?? user.user_metadata?.full_name ?? null, photo: photoOf(data), role: data?.role ?? null, isAdmin: !!data?.is_admin });
        })();
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        // Corrected redirect to the main landing page
        router.push('/');
        router.refresh();
    };

    const handleDeleteAccount = async () => {
        const toastId = toast.loading("Deleting your account...");
        const response = await fetch('/api/user', { method: 'DELETE' });
        toast.dismiss(toastId);
        if (response.ok) {
            toast.success("Your account has been permanently deleted.");
            // THE FIX IS HERE: Redirecting to the main landing page ('/').
            router.push('/'); 
            router.refresh();
        } else {
            toast.error("Could not delete your account. Please try again.");
        }
        setIsModalOpen(false);
    };

    const handleSwitchRole = async () => {
        setIsDropdownOpen(false);
        const toastId = toast.loading("Switching role...");
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            toast.error("You must be logged in to switch roles.");
            toast.dismiss(toastId);
            return;
        }
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (!profile) {
            toast.dismiss(toastId);
            toast.error("Could not find your profile.");
            return;
        }
        const newRole = profile.role === 'seeker' ? 'lister' : 'seeker';
        const response = await fetch('/api/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: newRole })
        });
        toast.dismiss(toastId);
        if (response.ok) {
            toast.success(`You are now a ${newRole}!`);
            router.push('/dashboard');
            router.refresh();
        } else {
            toast.error("Failed to switch role.");
        }
    };
    
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    return (
        <>
            <header className="bg-white/90 backdrop-blur border-b border-gray-200 px-4 py-3 sticky top-0 z-40">
                <nav className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="font-display text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-wide">
                        <span className="text-green-600">Set</span>tle
                    </Link>
                    <div className="flex items-center gap-1 sm:gap-2">
                        {NAV_LINKS.map(({ href, label, Icon }) => {
                            const active = pathname?.startsWith(href);
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    title={label}
                                    aria-current={active ? 'page' : undefined}
                                    className={`flex items-center gap-2 px-2 lg:px-3 py-2 rounded-lg transition-colors ${active ? 'text-green-700 bg-green-50' : 'text-gray-600 hover:text-green-600 hover:bg-gray-50'}`}
                                >
                                    <Icon />
                                    <span className="sr-only lg:not-sr-only font-medium">{label}</span>
                                </Link>
                            );
                        })}
                        <div className="relative" ref={dropdownRef}>
                            <button onClick={() => setIsDropdownOpen(prev => !prev)} aria-label="Account menu" aria-haspopup="menu" aria-expanded={isDropdownOpen} className="ml-1 rounded-full ring-2 ring-transparent hover:ring-green-200 transition">
                                {me ? <Avatar src={me.photo} name={me.name} className="h-9 w-9 text-sm" /> : <span className="block h-9 w-9 rounded-full bg-gray-100 text-gray-400"><ProfileIcon /></span>}
                            </button>
                            {isDropdownOpen && (
                                <div role="menu" className="absolute right-0 mt-3 w-64 card shadow-xl py-2 z-50">
                                    {me && (
                                        <div className="px-4 pt-2 pb-3 mb-1 border-b border-gray-100">
                                            <p className="font-semibold text-gray-900 truncate">{me.name || 'Your account'}</p>
                                            {me.role && <p className="text-xs text-gray-500 capitalize">{me.role === 'lister' ? 'Has a place' : 'Looking for a place'}</p>}
                                        </div>
                                    )}
                                    <Link href="/preferences" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setIsDropdownOpen(false)}>My Profile</Link>
                                    {me?.isAdmin && <Link href="/admin/dashboard" className="block px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50" onClick={() => setIsDropdownOpen(false)}>Admin panel</Link>}
                                    <button onClick={handleSwitchRole} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                                        <SwitchIcon /> Switch Role
                                    </button>
                                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Logout</button>
                                    <div className="border-t my-2 border-gray-100"></div>
                                    <button onClick={() => { setIsDropdownOpen(false); setIsModalOpen(true); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium">
                                        Delete My Account
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>
            </header>
            <ConfirmModal
                isOpen={isModalOpen}
                title="Delete your account?"
                message="This is permanent. Your profile, matches and messages will be deleted and cannot be recovered."
                confirmText="Delete account"
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleDeleteAccount}
            />
        </>
    );
}
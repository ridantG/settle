// File: app/admin/users/[id]/UserDetailClient.tsx
// FINAL, DEFINITIVE, AND TYPE-SAFE VERSION

"use client";

import { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmModal from '@/components/ConfirmModal';
import Avatar, { photoOf } from '@/components/Avatar';
import { useRouter } from 'next/navigation';
import { type Profile } from '@/lib/schemas'; // <-- THE FIX: Import the single source of truth

export default function UserDetailClient({ profile: initialProfile }: { profile: Profile }) {
    const router = useRouter();
    // This local state is now also strongly typed
    const [profile, setProfile] = useState(initialProfile);
    const [isSaving, setIsSaving] = useState(false);
    const [showBanModal, setShowBanModal] = useState(false);

    const handleResetFlags = async () => {
        setIsSaving(true);
        const toastId = toast.loading("Resetting flags...");
        const response = await fetch(`/api/admin/users/${profile.id}`, { 
            method: 'PATCH', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ action: 'reset_flags' }) 
        });
        toast.dismiss(toastId);
        if (response.ok) {
            toast.success("Flags reset to 0.");
            setProfile({ ...profile, flags: 0 }); 
        } else {
            toast.error("Failed to reset flags.");
        }
        setIsSaving(false);
    };

    const handleSuspend = async (suspend: boolean) => {
        setIsSaving(true);
        const toastId = toast.loading(suspend ? "Suspending user..." : "Lifting suspension...");
        const response = await fetch(`/api/admin/users/${profile.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'suspend', value: suspend })
        });
        toast.dismiss(toastId);
        if (response.ok) {
            toast.success(suspend ? "User has been suspended." : "User suspension lifted.");
            setProfile({ ...profile, is_suspended: suspend });
        } else {
            toast.error("Failed to update suspension status.");
        }
        setIsSaving(false);
    };

    const handleBanUser = async () => {
        setShowBanModal(false);
        setIsSaving(true);
        const toastId = toast.loading(`Banning user ${profile.name}...`);
        const response = await fetch(`/api/admin/users/${profile.id}`, { method: 'DELETE' });
        toast.dismiss(toastId);
        if (response.ok) {
            toast.success("User has been permanently banned and deleted.");
            router.push('/admin/reports');
        } else {
            const data = await response.json();
            toast.error(data.error || "Failed to ban user.");
        }
        setIsSaving(false);
    };

    return (
        <>
            
            <ConfirmModal
                isOpen={showBanModal}
                title={`Ban ${profile.name || 'this user'}?`}
                message="Their account and data will be permanently deleted. This action is irreversible."
                confirmText="Ban user"
                onClose={() => setShowBanModal(false)}
                onConfirm={handleBanUser}
            />

            <div className="card p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div>
                        <div className="flex items-center gap-4"><Avatar src={photoOf(profile)} name={profile.name} className="h-14 w-14 text-lg" /><div><h2 className="text-2xl font-bold text-gray-900">{profile.name || 'Unnamed user'}</h2>
                        <p className="text-gray-500">{profile.email}</p></div></div>
                        <div className="flex items-center gap-2 mt-2">
                            <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${profile.is_suspended ? 'bg-gray-200 text-gray-800' : 'bg-green-100 text-green-800'}`}>{profile.is_suspended ? 'Suspended' : 'Active'}</span>
                            {/* THE FIX IS HERE: We use '?? 0' as a fallback, which satisfies TypeScript. */}
                            <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${(profile.flags ?? 0) > 0 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>Reports: {profile.flags ?? 0}</span>
                        </div>
                    </div>
                    <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                        <button onClick={handleResetFlags} disabled={isSaving} className="btn-secondary flex-1 sm:flex-none">Reset Flags</button>
                        {profile.is_suspended ? (
                            <button onClick={() => handleSuspend(false)} disabled={isSaving} className="btn-primary flex-1 sm:flex-none">Un-Suspend</button>
                        ) : (
                            <button onClick={() => handleSuspend(true)} disabled={isSaving} className="btn bg-gray-800 text-white hover:bg-gray-900 flex-1 sm:flex-none">Suspend</button>
                        )}
                        <button onClick={() => setShowBanModal(true)} disabled={isSaving} className="btn-danger flex-1 sm:flex-none">Ban User</button>
                    </div>
                </div>
                
                <div className="mt-8 border-t border-gray-100 pt-6">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Profile details</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">Role:</strong> {profile.role || 'N/A'}</p>
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">City:</strong> {profile.city || 'N/A'}</p>
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">Age:</strong> {profile.age || 'N/A'}</p>
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">Gender:</strong> {profile.gender || 'N/A'}</p>
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">Occupation:</strong> {profile.occupation || profile.status || 'N/A'}</p>
                        <p><strong className="block text-xs font-medium text-gray-500 mb-0.5">College / company:</strong> {profile.employer_college || profile.organization || 'N/A'}</p>
                    </div>
                </div>

                {(profile.bio || profile.description) && (
                    <div className="mt-8 border-t border-gray-100 pt-6">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Bio</h3>
                        <p className="text-gray-600 whitespace-pre-wrap">{profile.bio || profile.description}</p>
                    </div>
                )}
            </div>
        </>
    );
}
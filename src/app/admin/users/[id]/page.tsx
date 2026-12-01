// File: app/admin/users/[id]/page.tsx
// FINAL, DEFINITIVE VERSION: Corrected PageProps type error.

import { createClient } from '@/lib/supabase/server';
import AdminShell from '@/components/AdminShell';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import UserDetailClient from './UserDetailClient';
import { type Profile } from '@/lib/schemas'; // Import the correct type

async function fetchUserForReview(userId: string) {
    const supabaseAdmin = createAdminClient();
    const { data, error } = await supabaseAdmin.from('profiles').select('*').eq('id', userId).single();
    if (error) { console.error("Error fetching user:", error); return null; }
    return data;
}

// THE FIX IS HERE: The prop type is now correct and standard.
export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/admin/login');

    const { data: adminProfile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
    if (!adminProfile?.is_admin) redirect('/');

    const userForReview = await fetchUserForReview(id);

    if (!userForReview) {
        return <AdminShell active="/admin/users" title="User not found" subtitle="This account may have been deleted." />;
    }

    return (
        <AdminShell active="/admin/users" title="Review user">
                <UserDetailClient profile={userForReview as Profile} />
            </AdminShell>
    );
}
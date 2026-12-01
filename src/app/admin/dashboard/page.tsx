// File: app/admin/dashboard/page.tsx
// FINAL, DEFINITIVE VERSION: The secure Server Component for your dashboard.
export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';
import AdminShell from '@/components/AdminShell';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient'; // The interactive client component

async function getDashboardData() {
    const supabaseAdmin = createAdminClient();
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [
        openReportsRes,
        newUsersRes,
        totalUsersRes,
        recentActivityRes,
        activeUsersRes,
        suspendedUsersRes,
        flaggedUsersRes,
        newUsers7dRes
    ] = await Promise.all([
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).gt('flags', 0),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).gte('created_at', twentyFourHoursAgo),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }),
        supabaseAdmin.from('profiles').select('id, name, email, created_at, is_suspended, role').order('created_at', { ascending: false }).limit(5),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).eq('is_suspended', false),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).eq('is_suspended', true),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).gt('flags', 0),
        supabaseAdmin.from('profiles').select('id', { count: 'exact' }).gte('created_at', sevenDaysAgo)
    ]);

    return {
        openReports: openReportsRes.count ?? 0,
        newUsers: newUsersRes.count ?? 0,
        totalUsers: totalUsersRes.count ?? 0,
        recentActivity: recentActivityRes.data ?? [],
        activeUsers: activeUsersRes.count ?? 0,
        suspendedUsers: suspendedUsersRes.count ?? 0,
        flaggedUsers: flaggedUsersRes.count ?? 0,
        newUsers7d: newUsers7dRes.count ?? 0
    };
}

export default async function AdminDashboardPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        redirect('/admin/login');
    }

    // SECURITY FIX: Verify the user is actually an admin before loading admin data.
    // This is a defense-in-depth check — middleware handles this too, but if middleware
    // is misconfigured or bypassed, this prevents unauthorized access.
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single();

    if (!profile?.is_admin) {
        redirect('/dashboard');
    }

    const dashboardData = await getDashboardData();

    return (
        <AdminShell active="/admin/dashboard" title="Overview" subtitle="Platform health at a glance.">
                {/* We pass the fetched data to the Client Component for interaction */}
                <DashboardClient dashboardData={dashboardData} />
            </AdminShell>
    );
}
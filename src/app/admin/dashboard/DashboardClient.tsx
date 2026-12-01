"use client";

import Link from 'next/link';
import type { IconType } from 'react-icons';
import { FaBan, FaCalendarWeek, FaExclamationTriangle, FaFlag, FaUserCheck, FaUserPlus, FaUsers } from 'react-icons/fa';
import RecentActivityRow from './RecentActivityRow';

const TONES = {
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-700',
    blue: 'bg-sky-50 text-sky-600',
    gray: 'bg-gray-100 text-gray-600',
    amber: 'bg-amber-50 text-amber-600',
} as const;

const StatCard = ({ title, value, Icon, tone, link }: { title: string; value: number; Icon: IconType; tone: keyof typeof TONES; link: string }) => (
    <Link href={link} className="card p-5 flex items-center gap-4 transition hover:shadow-md hover:border-gray-300">
        <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${TONES[tone]}`}><Icon className="h-5 w-5" /></div>
        <div className="min-w-0">
            <p className="text-sm text-gray-500 truncate">{title}</p>
            <p className="font-display text-2xl font-bold text-gray-900">{value.toLocaleString('en-IN')}</p>
        </div>
    </Link>
);

export default function DashboardClient({ dashboardData }: { dashboardData: any }) {
    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Total users" value={dashboardData.totalUsers} Icon={FaUsers} tone="green" link="/admin/users" />
                <StatCard title="Active users" value={dashboardData.activeUsers} Icon={FaUserCheck} tone="green" link="/admin/users" />
                <StatCard title="New users (24h)" value={dashboardData.newUsers} Icon={FaUserPlus} tone="blue" link="/admin/users?new=true" />
                <StatCard title="New users (7d)" value={dashboardData.newUsers7d} Icon={FaCalendarWeek} tone="blue" link="/admin/users?new=true" />
                <StatCard title="Open reports" value={dashboardData.openReports} Icon={FaExclamationTriangle} tone="red" link="/admin/reports" />
                <StatCard title="Flagged users" value={dashboardData.flaggedUsers} Icon={FaFlag} tone="amber" link="/admin/reports" />
                <StatCard title="Suspended users" value={dashboardData.suspendedUsers} Icon={FaBan} tone="gray" link="/admin/users" />
            </div>

            <section className="card overflow-hidden mt-8">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Recent sign-ups</h2>
                    <p className="text-sm text-gray-500">The five newest accounts.</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50/80">
                            <tr>
                                {['Name', 'Email', 'Joined', 'Status', 'Role', ''].map((h, i) => (
                                    <th key={i} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h || <span className="sr-only">Actions</span>}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {dashboardData.recentActivity.map((activity: any) => (
                                <RecentActivityRow key={activity.id} activity={activity} />
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

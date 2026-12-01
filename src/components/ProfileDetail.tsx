"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useParams, useRouter } from "next/navigation";
import { FaArrowLeft, FaBriefcase, FaFlag, FaHeart, FaMapMarkerAlt, FaRupeeSign } from "react-icons/fa";
import LoggedInHeader from "@/components/LoggedInHeader";
import Avatar from "@/components/Avatar";
import { normalize, type MatchProfile } from "@/components/MatchCard";

const CompatibilityRing = ({ score }: { score: number }) => {
    const color = score > 70 ? "#16a34a" : score > 40 ? "#f59e0b" : "#6b7280";
    return (
        <div className="relative h-28 w-28 rounded-full p-2" style={{ background: `conic-gradient(${color} ${score * 3.6}deg, #e5e7eb 0deg)` }}>
            <div className="h-full w-full rounded-full bg-white flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-gray-900">{score}%</span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">match</span>
            </div>
        </div>
    );
};

// 'room': viewing someone who offers a place. 'roommate': viewing someone looking for one.
export default function ProfileDetail({ variant }: { variant: "room" | "roommate" }) {
    const supabase = useMemo(() => createClient(), []);
    const params = useParams();
    const router = useRouter();
    const profileId = params.id as string;

    const [profile, setProfile] = useState<MatchProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [compatibilityScore, setCompatibilityScore] = useState<number | null>(null);

    const getProfileData = useCallback(async (currentUserId: string) => {
        if (!profileId || !currentUserId) return setLoading(false);
        const select = variant === "roommate" ? "*, preferences (budget, city)" : "*";
        const { data: profileData, error: profileError } = await supabase.from("profiles").select(select).eq("id", profileId).single();
        if (profileError) {
            toast.error("Could not load this profile.");
            setLoading(false);
            return;
        }
        setProfile(profileData as unknown as MatchProfile);
        const { data: scoreData, error: scoreError } = await supabase.rpc("calculate_compatibility", { user1_id: currentUserId, user2_id: profileId });
        if (!scoreError && typeof scoreData === "number") setCompatibilityScore(Math.round(scoreData));
        setLoading(false);
    }, [supabase, profileId, variant]);

    useEffect(() => {
        const fetchInitialData = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
            if (user) getProfileData(user.id);
            else router.push("/");
        };
        fetchInitialData();
    }, [getProfileData, router, supabase.auth]);

    const handleReportUser = async () => {
        setIsProcessing(true);
        const toastId = toast.loading("Submitting report...");
        const response = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reported_user_id: profileId }) });
        const data = await response.json();
        toast.dismiss(toastId);
        if (response.ok) toast.success(data.message || "Report submitted.");
        else toast.error(data.error || "Failed to submit report.");
        setIsProcessing(false);
    };

    const handleLike = async () => {
        setIsProcessing(true);
        const toastId = toast.loading("Sending interest...");
        const response = await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ liked_id: profileId }) });
        toast.dismiss(toastId);
        if (response.ok) {
            const { matchCreated } = await response.json();
            toast.success(matchCreated ? "It's a Match! You can now chat." : "Interest sent!");
        } else {
            toast.error("Could not send interest.");
        }
        setIsProcessing(false);
    };

    const backHref = variant === "room" ? "/seeker-results" : "/roommate-results";

    if (loading) {
        return (
            <div className="min-h-screen">
                <LoggedInHeader />
                <div className="page-narrow max-w-5xl"><div className="card h-96 animate-pulse" /></div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen">
                <LoggedInHeader />
                <div className="page-narrow text-center">
                    <h1 className="page-title">Profile not found</h1>
                    <p className="page-subtitle">This person may have removed their profile.</p>
                    <Link href={backHref} className="btn-primary mt-6">Back to matches</Link>
                </div>
            </div>
        );
    }

    const p = normalize(profile);
    const ageGender = [profile.age, profile.gender].filter(Boolean).join(" · ");

    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page-narrow max-w-5xl">
                <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                    <FaArrowLeft /> Back to matches
                </Link>

                <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Summary */}
                    <aside className="card p-6 text-center lg:sticky lg:top-24">
                        <Avatar src={p.photo} name={p.name} className="mx-auto h-32 w-32 text-4xl ring-4 ring-green-50" />
                        <h1 className="mt-4 text-2xl font-bold text-gray-900">{p.name}</h1>
                        {ageGender && <p className="text-gray-500">{ageGender}</p>}

                        <div className="mt-4 space-y-1.5 text-sm text-gray-600">
                            {p.city && <p className="flex items-center justify-center gap-2"><FaMapMarkerAlt className="text-gray-400" />{p.city}</p>}
                            {p.work && <p className="flex items-center justify-center gap-2"><FaBriefcase className="text-gray-400" />{p.work}</p>}
                            {variant === "roommate" && p.budget !== null && (
                                <p className="flex items-center justify-center gap-2 font-semibold text-green-700"><FaRupeeSign />{p.budget.toLocaleString("en-IN")}/month budget</p>
                            )}
                        </div>

                        {compatibilityScore !== null && (
                            <div className="mt-6 flex justify-center"><CompatibilityRing score={compatibilityScore} /></div>
                        )}

                        <button onClick={handleLike} disabled={isProcessing} className="btn-primary btn-lg w-full mt-6">
                            <FaHeart /> I&apos;m interested
                        </button>
                        <button onClick={handleReportUser} disabled={isProcessing} className="mt-3 inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-600">
                            <FaFlag /> Report this profile
                        </button>
                    </aside>

                    {/* Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {variant === "room" && p.flatPhotos.length > 0 && (
                            <section className="card p-6">
                                <h2 className="text-lg font-bold text-gray-900">The space</h2>
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {p.flatPhotos.map((url, i) => (
                                        <a key={url} href={url} target="_blank" rel="noreferrer" className={i === 0 ? "col-span-2 row-span-2" : ""}>
                                            <img loading="lazy" decoding="async" src={url} alt={`Photo ${i + 1} of the place`} className="h-full w-full min-h-32 object-cover rounded-xl transition hover:opacity-90" />
                                        </a>
                                    ))}
                                </div>
                            </section>
                        )}

                        <section className="card p-6">
                            <h2 className="text-lg font-bold text-gray-900">About {p.name.split(" ")[0]}</h2>
                            <p className="mt-3 text-gray-600 leading-relaxed whitespace-pre-wrap">{p.about || "No bio yet."}</p>
                        </section>

                        <section className="card p-6">
                            <h2 className="text-lg font-bold text-gray-900">Lifestyle</h2>
                            {p.lifestyle.length > 0 ? (
                                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {p.lifestyle.map(({ Icon, title, label }) => (
                                        <div key={label} className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                                            <div className="h-9 w-9 rounded-lg bg-white text-green-700 flex items-center justify-center shadow-sm"><Icon /></div>
                                            <div>
                                                <dt className="text-xs text-gray-500">{title}</dt>
                                                <dd className="font-medium text-gray-900">{label}</dd>
                                            </div>
                                        </div>
                                    ))}
                                </dl>
                            ) : (
                                <p className="mt-3 text-gray-500">No lifestyle details shared yet.</p>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}

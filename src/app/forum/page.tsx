"use client";

import { createClient } from "@/lib/supabase/client";
import { type User } from "@supabase/supabase-js";
import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { FaRegCommentDots, FaPen, FaTrash } from "react-icons/fa";
import LoggedInHeader from "@/components/LoggedInHeader";
import EmptyState from "@/components/EmptyState";
import Avatar, { photoOf } from "@/components/Avatar";
import ConfirmModal from "@/components/ConfirmModal";
import { useRouter } from "next/navigation";

type Author = { name: string | null; image_url: string | null; avatar_url?: string | null } | null;

type Reply = {
    id: number;
    content: string;
    created_at: string;
    author_id: string;
    profiles: Author;
};

type Post = {
    id: number;
    content: string;
    created_at: string;
    updated_at: string;
    author_id: string;
    profiles: Author;
    replies: Reply[];
};

type ActiveTab = "all" | "my";

const timeAgo = (iso: string) => {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "just now";
    const units: [number, string][] = [[31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"]];
    const [secs, label] = units.find(([u]) => s >= u)!;
    return `${Math.floor(s / secs)}${label} ago`;
};

const PostCard = ({
    post,
    currentUser,
    onEdit,
    onDelete,
    onReply,
}: {
    post: Post;
    currentUser: User | null;
    onEdit: () => void;
    onDelete: () => void;
    onReply: (content: string) => Promise<boolean>;
}) => {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [sending, setSending] = useState(false);
    const replies = [...(post.replies || [])].sort((a, b) => a.created_at.localeCompare(b.created_at));

    const submitReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim()) return;
        setSending(true);
        if (await onReply(draft.trim())) setDraft("");
        setSending(false);
    };

    return (
        <article className="card p-5 sm:p-6">
            <div className="flex gap-4">
                <Avatar src={photoOf(post.profiles)} name={post.profiles?.name} className="h-11 w-11 text-sm" />
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="font-semibold text-gray-900">{post.profiles?.name || "Anonymous"}</p>
                            <p className="text-xs text-gray-400" title={new Date(post.created_at).toLocaleString()}>{timeAgo(post.created_at)}</p>
                        </div>
                        {currentUser?.id === post.author_id && (
                            <div className="flex gap-1">
                                <button onClick={onEdit} className="p-2 rounded-lg text-gray-400 hover:text-green-700 hover:bg-green-50" aria-label="Edit post"><FaPen className="h-3.5 w-3.5" /></button>
                                <button onClick={onDelete} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50" aria-label="Delete post"><FaTrash className="h-3.5 w-3.5" /></button>
                            </div>
                        )}
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-gray-700 leading-relaxed">{post.content}</p>

                    <button
                        onClick={() => setOpen(o => !o)}
                        aria-expanded={open}
                        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
                    >
                        <FaRegCommentDots />
                        {replies.length === 0 ? "Reply" : `${replies.length} ${replies.length === 1 ? "reply" : "replies"}`}
                    </button>

                    {open && (
                        <div className="mt-4 space-y-4 border-l-2 border-gray-100 pl-4">
                            {replies.map(r => (
                                <div key={r.id} className="flex gap-3">
                                    <Avatar src={photoOf(r.profiles)} name={r.profiles?.name} className="h-8 w-8 text-xs" />
                                    <div className="min-w-0 flex-1 rounded-xl bg-gray-50 px-3.5 py-2.5">
                                        <p className="text-sm">
                                            <span className="font-semibold text-gray-900">{r.profiles?.name || "Anonymous"}</span>
                                            <span className="ml-2 text-xs text-gray-400">{timeAgo(r.created_at)}</span>
                                        </p>
                                        <p className="mt-0.5 text-sm text-gray-700 whitespace-pre-wrap">{r.content}</p>
                                    </div>
                                </div>
                            ))}
                            <form onSubmit={submitReply} className="flex gap-2">
                                <input
                                    value={draft}
                                    onChange={e => setDraft(e.target.value)}
                                    placeholder="Write a reply…"
                                    aria-label="Write a reply"
                                    className="input py-2"
                                    disabled={sending}
                                />
                                <button type="submit" disabled={sending || !draft.trim()} className="btn-primary py-2">
                                    {sending ? "…" : "Reply"}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
};

export default function ForumPage() {
    const supabase = createClient();
    const router = useRouter();

    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<ActiveTab>("all");

    const [newPostContent, setNewPostContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [editingPostId, setEditingPostId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState("");

    const [deletePostId, setDeletePostId] = useState<number | null>(null);

    const fetchPosts = useCallback(async () => {
        setLoading(true);

        let query = supabase
            .from("posts")
            .select(`*, profiles:author_id(*), replies(*, profiles:author_id(*))`)
            .order("created_at", { ascending: false });

        if (activeTab === "my" && currentUser) {
            query = query.eq("author_id", currentUser.id);
        }

        const { data, error } = await query;

        if (error) {
            toast.error("Could not load posts.");
        } else {
            setPosts((data as Post[]) || []);
        }

        setLoading(false);
    }, [supabase, activeTab, currentUser]);

    useEffect(() => {
        const getUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user ?? null;
            if (user) setCurrentUser(user);
            else router.push("/");
        };
        getUser();
    }, [supabase, router]);

    useEffect(() => {
        if (currentUser) fetchPosts();
    }, [currentUser, activeTab, fetchPosts]);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPostContent.trim() === "") return;

        setIsSubmitting(true);
        const response = await fetch("/api/forum/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: newPostContent }),
        });

        if (response.ok) {
            toast.success("Post created!");
            setNewPostContent("");
            fetchPosts();
        } else {
            toast.error("Failed to create post.");
        }
        setIsSubmitting(false);
    };

    const handleReply = async (postId: number, content: string) => {
        const response = await fetch(`/api/forum/posts/${postId}/replies`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
        });
        if (!response.ok) {
            toast.error("Failed to post reply.");
            return false;
        }
        toast.success("Reply posted!");
        fetchPosts();
        return true;
    };

    const handleEditSubmit = async (postId: number) => {
        if (editContent.trim() === "") return;
        setIsSubmitting(true);
        const response = await fetch(`/api/forum/posts/${postId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: editContent }),
        });
        if (response.ok) {
            toast.success("Post updated!");
            setEditingPostId(null);
            setEditContent("");
            fetchPosts();
        } else {
            toast.error("Failed to update post.");
        }
        setIsSubmitting(false);
    };

    const handleDeleteConfirm = async () => {
        if (!deletePostId) return;
        const response = await fetch(`/api/forum/posts/${deletePostId}`, { method: "DELETE" });
        if (response.ok) {
            toast.success("Post deleted!");
            setDeletePostId(null);
            fetchPosts();
        } else {
            toast.error("Failed to delete post.");
        }
    };

    const tabClass = (tab: ActiveTab) =>
        `px-4 py-2 rounded-lg text-sm font-semibold transition ${activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`;

    return (
        <div className="min-h-screen">
            <LoggedInHeader />

            <main className="page-narrow">
                <span className="eyebrow">Community</span>
                <h1 className="page-title mt-4">Settle Forum</h1>
                <p className="page-subtitle">Ask about neighbourhoods, share tips, and meet people moving to your city.</p>

                {/* Composer */}
                <form onSubmit={handleCreatePost} className="card mt-8 p-5">
                    <textarea
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        className="input resize-none border-0 shadow-none px-0 focus:shadow-none"
                        placeholder="What's on your mind? Ask a question or share a tip…"
                        aria-label="New post"
                        rows={3}
                        disabled={isSubmitting}
                    />
                    <div className="mt-3 pt-3 border-t border-gray-100 flex justify-end">
                        <button type="submit" disabled={isSubmitting || !newPostContent.trim()} className="btn-primary">
                            {isSubmitting ? "Posting…" : "Post"}
                        </button>
                    </div>
                </form>

                {/* Tabs */}
                <div className="mt-8 mb-5 inline-flex rounded-xl bg-gray-100 p-1" role="tablist">
                    <button role="tab" aria-selected={activeTab === "all"} onClick={() => setActiveTab("all")} className={tabClass("all")}>All posts</button>
                    <button role="tab" aria-selected={activeTab === "my"} onClick={() => setActiveTab("my")} className={tabClass("my")}>My posts</button>
                </div>

                <div className="space-y-4">
                    {loading && posts.length === 0 ? (
                        [0, 1, 2].map(i => <div key={i} className="card h-36 animate-pulse" />)
                    ) : posts.length > 0 ? (
                        posts.map((post) =>
                            editingPostId === post.id ? (
                                <div key={post.id} className="card p-5">
                                    <textarea
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        className="input"
                                        aria-label="Edit post"
                                        rows={4}
                                        disabled={isSubmitting}
                                    />
                                    <div className="flex justify-end gap-3 mt-4">
                                        <button onClick={() => { setEditingPostId(null); setEditContent(""); }} className="btn-ghost" disabled={isSubmitting}>Cancel</button>
                                        <button onClick={() => handleEditSubmit(post.id)} disabled={isSubmitting} className="btn-primary">
                                            {isSubmitting ? "Saving…" : "Save"}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <PostCard
                                    key={post.id}
                                    post={post}
                                    currentUser={currentUser}
                                    onEdit={() => { setEditingPostId(post.id); setEditContent(post.content); }}
                                    onDelete={() => setDeletePostId(post.id)}
                                    onReply={(content) => handleReply(post.id, content)}
                                />
                            )
                        )
                    ) : (
                        <EmptyState
                            title={activeTab === "all" ? "The forum is quiet" : "You haven't posted yet"}
                            message={activeTab === "all" ? "Be the first to start a conversation!" : "Share your thoughts with the community to get started."}
                        />
                    )}
                </div>

                <ConfirmModal
                    isOpen={deletePostId !== null}
                    title="Delete this post?"
                    message="This can't be undone."
                    confirmText="Delete post"
                    onClose={() => setDeletePostId(null)}
                    onConfirm={handleDeleteConfirm}
                />
            </main>
        </div>
    );
}

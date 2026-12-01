// File: app/chat/[matchId]/ChatUI.tsx
// FINAL, DEFINITIVE, AND COMPLETE VERSION

"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { type MessageWithAuthor, type OtherUser } from './page';
import { type User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { FaArrowLeft, FaEllipsisV, FaPaperPlane } from 'react-icons/fa';
import Avatar, { photoOf } from '@/components/Avatar';

type ChatUIProps = {
    initialMessages: MessageWithAuthor[];
    otherUser: OtherUser;
    currentUser: User;
    matchId: string;
};

export default function ChatUI({ initialMessages, otherUser, currentUser, matchId }: ChatUIProps) {
    const supabase = useMemo(() => createClient(), []);
    const [messages, setMessages] = useState(initialMessages);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const channel = supabase
            .channel(`realtime-chat:${matchId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
                async (payload) => {
                    // Fetch the new message with its author's profile
                    const { data: messageWithAuthor } = await supabase
                        .from('messages')
                        .select('*, profiles:sender_id(*)')
                        .eq('id', payload.new.id)
                        .single();

                    if (messageWithAuthor) {
                         setMessages(currentMessages => [...currentMessages, messageWithAuthor as MessageWithAuthor]);
                    }
                }
            )
            .subscribe();
        
        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, matchId]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuRef]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() === '') return;

        setIsSending(true);
        const content = newMessage;
        setNewMessage('');

        const response = await fetch(`/api/chat/${matchId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content })
        });

        if (!response.ok) {
            toast.error("Failed to send message.");
            setNewMessage(content); // Restore input on failure
        }
        setIsSending(false);
    };
    
    const handleReportUser = async () => {
        setIsMenuOpen(false);
        const toastId = toast.loading("Submitting report...");
        const response = await fetch('/api/report', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ reported_user_id: otherUser.id }) 
        });
        toast.dismiss(toastId);
        if (response.ok) toast.success("Report submitted. Our team will review it.");
        else toast.error("Failed to submit report.");
    };

    const profileLink = otherUser.role === 'seeker' 
        ? `/roommate-results/${otherUser.id}` 
        : `/seeker-results/${otherUser.id}`;

    const formatTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    return (
        <main className="flex-1 min-h-0 flex flex-col bg-gray-50">
            {/* Conversation header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link href="/chat" className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Back to messages"><FaArrowLeft /></Link>
                        <Avatar src={photoOf(otherUser)} name={otherUser.name} className="h-10 w-10 text-sm" />
                        <div className="min-w-0">
                            <h2 className="font-semibold text-gray-900 truncate">{otherUser.name || 'Settle member'}</h2>
                            <Link href={profileLink} className="text-xs text-green-700 hover:underline">View profile</Link>
                        </div>
                    </div>

                    <div className="relative" ref={menuRef}>
                        <button onClick={() => setIsMenuOpen(prev => !prev)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Conversation options" aria-haspopup="menu" aria-expanded={isMenuOpen}>
                            <FaEllipsisV />
                        </button>
                        {isMenuOpen && (
                            <div role="menu" className="absolute right-0 mt-2 w-48 card shadow-xl py-2 z-50">
                                <Link href={profileLink} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>View profile</Link>
                                <button onClick={handleReportUser} className="w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">Report user</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-3xl mx-auto px-4 py-6 space-y-3">
                    {messages.length === 0 && (
                        <div className="text-center py-16">
                            <Avatar src={photoOf(otherUser)} name={otherUser.name} className="mx-auto h-16 w-16 text-xl" />
                            <p className="mt-4 font-semibold text-gray-900">You matched with {otherUser.name || 'this person'}!</p>
                            <p className="mt-1 text-sm text-gray-500">Break the ice: ask about their move-in date or neighbourhood.</p>
                        </div>
                    )}
                    {messages.map(message => {
                        const mine = message.sender_id === currentUser.id;
                        return (
                            <div key={message.id} className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                                {!mine && <Avatar src={photoOf(message.profiles)} name={message.profiles?.name} className="h-7 w-7 text-[10px]" />}
                                <div className={`max-w-[75%] sm:max-w-md px-4 py-2.5 rounded-2xl ${mine ? 'bg-green-600 text-white rounded-br-md' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'}`}>
                                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                                    <p className={`mt-1 text-[10px] ${mine ? 'text-green-100' : 'text-gray-400'}`}>{formatTime(message.created_at)}</p>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Composer */}
            <div className="bg-white border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto px-4 py-3 flex gap-3">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Write a message…"
                        aria-label="Message"
                        className="input rounded-full px-5"
                        disabled={isSending}
                    />
                    <button type="submit" className="btn-primary rounded-full h-11 w-11 p-0 shrink-0" disabled={isSending || !newMessage.trim()} aria-label="Send message">
                        <FaPaperPlane />
                    </button>
                </form>
            </div>
        </main>
    );
}

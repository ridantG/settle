// File: app/rentals/[id]/ContactSellerButton.tsx

"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ContactSellerButton({ ownerId, currentUserId }: { ownerId: string, currentUserId: string }) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    // If the user is viewing their own ad, show a link to manage it.
    if (ownerId === currentUserId) {
        return (
            <p className="rounded-xl bg-green-50 px-4 py-3 text-center text-sm font-medium text-green-800">This is your listing</p>
        );
    }

    const handleClick = async () => {
        setIsLoading(true);
        const toastId = toast.loading("Connecting you to the seller...");

        const response = await fetch('/api/rentals/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ owner_id: ownerId })
        });

        toast.dismiss(toastId);
        if (!response.ok) {
            toast.error("Failed to start a chat. Please try again.");
            setIsLoading(false);
            return;
        }

        const { match_id } = await response.json();
        if (match_id) {
            toast.success("Chat created! Redirecting...");
            router.push(`/chat/${match_id}`);
        } else {
            toast.error("Could not find or create a chat room.");
            setIsLoading(false);
        }
    };

    return (
        <button 
            onClick={handleClick} 
            disabled={isLoading}
            className="btn-primary btn-lg w-full"
        >
            {isLoading ? "Connecting..." : "Message owner"}
        </button>
    );
}
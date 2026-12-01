"use client";

import { useEffect } from 'react';

type ConfirmModalProps = {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    onClose: () => void;
    onConfirm: () => void;
};

export default function ConfirmModal({ isOpen, title, message, confirmText, onClose, onConfirm }: ConfirmModalProps) {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4" onClick={onClose}>
            <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="card w-full max-w-sm p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="h-11 w-11 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xl font-bold">!</div>
                <h2 id="confirm-title" className="mt-4 text-lg font-bold text-gray-900">{title}</h2>
                <p className="mt-2 text-sm text-gray-600">{message}</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-secondary" autoFocus>Cancel</button>
                    <button type="button" onClick={onConfirm} className="btn-danger">{confirmText}</button>
                </div>
            </div>
        </div>
    );
}

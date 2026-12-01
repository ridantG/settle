import Link from 'next/link';

type EmptyStateProps = {
    title: string;
    message: string;
    actionText?: string;
    actionHref?: string;
};

export default function EmptyState({ title, message, actionText, actionHref }: EmptyStateProps) {
    return (
        <div className="card w-full px-6 py-14 text-center">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-green-50 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">{title}</h2>
            <p className="mt-2 text-gray-500 max-w-md mx-auto">{message}</p>
            {actionText && actionHref && (
                <Link href={actionHref} className="btn-primary mt-6">
                    {actionText}
                </Link>
            )}
        </div>
    );
}

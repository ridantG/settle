import Link from 'next/link';

export default function AuthCodeErrorPage() {
  return (
    <main className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="card max-w-md w-full p-8 text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xl font-bold">!</div>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">We couldn&apos;t sign you in</h1>
        <p className="mt-2 text-gray-500">
          We couldn’t complete the sign-in process. Please try again or contact support if the problem persists.
        </p>
        <Link href="/" className="btn-primary mt-6">Try again</Link>
      </div>
    </main>
  );
}

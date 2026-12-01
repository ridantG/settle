import LoggedInHeader from '@/components/LoggedInHeader';
import { FaComments, FaFlag, FaUserCheck, FaVideo, FaMugHot } from 'react-icons/fa';

const TIPS = [
    { Icon: FaUserCheck, title: 'Review profiles thoroughly', text: 'Look for detailed descriptions and verified users (a future feature).' },
    { Icon: FaComments, title: 'Chat within Settle', text: 'Keep your conversation on our platform initially. Do not share personal contact information until you feel comfortable.' },
    { Icon: FaVideo, title: 'Arrange a video call', text: "A quick video chat can confirm the person's identity and give you a better sense of their personality." },
    { Icon: FaMugHot, title: 'Meet in a public place', text: 'For your first in-person meeting, always choose a public place like a coffee shop.' },
];

export default function SafetyCenterPage() {
    return (
        <div className="min-h-screen">
            <LoggedInHeader />
            <main className="page-narrow max-w-4xl">
                <div className="text-center">
                    <span className="eyebrow">Safety Center</span>
                    <h1 className="page-title mt-4">Your safety comes first</h1>
                    <p className="page-subtitle">Your trust and safety are our highest priority.</p>
                </div>

                <section className="mt-12">
                    <h2 className="text-xl font-bold text-gray-900">Before you meet</h2>
                    <ol className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {TIPS.map(({ Icon, title, text }, i) => (
                            <li key={title} className="card p-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center"><Icon /></div>
                                    <span className="text-sm font-semibold text-gray-400">Step {i + 1}</span>
                                </div>
                                <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
                                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mt-10 rounded-2xl border border-red-100 bg-red-50 p-6 sm:p-8 flex gap-5">
                    <div className="h-12 w-12 shrink-0 rounded-xl bg-white text-red-600 flex items-center justify-center shadow-sm"><FaFlag /></div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">How to report a user</h2>
                        <p className="mt-2 text-gray-700 leading-relaxed">
                            If you encounter a profile or a message that violates our community guidelines, or if you have an unsafe experience, please report it immediately. You can find a &quot;Report&quot; option on every profile page and in every chat. Our moderation team will investigate every report.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

import { NominationForm } from "@/components/nominations/NominationForm"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import Link from "next/link"

export const metadata = {
    title: "Nominate | ISO Compliance Hub",
    description: "Recognize excellence in ISO standards compliance and leadership.",
}

export default function NominatePage() {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            <div className="container mx-auto px-4 py-12 relative">
                {/* Background Decorations */}
                <div className="absolute top-0 right-0 -u-translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto space-y-8 relative z-10 transition-all duration-700 ease-in-out">
                    <div className="text-center space-y-4">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
                            Excellence <span className="text-blue-600 bg-clip-text">Recognition</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-lg text-gray-500 dark:text-gray-400">
                            Do you know an organization or a leader who goes above and beyond in implementing ISO standards?
                            Nominate them today for our Excellence Awards.
                        </p>
                    </div>

                    <DisclaimerBanner />

                    <div className="mt-12">
                        <NominationForm />
                    </div>

                    <div className="text-center mt-12">
                        <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

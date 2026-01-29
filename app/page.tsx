import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-800 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">
              Redefining Business Excellence the Kingdom Way
            </h1>
            <p className="text-2xl mb-8 text-blue-100">
              Recognizing Organisations that Lead with Integrity, Innovation, and Impact
            </p>
            <div className="flex justify-center gap-4">
              <Link
                href="/assessments/new"
                className="bg-white text-blue-900 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition shadow-lg"
              >
                Nominate Your Organisation
              </Link>
              <Link
                href="/nominate"
                className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
              >
                Nominate Leader/Other
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Intro Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xl text-gray-700 leading-relaxed mb-6">
            At Kingdom Way Global, we assess and recognize organisations, institutions, businesses, and individuals that demonstrate excellence in ethical leadership, sustainable growth, and social responsibility — aligning with internationally accepted standards, including ISO frameworks.
          </p>
          <p className="text-lg font-semibold text-blue-900">
            We believe that true success is not only about profitability but about how that success is achieved — with transparency, respect, and accountability.
          </p>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="text-center p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">1</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Nominate or Self-Enroll</h3>
              <p className="text-gray-600">
                Corporates, SMEs, and institutions can nominate themselves. Customers and stakeholders can also nominate organisations demonstrating Kingdom Way principles.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">2</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Assessment & Verification</h3>
              <p className="text-gray-600">
                Our expert panel evaluates nominees using a structured framework aligned to ISO standards — focusing on governance, sustainability, and social impact.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">3</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Recognition & Certification</h3>
              <p className="text-gray-600">
                Organisations meeting our benchmarks are awarded the Kingdom Way Global Certification — a mark of trust and excellence.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why It Matters</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="flex items-start">
              <div className="mr-4 text-green-400">✓</div>
              <p>Build credibility and trust with clients, investors, and regulators.</p>
            </div>
            <div className="flex items-start">
              <div className="mr-4 text-green-400">✓</div>
              <p>Enhance brand reputation through verified ethical and sustainable practices.</p>
            </div>
            <div className="flex items-start">
              <div className="mr-4 text-green-400">✓</div>
              <p>Inspire your team and community to operate with integrity and excellence.</p>
            </div>
            <div className="flex items-start">
              <div className="mr-4 text-green-400">✓</div>
              <p>Gain visibility through Kingdom Way Global Awards and Publications.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="bg-blue-600 text-white py-16 text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Join the movement redefining success.</h2>
          <p className="text-xl mb-8">Operate ethically. Grow sustainably. Lead profitably — The Kingdom Way.</p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              href="/assessments/new"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              Apply for Assessment
            </Link>
            <Link
              href="/nominate"
              className="bg-blue-700 text-white border border-blue-400 px-8 py-3 rounded-lg font-semibold hover:bg-blue-800 transition"
            >
              Nominate an Organisation
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}



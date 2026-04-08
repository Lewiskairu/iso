import { getAboutUsContent, getPartnerLogos } from "@/lib/db-helpers-about"
import { getSiteSettingsForDisplay } from "@/lib/db-helpers-settings"
import Image from "next/image"
import Link from "next/link"
import { CheckCircle, Users, Award, Building2, Rocket, Handshake } from "lucide-react"

export default async function AboutPage() {
  const about = await getAboutUsContent()
  const partners = await getPartnerLogos()
  const settings = await getSiteSettingsForDisplay()
  return (
    <main className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="w-full bg-gradient-to-br from-blue-600 to-blue-400 py-12 px-4 flex flex-col items-center text-center relative">
        <Image src={settings.companyLogo} alt="Organization Logo" width={180} height={180} className="mx-auto rounded-full shadow-lg bg-white p-2" />
        <h1 className="mt-6 text-4xl md:text-5xl font-extrabold text-white tracking-tight">{settings.companyName}</h1>
        <div className="relative w-full max-w-2xl mx-auto mt-8">
          <Image src="/images/team-celebration.jpg" alt="Team Celebration" width={800} height={320} className="rounded-2xl shadow-xl w-full object-cover" priority />
          <span className="absolute top-4 right-4 bg-red-600 text-white text-xs md:text-base font-bold px-4 py-2 rounded-full shadow-lg border-2 border-white z-10">
            100% aligned to ISO Standards and Practices
          </span>
        </div>
      </section>

      {/* Tagline Row */}
      <div className="bg-blue-50 py-3 text-center text-xs md:text-base font-semibold tracking-widest text-blue-700 uppercase mt-2">
        {about?.tagline || "ETHICAL | SUSTAINABLE | PROFITABLE"}
      </div>

      {/* Vision Section */}
      <section className="py-10 px-4 max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-blue-700 mb-2 tracking-wide">VISION</h2>
        <p className="text-gray-700 text-lg md:text-xl">{about?.vision || "To be the leading platform for ethical, sustainable, and profitable business transformation, empowering organizations to achieve global excellence through ISO-aligned practices."}</p>
      </section>

      {/* Mission Section */}
      <section className="py-8 px-4 max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-blue-700 mb-2 tracking-wide">MISSION</h2>
        <p className="text-gray-700 text-lg md:text-xl">{about?.mission || "Our mission is to drive positive change by providing certification, mentorship, and recognition programs that foster a culture of integrity, innovation, and continuous improvement for businesses of all sizes."}</p>
      </section>

      {/* Our Services Section */}
      <section className="py-10 px-4 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 tracking-wide text-center">OUR SERVICES</h2>
        <div className="bg-gradient-to-br from-orange-400 to-yellow-300 rounded-3xl shadow-xl p-8 md:p-12 flex flex-col gap-6">
          {(about?.services?.length ? about.services : [
            "Business Ethics & Sustainability Certification",
            "Corporate Culture Transformation Programs",
            "SME Capacity Building & Mentorship",
            "Workplace Excellence & Youth Integration Audits",
            "Business Excellence Awards & Recognition Platforms",
          ]).map((service: string, i: number) => (
            <div key={service} className="flex items-center gap-4 text-lg md:text-xl font-medium text-white">
              <CheckCircle className="text-white bg-green-500 rounded-full p-1 w-7 h-7 shadow" />
              {service}
            </div>
          ))}
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-10 px-4 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 tracking-wide text-center">PARTNERS</h2>
        <div className="flex flex-wrap justify-center items-center gap-8">
          {partners.length ? partners.map((p: any) => (
            p.url ? (
              <a key={p.logo_url} href={p.url} target="_blank" rel="noopener noreferrer">
                <img src={p.logo_url} alt={p.name} className="h-16 w-auto object-contain bg-white rounded shadow" />
              </a>
            ) : (
              <img key={p.logo_url} src={p.logo_url} alt={p.name} className="h-16 w-auto object-contain bg-white rounded shadow" />
            )
          )) : (
            <>
              <Image src="/images/partner1.png" alt="Partner 1" width={120} height={60} className="h-16 w-auto object-contain bg-white rounded shadow" />
              <Image src="/images/partner2.png" alt="Partner 2" width={120} height={60} className="h-16 w-auto object-contain bg-white rounded shadow" />
              <Image src="/images/partner3.png" alt="Partner 3" width={120} height={60} className="h-16 w-auto object-contain bg-white rounded shadow" />
            </>
          )}
        </div>
      </section>

      {/* Footer Call-to-Action Bar */}
      <section className="w-full bg-gradient-to-r from-blue-700 to-blue-500 py-8 px-4 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <button className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 rounded-full shadow-lg text-lg mb-2 md:mb-0">Join Our Community</button>
          <div className="flex flex-col md:flex-row gap-4 md:gap-8 text-white text-base font-medium items-center">
            <span><Rocket className="inline-block mr-2 text-yellow-300" /> info@iso-compliance-hub.org</span>
            <span><Users className="inline-block mr-2 text-yellow-300" /> +1 234 567 8900</span>
            <span><Building2 className="inline-block mr-2 text-yellow-300" /> 123 Main St, Nairobi, Kenya</span>
          </div>
        </div>
      </section>
    </main>
  )
}

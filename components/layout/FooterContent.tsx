import Link from "next/link"
import { getSiteSettingsForDisplay } from "@/lib/db-helpers-settings"

async function getPartners() {
  // Use direct DB call instead of fetch for server component
  const { queryAll } = await import("@/lib/db")
  return await queryAll('SELECT * FROM partners ORDER BY created_at DESC')
}

export default async function FooterContent() {
  const settings = await getSiteSettingsForDisplay()
  const partners = await getPartners()
  return (
    <footer className="border-t bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">{settings.footerText}</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
              Home
            </Link>
            <Link href="/products" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
              Products
            </Link>
            <Link href="/certification/request" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
              Contact
            </Link>
          </div>
        </div>
        {/* Partner Logos */}
        {partners.length > 0 && (
          <div className="flex flex-wrap gap-4 justify-center items-center mt-4">
            {partners.map((p: any) => (
              p.url ? (
                <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer">
                  <img src={p.logo_url} alt={p.name} className="h-16 w-auto object-contain bg-white rounded shadow transition-transform hover:scale-105" style={{maxWidth:160}} />
                </a>
              ) : (
                <img key={p.id} src={p.logo_url} alt={p.name} className="h-16 w-auto object-contain bg-white rounded shadow" style={{maxWidth:160}} />
              )
            ))}
          </div>
        )}
      </div>
    </footer>
  )
}


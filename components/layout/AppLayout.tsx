import Header from "./Header"
import Sidebar from "./Sidebar"
import Footer from "./Footer"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 ml-64">
          <div className="p-4 md:p-8">{children}</div>
        </main>
      </div>
      <Footer />
    </div>
  )
}

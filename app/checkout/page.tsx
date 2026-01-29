import { GetServerSideProps } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import CheckoutClient from "./CheckoutClient"

export default async function CheckoutPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        redirect("/auth/signin?callbackUrl=/checkout")
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <CheckoutClient />
        </div>
    )
}

import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { CustomAdapter } from "./auth-custom-adapter"
import { getUserByEmail, createUser } from "./db-helpers"
import { getLeadByUserId } from "./db-helpers-leads"
import bcrypt from "bcryptjs"
import { countAndCheckRateLimit } from "./rate-limit"

const providers: any[] = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new Error("Email and password required")
      }

      // Check Rate Limit (5 attempts per 2 minutes per email)
      const rateLimitResult = countAndCheckRateLimit(`login_${credentials.email.toLowerCase()}`, 5, 2 * 60 * 1000)
      if (!rateLimitResult.allowed) {
        throw new Error("Too many login attempts. Please try again later.")
      }

      const user = await getUserByEmail(credentials.email)

      if (!user || !user.password) {
        throw new Error("Invalid email or password")
      }

      const isPasswordValid = await bcrypt.compare(
        credentials.password,
        user.password
      )

      if (!isPasswordValid) {
        throw new Error("Invalid email or password")
      }

      const lead = await getLeadByUserId(user.id)

      return {
        id: user.id,
        email: user.email,
        name: user.name || undefined,
        role: user.role,
        image: user.image || undefined,
        companyName: lead?.companyName || undefined,
      }
    },
  }),
]

// Add Google provider only if credentials are configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  adapter: CustomAdapter(),
  providers,
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.picture = (user as any).image || null
        token.companyName = (user as any).companyName || null
      }
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name
        if (session.email) token.email = session.email
        if (session.image) token.picture = session.image
        if (session.companyName) token.companyName = session.companyName
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
          ; (session.user as any).role = token.role
        session.user.name = token.name as string
        session.user.email = token.email as string
        session.user.image = token.picture as string | null
          ; (session.user as any).companyName = token.companyName as string | null
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
}

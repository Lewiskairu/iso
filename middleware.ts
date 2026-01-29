import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith("/auth")

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/dashboard", req.url))
      }
      return null
    }

    const isUploads = req.nextUrl.pathname.startsWith("/uploads")

    if (isUploads) {
      const imagePath = req.nextUrl.pathname.replace("/uploads/", "")
      const url = req.nextUrl.clone()
      url.pathname = "/api/images"
      url.searchParams.set("path", imagePath)
      return NextResponse.rewrite(url)
    }

    if (!isAuth && !isUploads) {
      let from = req.nextUrl.pathname
      if (req.nextUrl.search) {
        from += req.nextUrl.search
      }
      return NextResponse.redirect(
        new URL(`/auth/signin?from=${encodeURIComponent(from)}`, req.url)
      )
    }

    // Role-based access control
    const role = (token as any)?.role
    const isAdminPage = req.nextUrl.pathname.startsWith("/admin")
    const isPartnerPage = req.nextUrl.pathname.startsWith("/partner")

    if (isAdminPage && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    if (isPartnerPage && role !== "PARTNER" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    // No database or Node.js module usage here!
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow public access to /uploads
        if (req.nextUrl.pathname.startsWith("/uploads")) return true
        return true // We handle the rest in the middleware function above
      },
    },
  }
)

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/partner/:path*", "/auth/:path*", "/assessments/:path*", "/api/user/assessments/:path*", "/uploads/:path*"],
}



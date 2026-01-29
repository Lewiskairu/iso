import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET(req: NextRequest) {
    let filePath = req.nextUrl.searchParams.get("path")

    // Fallback: If rewritten from middleware, the path might be in the original URL
    if (!filePath && req.nextUrl.pathname.includes("/uploads/")) {
        filePath = req.nextUrl.pathname.split("/uploads/")[1]
    }

    console.log("Serving image path:", filePath, "from URL:", req.url)

    if (!filePath) {
        return new NextResponse("Missing path", { status: 400 })
    }

    // Sanitize path to prevent directory traversal
    const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '')
    const absolutePath = path.join(process.cwd(), "public", "uploads", safePath)

    if (!fs.existsSync(absolutePath)) {
        return new NextResponse("File not found", { status: 404 })
    }

    try {
        const fileBuffer = fs.readFileSync(absolutePath)
        const ext = path.extname(absolutePath).toLowerCase()

        let contentType = "application/octet-stream"
        if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg"
        else if (ext === ".png") contentType = "image/png"
        else if (ext === ".webp") contentType = "image/webp"
        else if (ext === ".avif") contentType = "image/avif"
        else if (ext === ".gif") contentType = "image/gif"
        else if (ext === ".svg") contentType = "image/svg+xml"

        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        })
    } catch (error) {
        console.error("Error serving image:", error)
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}

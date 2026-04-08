import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

/**
 * Uploads a file to Supabase Storage, or falls back to local disk if credentials are not configured.
 * This ensures the app works smoothly on Vercel while remaining easy to run locally.
 */
export async function uploadFileToSupabase(
    buffer: Buffer,
    fileName: string,
    bucket: string = 'uploads',
    contentType: string = 'image/jpeg'
): Promise<string> {
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    // Fallback to local disk if Supabase is not configured
    if (!supabaseUrl || !supabaseServiceKey) {
        console.warn("⚠️ Missing Supabase credentials. Falling back to local storage for file upload.")
        // Sub-folder mapping (partners -> uploads/partners)
        const folderName = bucket === 'partners' ? 'uploads/partners' : 'uploads'
        const uploadDir = path.join(process.cwd(), 'public', folderName)

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true })
        }

        const filePath = path.join(uploadDir, fileName)
        fs.writeFileSync(filePath, buffer)

        return `/${folderName}/${fileName}`
    }

    // Supabase Upload Path
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false }
    })

    const { data, error } = await supabase.storage
        .from(bucket === 'partners' ? 'uploads' : bucket) // Use 'uploads' bucket by default, or adjust if you have a separate partners bucket
        .upload(bucket === 'partners' ? `partners/${fileName}` : fileName, buffer, {
            contentType: contentType,
            upsert: true
        })

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`)
    }

    const { data: publicUrlData } = supabase.storage
        .from(bucket === 'partners' ? 'uploads' : bucket)
        .getPublicUrl(data.path)

    return publicUrlData.publicUrl
}

/**
 * Deletes a file from Supabase Storage or local disk.
 */
export async function deleteFileFromSupabase(fileUrl: string) {
    if (!fileUrl) return;

    // Local fallback deletion
    if (fileUrl.startsWith('/uploads/')) {
        try {
            const filePath = path.join(process.cwd(), 'public', fileUrl)
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath)
            }
        } catch (e) {
            console.error("Failed to delete local file:", e)
        }
    }

    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) return;
    const supabase = createClient(supabaseUrl, supabaseServiceKey, { auth: { persistSession: false } })

    try {
        // Both standard uploads and partners uploads go inside the 'uploads' bucket here
        const urlParts = fileUrl.split(`/storage/v1/object/public/uploads/`)
        if (urlParts.length > 1) {
            const filePath = urlParts[1] // This will be "filename.jpg" or "partners/filename.jpg"
            await supabase.storage.from('uploads').remove([filePath])
        }
    } catch (err) {
        console.error("Failed to delete from supabase:", err)
    }
}

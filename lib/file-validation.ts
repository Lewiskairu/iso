export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB

export function isValidImageFile(file: File): { valid: boolean; error?: string } {
    if (!file || file.size === 0) {
        return { valid: false, error: 'Empty file' }
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return { valid: false, error: 'File exceeds maximum size of 5MB' }
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return { valid: false, error: 'Invalid file type. Only JPEG, PNG, WEBP, and GIF are allowed.' }
    }

    const ext = file.name.split('.').pop()?.toLowerCase()
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif']

    if (!ext || !allowedExtensions.includes(ext)) {
        return { valid: false, error: 'Invalid file extension' }
    }

    return { valid: true }
}

/**
 * Validates the magic bytes of a buffer to ensure it's a real image
 */
export function validateImageMagicBytes(buffer: Buffer): boolean {
    // Read first few bytes
    const hex = buffer.toString('hex', 0, 4)

    // Magic bytes signatures
    const signatures = [
        '89504e47', // PNG
        'ffd8ffe0', 'ffd8ffe1', 'ffd8ffe2', 'ffd8ffe3', 'ffd8ffe8', // JPEG
        '47494638', // GIF
        '52494646'  // WEBP (usually starts with RIFF, then WEBP at byte 8)
    ]

    // Allow WEBP if it starts with '52494646' (RIFF) and has '57454250' (WEBP) at byte 8
    if (hex === '52494646') {
        const format = buffer.toString('hex', 8, 12)
        if (format === '57454250') return true
    }

    return signatures.includes(hex)
}

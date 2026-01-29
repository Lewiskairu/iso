"use client"

import Image from "next/image"
import { useState } from "react"

interface OptimizedAvatarProps {
    src?: string | null
    alt: string
    fallback: string
    size?: number
    className?: string
}

export default function OptimizedAvatar({
    src,
    alt,
    fallback,
    size = 32,
    className = ""
}: OptimizedAvatarProps) {
    const [imageError, setImageError] = useState(false)

    // Get initials from fallback text (first letter of each word, max 2)
    const getInitials = (text: string) => {
        const words = text.trim().split(/\s+/)
        if (words.length === 1) {
            return words[0].substring(0, 2).toUpperCase()
        }
        return (words[0][0] + (words[1]?.[0] || '')).toUpperCase()
    }

    const initials = getInitials(fallback)

    // Generate consistent color based on name
    const getColorFromName = (name: string) => {
        const colors = [
            'from-blue-400 to-blue-600',
            'from-purple-400 to-purple-600',
            'from-pink-400 to-pink-600',
            'from-green-400 to-green-600',
            'from-yellow-400 to-yellow-600',
            'from-red-400 to-red-600',
            'from-indigo-400 to-indigo-600',
            'from-teal-400 to-teal-600',
        ]
        const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return colors[hash % colors.length]
    }

    return (
        <div
            className={`relative rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-br ${getColorFromName(fallback)} ${className}`}
            style={{ width: size, height: size }}
        >
            {src && !imageError ? (
                <Image
                    src={src}
                    alt={alt}
                    width={size}
                    height={size}
                    className="object-cover"
                    onError={() => setImageError(true)}
                    loading="lazy"
                    quality={75}
                    unoptimized={true}
                />
            ) : (
                <span
                    className="text-white font-bold select-none"
                    style={{ fontSize: `${size * 0.4}px` }}
                >
                    {initials}
                </span>
            )}
        </div>
    )
}

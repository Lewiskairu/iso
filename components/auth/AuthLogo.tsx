"use client"

import { useState } from "react"

interface AuthLogoProps {
  logo?: string | null
  companyName?: string
}

export default function AuthLogo({ logo, companyName }: AuthLogoProps) {
  const [imageError, setImageError] = useState(false)
  const displayName = companyName || "ISO"

  if (logo && !imageError) {
    return (
      <div className="flex justify-center mb-4">
        <div className="h-16 w-16 relative flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logo}
            alt={displayName}
            className="h-16 w-16 object-contain"
            onError={() => setImageError(true)}
          />
        </div>
      </div>
    )
  }

  // Fallback to default logo
  return (
    <div className="flex justify-center mb-4">
      <div className="h-16 w-16 bg-primary rounded-xl flex items-center justify-center shadow-lg">
        <span className="text-primary-foreground text-2xl font-bold">
          {displayName.charAt(0).toUpperCase()}
        </span>
      </div>
    </div>
  )
}

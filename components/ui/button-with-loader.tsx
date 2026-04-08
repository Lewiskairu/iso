"use client"

import { Button, ButtonProps } from "@/components/ui/button"
import { ButtonLoader } from "@/components/ui/loader"
import { cn } from "@/lib/utils"

interface ButtonWithLoaderProps extends ButtonProps {
  loading?: boolean
  loadingText?: string
}

export function ButtonWithLoader({
  loading = false,
  loadingText,
  children,
  disabled,
  className,
  ...props
}: ButtonWithLoaderProps) {
  return (
    <Button
      disabled={disabled || loading}
      className={cn("relative", className)}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <ButtonLoader />
        </span>
      )}
      <span className={cn(loading && "invisible")}>
        {loading && loadingText ? loadingText : children}
      </span>
    </Button>
  )
}









"use client"

import { cn } from "@/lib/utils"

interface LoaderProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

export function Loader({ size = "md", className }: LoaderProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  }

  return (
    <div
      className={cn(
        "inline-block animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]",
        sizeClasses[size],
        className
      )}
      role="status"
    >
      <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
        Loading...
      </span>
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center space-y-6">
        {/* Figma-inspired animated loader */}
        <div className="inline-flex items-center justify-center relative">
          {/* Outer ring */}
          <div className="absolute w-20 h-20 border-4 border-primary/20 rounded-full"></div>
          {/* Animated ring */}
          <div className="w-20 h-20 border-4 border-transparent border-t-primary border-r-primary rounded-full animate-spin"></div>
          {/* Inner dot */}
          <div className="absolute w-3 h-3 bg-primary rounded-full"></div>
        </div>
        {/* Loading text with fade animation */}
        <div className="space-y-2">
          <p className="text-lg font-medium text-foreground animate-pulse">
            Loading...
          </p>
          <div className="flex justify-center gap-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ButtonLoader({ className }: { className?: string }) {
  return (
    <Loader
      size="sm"
      className={cn("text-current", className)}
    />
  )
}

export function SkeletonLoader({
  className,
  variant = "default",
}: {
  className?: string
  variant?: "default" | "card" | "text" | "circle"
}) {
  const baseClasses = "animate-pulse bg-gray-200 dark:bg-gray-700"
  
  const variantClasses = {
    default: "rounded",
    card: "rounded-lg",
    text: "rounded h-4",
    circle: "rounded-full",
  }

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      aria-hidden="true"
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="border rounded-lg p-4 space-y-4">
      <SkeletonLoader variant="card" className="h-48 w-full" />
      <SkeletonLoader variant="text" className="h-6 w-3/4" />
      <SkeletonLoader variant="text" className="h-4 w-full" />
      <SkeletonLoader variant="text" className="h-4 w-2/3" />
      <div className="flex justify-between items-center">
        <SkeletonLoader variant="text" className="h-6 w-20" />
        <SkeletonLoader variant="circle" className="h-10 w-24" />
      </div>
    </div>
  )
}



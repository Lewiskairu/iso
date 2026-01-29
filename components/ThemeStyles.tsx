import { getAllSiteSettings } from "@/lib/db-helpers-settings"

export default async function ThemeStyles() {
  const settings = await getAllSiteSettings()

  // Get theme colors with defaults (Sophisticated Slate Blue palette - NO yellow/amber)
  const primaryColor = settings.theme_primary_color || "#475569"
  const primaryHoverColor = settings.theme_primary_hover_color || "#334155"
  const primarySoftColor = settings.theme_primary_soft_color || "#F1F5F9"
  const backgroundColor = settings.theme_background_color || "#FAFBFC"
  const successColor = settings.theme_success_color || "#0F766E"
  const accentColor = settings.theme_accent_color || "#7C3AED" // Muted Purple, NOT yellow
  const errorColor = settings.theme_error_color || "#DC2626"

  // Convert hex to HSL for CSS variables (Tailwind uses HSL)
  function hexToHsl(hex: string): string {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    if (!result) return "215 28% 17%" // Default

    let r = parseInt(result[1], 16) / 255
    let g = parseInt(result[2], 16) / 255
    let b = parseInt(result[3], 16) / 255

    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    let h: number, s: number, l: number = (max + min) / 2

    if (max === min) {
      h = s = 0 // achromatic
    } else {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6
          break
        case g:
          h = ((b - r) / d + 2) / 6
          break
        case b:
          h = ((r - g) / d + 4) / 6
          break
        default:
          h = 0
      }
    }

    h = Math.round(h * 360)
    s = Math.round(s * 100)
    l = Math.round(l * 100)

    return `${h} ${s}% ${l}%`
  }

  const primaryHsl = hexToHsl(primaryColor)
  const primaryHoverHsl = hexToHsl(primaryHoverColor)
  const primarySoftHsl = hexToHsl(primarySoftColor)
  const backgroundHsl = hexToHsl(backgroundColor)
  const successHsl = hexToHsl(successColor)
  const accentHsl = hexToHsl(accentColor)
  const errorHsl = hexToHsl(errorColor)

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          :root {
            --theme-primary: ${primaryHsl};
            --theme-primary-hover: ${primaryHoverHsl};
            --theme-primary-soft: ${primarySoftHsl};
            --theme-background: ${backgroundHsl};
            --theme-success: ${successHsl};
            --theme-accent: ${accentHsl};
            --theme-error: ${errorHsl};
          }
          
          /* Override primary colors */
          :root {
            --primary: var(--theme-primary) !important;
            --ring: var(--theme-primary) !important;
            --background: var(--theme-background) !important;
          }
          
          .dark {
            --primary: var(--theme-primary) !important;
            --ring: var(--theme-primary) !important;
            --background: var(--theme-background) !important;
          }
        `,
      }}
    />
  )
}

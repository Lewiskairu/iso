// This layout ensures no sidebar is rendered for the products directory to prevent double sidebar rendering.

export default function ProductsAdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

import UserSidebarDrawer from "@/components/layout/UserSidebarDrawer"

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UserSidebarDrawer>{children}</UserSidebarDrawer>
}


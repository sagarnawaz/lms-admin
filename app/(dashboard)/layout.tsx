import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { TopNav } from "@/components/top-nav"
import { getSession } from "@/lib/auth/session"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Server-side auth check without middleware. If not authenticated, redirect to login.
  const cookieStore = cookies()
  const token = (await cookieStore).get("auth-token")?.value
  if (!token) {
    redirect("/login")
  }

  // Optionally fetch user details/role to render conditionally
  const session = await getSession()
  if (!session?.ok) {
    redirect("/login")
  }

  return (
    <SidebarProvider>
      <AppSidebar role={session.user?.role || "instructor"} />
      <SidebarInset className="min-h-[100svh]">
        <header className="flex h-14 items-center gap-2 border-b px-3 bg-secondary text-secondary-foreground">
          <SidebarTrigger />
          <TopNav user={session.user} />
        </header>
        <main className="p-4 bg-background text-foreground">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

// Ensure this layout is always dynamic so cookies are evaluated per-request
export const dynamic = "force-dynamic"

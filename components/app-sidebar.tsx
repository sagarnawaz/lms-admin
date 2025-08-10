"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Boxes, FileText, Layers, ListChecks, School, Shapes, Video, File, LogOut, Home } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

const items = [
  { title: "Dashboard", href: "/", icon: Home },
  { title: "Tracks", href: "/tracks", icon: School },
  { title: "Subjects", href: "/subjects", icon: BookOpen },
  { title: "Chapters", href: "/chapters", icon: Layers },
  { title: "Topics", href: "/topics", icon: Shapes },
  { title: "Exams", href: "/exams", icon: ListChecks },
  { title: "Questions", href: "/questions", icon: FileText },
  { title: "Videos", href: "/videos", icon: Video },
  { title: "Notes", href: "/notes", icon: File },
]

export function AppSidebar({ role = "instructor" }: { role?: string }) {
  const pathname = usePathname()
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="px-2 py-1.5 text-sm font-semibold text-sidebar-foreground">
          LMS Admin
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Content</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {role?.toLowerCase() === "admin" ? (
          <SidebarGroup>
            <SidebarGroupLabel>{"Admin Only"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Activity Logs">
                    <Link href="/activity">
                      {/* optional logs page */}
                      <FileText />
                      <span>Activity Logs</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      <SidebarFooter>
        <form action="/api/auth/logout" method="post" className="px-2 pb-2">
          <Button variant="outline" className="w-full justify-start bg-transparent" type="submit">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </Button>
        </form>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

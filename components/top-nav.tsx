"use client"

import { UserCircle } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Bell, Settings } from "lucide-react"
import { Input } from "@/components/ui/input"

export function TopNav({
  user = { name: "User", email: "user@demo.com" },
}: { user?: { name?: string; email?: string; avatarUrl?: string } }) {
  return (
    <div className="flex w-full items-center gap-3">
      {/* Left: Logo + Name */}
      <Link href="/" className="hidden sm:flex items-center gap-2 text-secondary-foreground">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Logo" className="h-6 w-6 rounded-xl" />
        <span className="text-sm font-semibold">LMS Admin</span>
      </Link>

      {/* Center: Search (hidden on xs) */}
      <div className="flex-1 max-w-lg hidden md:block">
        <Input placeholder="Search tracks, subjects, exams…" className="bg-background" />
      </div>

      {/* Right: Actions + User */}
      <div className="flex items-center gap-2 ml-auto text-foreground">
        <button aria-label="Notifications" className="p-2 rounded hover:bg-accent/30">
          <Bell className="h-5 w-5" />
        </button>
        <button aria-label="Settings" className="p-2 rounded hover:bg-accent/30">
          <Settings className="h-5 w-5" />
        </button>
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-sm font-medium">{user?.name || "User"}</span>
          <span className="text-xs text-muted-foreground">{user?.email || ""}</span>
        </div>
        {user?.avatarUrl ? (
          <Image
            src={user.avatarUrl || "/placeholder.svg"}
            alt="Avatar"
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : (
          <UserCircle className="h-8 w-8 text-muted-foreground" />
        )}
      </div>
    </div>
  )
}

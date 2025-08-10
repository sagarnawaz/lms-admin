"use client"

import type React from "react"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { LogIn, Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { login } from "@/app/actions/auth"

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: "", password: "" })

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData()
    formData.append("email", form.email)
    formData.append("password", form.password)

    startTransition(async () => {
      const res = await login(formData)
      if (res?.ok) {
        toast({ title: "Welcome back", description: "You are now signed in." })
        // Navigate to dashboard and force a refresh so server components re-read cookies
        router.replace("/")
        router.refresh()
      } else {
        toast({
          title: "Login failed",
          description: res?.message || "Invalid credentials",
          variant: "destructive",
        })
      }
    })
  }

  return (
    <div className="min-h-[100svh] grid grid-cols-1 md:grid-cols-2">
      <div className="hidden md:block relative bg-muted">
        <Image src="/login.png?height=1200&width=1200" alt="Cover" fill className="object-cover" priority />
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Admin Sign in</CardTitle>
            <CardDescription>{"Use your admin or instructor credentials to access the dashboard."}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                  placeholder="admin/instructor mail"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link className="text-sm underline" href="#">
                    {"Forgot password?"}
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
                    placeholder="********"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                <LogIn className="mr-2 h-4 w-4" />
                {isPending ? "Signing in..." : "Sign in"}
              </Button>
              <p className="text-xs text-muted-foreground">
                {"By signing in you agree to our "}
                <Link href="#" className="underline">
                  terms
                </Link>
                {" and "}
                <Link href="#" className="underline">
                  privacy policy
                </Link>
                {"."}
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FileText, BarChart3, PlusCircle, Home } from "lucide-react"

export default function Navigation() {
  const pathname = usePathname()

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === path
    }
    return pathname.startsWith(path)
  }

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <span className="font-bold text-xl">FormBuilder</span>
          </Link>

          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant={isActive("/") ? "default" : "ghost"} size="sm" className="flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Button>
            </Link>

            <Link href="/forms">
              <Button
                variant={isActive("/forms") && !isActive("/forms/create") ? "default" : "ghost"}
                size="sm"
                className="flex items-center space-x-2"
              >
                <FileText className="h-4 w-4" />
                <span>Forms</span>
              </Button>
            </Link>

            <Link href="/forms/create">
              <Button
                variant={isActive("/forms/create") ? "default" : "ghost"}
                size="sm"
                className="flex items-center space-x-2"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Create</span>
              </Button>
            </Link>

            <Link href="/analytics">
              <Button
                variant={isActive("/analytics") ? "default" : "ghost"}
                size="sm"
                className="flex items-center space-x-2"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Analytics</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

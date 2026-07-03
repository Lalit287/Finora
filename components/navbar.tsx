'use client'

import { Menu, Moon, Sun, Bell, Search } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from './theme-provider'
import Link from 'next/link'

interface NavbarProps {
  onSidebarToggle: () => void
}

export default function Navbar({ onSidebarToggle }: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const { user } = useAuth()
  const { theme, toggleTheme, isDark } = useTheme()

  const name = user?.name || 'Guest'
  const initials = name.slice(0, 2).toUpperCase()

  return (
    <nav
      className="h-[72px] bg-card border-b border-border flex items-center justify-between px-5 sticky top-0 z-40"
      style={{ boxShadow: '0 1px 0 0 #1E293B, 0 4px 24px rgba(0,0,0,0.25)' }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onSidebarToggle}
          className="w-9 h-9 flex items-center justify-center hover:bg-muted rounded-xl transition-colors border border-transparent hover:border-border"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Search bar */}
        <div
          className={cn(
            'hidden lg:flex items-center gap-2.5 bg-muted border rounded-xl px-3 py-2 transition-all duration-200 cursor-text',
            searchOpen
              ? 'border-primary/40 ring-1 ring-primary/20 w-64'
              : 'border-border w-52 hover:border-border/80'
          )}
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground flex-1 min-w-0"
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
          />
          <div className="hidden lg:flex items-center gap-0.5 flex-shrink-0">
            <kbd className="text-xs text-muted-foreground bg-background border border-border rounded px-1 py-0.5 font-mono">⌘K</kbd>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Mobile search */}
        <button className="lg:hidden w-9 h-9 flex items-center justify-center hover:bg-muted rounded-xl transition-colors border border-transparent hover:border-border">
          <Search className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Notifications */}
        <button
          className="relative w-9 h-9 flex items-center justify-center hover:bg-muted rounded-xl transition-colors border border-transparent hover:border-border"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-card" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center hover:bg-muted rounded-xl transition-colors border border-transparent hover:border-border"
          aria-label="Toggle theme"
        >
          {isDark
            ? <Sun className="w-4 h-4 text-muted-foreground" />
            : <Moon className="w-4 h-4 text-muted-foreground" />}
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-border mx-1" />

        {/* User */}
        <Link href="/profile" className="flex items-center gap-2.5 hover:bg-muted border border-transparent hover:border-border rounded-xl pl-2 pr-3 py-1.5 transition-all group">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-foreground leading-tight">{name}</p>
            <p className="text-xs text-muted-foreground leading-tight">Premium</p>
          </div>
        </Link>
      </div>
    </nav>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Wallet,
  Settings,
  User,
  Home,
  PieChart,
  CreditCard,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useTransactionStats } from '@/lib/hooks/useTransactions'
import { useBudgets } from '@/lib/hooks/useBudgets'

interface SidebarProps {
  isOpen: boolean
}

const menuItems = [
  { icon: Home, label: 'Dashboard', href: '/', badgeKey: 'dashboard' as const },
  { icon: Wallet, label: 'Transactions', href: '/transactions', badgeKey: 'transactions' as const },
  { icon: PieChart, label: 'Analytics', href: '/analytics', badgeKey: 'analytics' as const },
  { icon: CreditCard, label: 'Budgets', href: '/budgets', badgeKey: 'budgets' as const },
]

const bottomItems = [
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()

  // Dynamic counts for menu badges
  const { data: stats } = useTransactionStats()
  const { data: budgets } = useBudgets()

  const getBadgeValue = (key: 'dashboard' | 'transactions' | 'analytics' | 'budgets') => {
    if (key === 'transactions') return stats?.totalCount ? String(stats.totalCount) : null
    if (key === 'budgets') return budgets?.length ? String(budgets.length) : null
    return null
  }

  const name = user?.name || 'Guest'
  const email = user?.email || 'guest@finora.io'
  const initials = name.slice(0, 2).toUpperCase()

  return (
    <aside
      className={cn(
        'flex-shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out',
        isOpen ? 'w-64' : 'w-[72px]'
      )}
      style={{ boxShadow: '1px 0 0 0 #1E293B, 4px 0 24px rgba(0,0,0,0.3)' }}
    >
      {/* Logo */}
      <div className="flex items-center h-[72px] border-b border-sidebar-border px-4 gap-3 overflow-hidden">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6383FF] to-[#4a6fd8] flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-lg shadow-blue-900/40">
          F
        </div>
        {isOpen && (
          <div className="overflow-hidden">
            <span className="font-bold text-base text-sidebar-foreground tracking-tight block">Finora</span>
            <span className="text-xs text-muted-foreground">Finance Dashboard</span>
          </div>
        )}
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-1">
        {isOpen && (
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-3 mb-3">
            Main Menu
          </p>
        )}
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const badge = getBadgeValue(item.badgeKey)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                isOpen ? '' : 'justify-center',
                isActive
                  ? 'bg-primary/15 text-primary border border-primary/20 shadow-lg shadow-primary/10'
                  : 'text-sidebar-foreground hover:bg-white/5 hover:text-white border border-transparent'
              )}
              title={!isOpen ? item.label : undefined}
            >
              {/* Active indicator bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary rounded-r-full" />
              )}

              <Icon className={cn('flex-shrink-0 transition-transform duration-200 w-[18px] h-[18px] group-hover:scale-110')} />

              {isOpen && (
                <>
                  <span className="text-sm font-medium flex-1 whitespace-nowrap">{item.label}</span>
                  {badge && (
                    <span className={cn(
                      'text-xs font-bold px-1.5 py-0.5 rounded-md',
                      isActive ? 'bg-primary/30 text-primary' : 'bg-muted text-muted-foreground'
                    )}>
                      {badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          )
        })}

      </nav>

      {/* Bottom Nav */}
      <div className="border-t border-sidebar-border py-4 px-3 space-y-1">
        {bottomItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                isOpen ? '' : 'justify-center',
                isActive
                  ? 'bg-primary/15 text-primary border border-primary/20'
                  : 'text-sidebar-foreground hover:bg-white/5 hover:text-white border border-transparent'
              )}
              title={!isOpen ? item.label : undefined}
            >
              <Icon className="w-[18px] h-[18px] flex-shrink-0 group-hover:scale-110 transition-transform" />
              {isOpen && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          )
        })}

        {/* User Avatar */}
        {isOpen && (
          <div className="flex items-center gap-3 px-3 py-2.5 mt-2 rounded-xl bg-muted/50 border border-border">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground leading-tight truncate">{name}</p>
              <p className="text-xs text-muted-foreground truncate">{email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

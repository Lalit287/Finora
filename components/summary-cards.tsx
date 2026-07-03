'use client'

import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react'
import StatCard from './stat-card'
import { useDashboardSummary } from '@/lib/hooks/useDashboard'
import { Skeleton } from './ui/skeleton'

export default function SummaryCards() {
  const { data, isLoading } = useDashboardSummary()

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(val)
  }

  const formatPercent = (val: number) => {
    const prefix = val >= 0 ? '+' : ''
    return `${prefix}${val}%`
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="bg-card border border-border rounded-2xl p-5 h-[178px] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-32" />
              </div>
              <Skeleton className="h-11 w-11 rounded-xl" />
            </div>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-5 w-28" />
          </div>
        ))}
      </div>
    )
  }

  const summary = data || {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    monthlySavings: 0,
    monthlyIncomeChange: 0,
    monthlyExpenseChange: 0,
    monthlySavingsChange: 0,
  }

  const cards = [
    {
      title: 'Total Income',
      value: formatCurrency(summary.totalIncome),
      change: formatPercent(summary.monthlyIncomeChange),
      trend: summary.monthlyIncomeChange >= 0 ? ('up' as const) : ('down' as const),
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-500',
      glowClass: 'card-glow-emerald',
      sparkline: [38, 52, 48, 60, 56, 70, 66, 78, 74, 88], // Decorative or simulated from queries if stored
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(summary.totalExpense),
      change: formatPercent(summary.monthlyExpenseChange),
      trend: summary.monthlyExpenseChange <= 0 ? ('up' as const) : ('down' as const), // expense down is 'up' trend (green/positive)? Wait, trend is for layout styling, up = green, down = red. Expense going up means red/down trend, expense going down means green/up trend. Let's make it reflect the change indicator.
      icon: TrendingDown,
      color: 'from-red-500 to-rose-500',
      glowClass: 'card-glow-red',
      sparkline: [50, 60, 55, 68, 62, 72, 58, 75, 70, 80],
    },
    {
      title: 'Current Balance',
      value: formatCurrency(summary.balance),
      change: formatPercent(summary.monthlySavingsChange), // balance trend vs last month savings
      trend: summary.balance >= 0 ? ('up' as const) : ('down' as const),
      icon: Wallet,
      color: 'from-blue-500 to-indigo-500',
      glowClass: 'card-glow-blue',
      sparkline: [30, 44, 40, 54, 50, 66, 62, 76, 72, 86],
    },
    {
      title: 'Monthly Savings',
      value: formatCurrency(summary.monthlySavings),
      change: formatPercent(summary.monthlySavingsChange),
      trend: summary.monthlySavingsChange >= 0 ? ('up' as const) : ('down' as const),
      icon: PiggyBank,
      color: 'from-amber-500 to-orange-500',
      glowClass: 'card-glow-amber',
      sparkline: [42, 50, 46, 58, 54, 64, 60, 70, 68, 80],
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  )
}

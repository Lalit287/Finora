'use client'

import { useState, useEffect } from 'react'
import SummaryCards from './summary-cards'
import RecentTransactions from './recent-transactions'
import AddTransactionModal from './add-transaction-modal'
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Zap,
  Bell,
  Target,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  BadgeDollarSign,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import {
  useCashFlow,
  useHealthScore,
  useSavingsGoals,
  useUpcomingBills,
} from '@/lib/hooks/useDashboard'
import { Skeleton } from './ui/skeleton'
import Link from 'next/link'

// ─── Live Clock ──────────────────────────────────────────────────────────────
function useLiveClock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  if (!now) {
    return { time: '--:--', date: '...', greeting: 'Welcome' }
  }

  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening'
  return { time, date, greeting }
}

// ─── Quick Actions ────────────────────────────────────────────────────────────
const quickActions = [
  { label: 'Add Expense', icon: Plus, color: 'text-red-400', bg: 'bg-red-500/10 hover:bg-red-500/20 border-red-500/20', action: 'expense' },
  { label: 'Add Income', icon: BadgeDollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/20', action: 'income' },
]

// ─── Cash Flow Widget ─────────────────────────────────────────────────────────
function CashFlowWidget() {
  const { data: cashFlow = [], isLoading } = useCashFlow()

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-5 card-glow">
        <h3 className="font-bold text-foreground text-sm mb-4">Cash Flow</h3>
        <div className="h-28 flex items-end gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="flex-1 h-20" />
          ))}
        </div>
      </div>
    )
  }

  const maxVal = Math.max(...cashFlow.flatMap(c => [c.income, c.expense]), 1)

  return (
    <div className="bg-card border border-border rounded-2xl p-5 card-glow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-foreground text-sm">Cash Flow</h3>
          <p className="text-xs text-muted-foreground">Income vs Expenses</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />Income</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" />Expense</span>
        </div>
      </div>
      <div className="flex items-end gap-2 h-28">
        {cashFlow.map((cf, i) => (
          <div key={cf.month} className="flex-1 flex flex-col items-center gap-0.5">
            <div className="flex items-end gap-0.5 w-full h-20">
              <div
                className="flex-1 bg-primary/60 rounded-t-sm transition-all duration-500 hover:bg-primary"
                style={{ height: `${(cf.income / maxVal) * 100}%` }}
                title={`Income: ₹${cf.income.toLocaleString('en-IN')}`}
              />
              <div
                className="flex-1 bg-red-500/60 rounded-t-sm transition-all duration-500 hover:bg-red-400"
                style={{ height: `${(cf.expense / maxVal) * 100}%` }}
                title={`Expense: ₹${cf.expense.toLocaleString('en-IN')}`}
              />
            </div>
            <span className="text-xs text-muted-foreground">{cf.month}</span>
          </div>
        ))}
      </div>
    </div>
  )
}


// ─── Financial Health Score ───────────────────────────────────────────────────
function FinancialHealthScore() {
  const { data: health, isLoading } = useHealthScore()

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-5 card-glow h-[178px]">
        <div className="flex items-center gap-4 h-full">
          <Skeleton className="w-20 h-20 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      </div>
    )
  }

  const score = health?.score ?? 0
  const label = health?.label ?? 'calculating...'
  const circumference = 2 * Math.PI * 32
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="bg-card border border-border rounded-2xl p-5 card-glow flex items-center gap-5">
      <div className="relative flex-shrink-0">
        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle cx="42" cy="42" r="32" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/60" />
          <circle
            cx="42" cy="42" r="32"
            fill="none"
            stroke="url(#scoreGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 42 42)"
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6383FF" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-foreground text-sm">Financial Health</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Score is <span className="text-emerald-400 font-semibold">{label}</span>. Keep it up!
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Savings Rate', val: `${health?.breakdown.savingsRate ?? 0}%`, ok: (health?.breakdown.savingsRate ?? 0) >= 20 },
            { label: 'Budget Limit', val: `${health?.breakdown.budgetScore ?? 0}/30`, ok: (health?.breakdown.budgetScore ?? 0) >= 20 },
            { label: 'Goals Metric', val: `${health?.breakdown.goalsScore ?? 0}/30`, ok: (health?.breakdown.goalsScore ?? 0) >= 15 },
          ].map(({ label, val, ok }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={cn('w-1.5 h-1.5 rounded-full', ok ? 'bg-emerald-400' : 'bg-amber-400')} />
              <span className="text-xs text-muted-foreground truncate">{label}</span>
              <span className={cn('text-xs font-semibold ml-auto', ok ? 'text-emerald-400' : 'text-amber-400')}>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Savings Goals ────────────────────────────────────────────────────────────
function SavingsGoals() {
  const { data: goals = [], isLoading } = useSavingsGoals()

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-5 card-glow">
        <h3 className="font-bold text-foreground text-sm mb-4">Savings Goals</h3>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 card-glow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-foreground text-sm">Savings Goals</h3>
        </div>
        <Link href="/settings" className="text-xs text-primary hover:text-primary/80 transition-colors font-medium">
          + Add Goal
        </Link>
      </div>
      <div className="space-y-4">
        {goals.length > 0 ? (
          goals.map((g) => {
            const pct = Math.round((g.currentAmount / g.targetAmount) * 100)
            return (
              <div key={g.id}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-medium text-foreground">{g.label}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    ₹{g.currentAmount.toLocaleString('en-IN')} / ₹{g.targetAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-700 shadow-md', g.color || 'bg-primary', g.shadowColor || 'shadow-primary/20')}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{pct}% complete</p>
              </div>
            )
          })
        ) : (
          <p className="text-xs text-muted-foreground text-center py-4">No savings goals created yet.</p>
        )}
      </div>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function DashboardContent() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'income' | 'expense'>('expense')
  const { time, date, greeting } = useLiveClock()
  const { user } = useAuth()
  const { data: bills = [], isLoading: isLoadingBills } = useUpcomingBills()

  const openModal = (type: 'income' | 'expense' | null) => {
    if (type) { setModalType(type); setIsModalOpen(true) }
  }

  return (
    <main className="flex-1 overflow-auto bg-background">
      <div className="p-5 sm:p-8 space-y-6 max-w-[1600px]">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <p className="text-muted-foreground text-sm font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 opacity-60" />{time}
              </p>
              <span className="text-border hidden sm:inline">•</span>
              <p className="text-muted-foreground text-sm hidden sm:flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 opacity-60" />{date}
              </p>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              {greeting}, {user?.name || 'Guest'} 👋
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Here&apos;s what&apos;s happening with your finances today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2.5 bg-card border border-border rounded-xl hover:border-primary/30 transition-all card-glow">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-background" />
            </button>
            <button
              onClick={() => openModal('expense')}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="w-4 h-4" />
              Add Transaction
            </button>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
          {quickActions.map((a) => (
            <button
              key={a.label}
              onClick={() => openModal(a.action as 'income' | 'expense' | null)}
              className={cn(
                'flex-shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5',
                a.bg
              )}
            >
              <a.icon className={cn('w-4 h-4', a.color)} />
              <span className="text-foreground/90 whitespace-nowrap">{a.label}</span>
            </button>
          ))}
        </div>

        {/* ── Summary Cards ── */}
        <SummaryCards />

        {/* ── Row 2: Cash Flow · Health Score ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <CashFlowWidget />
          <FinancialHealthScore />
        </div>

        {/* ── Row 3: Recent Transactions | Right Panel ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Recent Transactions (spans 2 cols) */}
          <div className="lg:col-span-2">
            <RecentTransactions onAddTransaction={() => openModal('expense')} />
          </div>

          {/* Right Panel */}
          <div className="space-y-5">
            {/* Savings Goals */}
            <SavingsGoals />

            {/* Upcoming Bills */}
            <div className="bg-card border border-border rounded-2xl p-5 card-glow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <h3 className="font-bold text-foreground text-sm">Upcoming Bills</h3>
                </div>
                <Link href="/settings" className="text-xs text-primary hover:text-primary/80 transition-colors font-medium flex items-center gap-0.5">
                  See all <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-2.5">
                {isLoadingBills ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded-lg" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-3 w-1/3" />
                        <Skeleton className="h-2 w-1/4" />
                      </div>
                      <Skeleton className="h-4 w-12" />
                    </div>
                  ))
                ) : bills.length > 0 ? (
                  bills.map((bill) => (
                    <div key={bill.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-sm', bill.color)}>
                        {bill.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{bill.name}</p>
                        <p className="text-xs text-muted-foreground">Due {bill.dueLabel} ({bill.daysUntil} days left)</p>
                      </div>
                      <span className="text-sm font-bold text-foreground tabular-nums">
                        ₹{bill.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">No upcoming bills.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile FAB */}
      <button
        onClick={() => openModal('expense')}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-110 transition-transform z-30"
        aria-label="Add transaction"
      >
        <Plus className="w-6 h-6" />
      </button>

      <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </main>
  )
}

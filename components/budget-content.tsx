'use client'

import { useState } from 'react'
import {
  Plus, AlertTriangle, CheckCircle, TrendingUp, TrendingDown, Wallet,
  Target, ShieldCheck, BarChart3, ChevronRight, Bell, Zap,
  X, DollarSign, Tag, Edit2, Trash2, History,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  Tooltip, Legend, PointElement, LineElement, Filler,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import {
  useBudgets,
  useCreateBudget,
  useUpdateBudget,
  useDeleteBudget,
  Budget,
} from '@/lib/hooks/useBudgets'
import { Skeleton } from './ui/skeleton'
import { toast } from 'sonner'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, PointElement, LineElement, Filler)

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#111827',
      borderColor: '#1E293B',
      borderWidth: 1,
      titleColor: '#F1F5F9',
      bodyColor: '#94A3B8',
      padding: 12,
      cornerRadius: 10,
    },
  },
}
const gridStyle = { color: 'rgba(30,41,59,0.8)', drawBorder: false }
const tickStyle = { color: '#64748B', font: { size: 11 } }

const CATEGORIES_LIST = [
  { name: 'Food & Dining', icon: '🍔', color: 'from-orange-500 to-red-500', glowColor: 'shadow-orange-500/20', progressColor: '#F97316' },
  { name: 'Transport', icon: '🚗', color: 'from-blue-500 to-indigo-600', glowColor: 'shadow-blue-500/20', progressColor: '#6383FF' },
  { name: 'Entertainment', icon: '🎮', color: 'from-violet-500 to-purple-600', glowColor: 'shadow-violet-500/20', progressColor: '#A78BFA' },
  { name: 'Utilities', icon: '⚡', color: 'from-yellow-500 to-amber-600', glowColor: 'shadow-yellow-500/20', progressColor: '#F59E0B' },
  { name: 'Shopping', icon: '🛍️', color: 'from-pink-500 to-rose-500', glowColor: 'shadow-pink-500/20', progressColor: '#EC4899' },
  { name: 'Medical', icon: '💊', color: 'from-red-500 to-rose-600', glowColor: 'shadow-red-500/20', progressColor: '#EF4444' },
  { name: 'Travel', icon: '✈️', color: 'from-cyan-500 to-teal-500', glowColor: 'shadow-cyan-500/20', progressColor: '#06B6D4' },
  { name: 'Bills', icon: '🧾', color: 'from-emerald-500 to-green-600', glowColor: 'shadow-emerald-500/20', progressColor: '#10B981' },
]

// ─── Budget Card ─────────────────────────────────────────────────────────────
function BudgetCard({ budget, onEdit }: { budget: Budget; onEdit: (b: Budget) => void }) {
  const pct = Math.min((budget.spent / budget.limitAmount) * 100, 100)
  const remaining = budget.limitAmount - budget.spent
  const isOver = budget.spent > budget.limitAmount
  const isDanger = pct >= 85 && !isOver
  const isGood = pct < 60

  return (
    <div className={cn(
      'relative bg-card border rounded-2xl p-5 card-glow group transition-all duration-300 hover:-translate-y-1 overflow-hidden',
      isOver ? 'border-red-500/40' : isDanger ? 'border-amber-500/30' : 'border-border hover:border-primary/30'
    )}>
      {/* Background gradient */}
      <div className={cn('absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-300', budget.color)} />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-lg', budget.glowColor, `bg-gradient-to-br ${budget.color} opacity-90`)}>
            {budget.icon}
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">{budget.category}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{budget.description || 'Monthly allocation'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {isOver && (
            <span className="flex items-center gap-1 text-xs font-bold bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">
              <AlertTriangle className="w-3 h-3" /> Exceeded
            </span>
          )}
          {isDanger && !isOver && (
            <span className="flex items-center gap-1 text-xs font-bold bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">
              <Bell className="w-3 h-3" /> Alert
            </span>
          )}
          {isGood && (
            <span className="flex items-center gap-1 text-xs font-bold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">
              <CheckCircle className="w-3 h-3" /> On Track
            </span>
          )}
          <button
            onClick={() => onEdit(budget)}
            className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
          >
            <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Amounts */}
      <div className="flex items-end justify-between mb-3">
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Spent</p>
          <p className={cn('text-xl font-bold tabular-nums', isOver ? 'text-red-400' : isDanger ? 'text-amber-400' : 'text-foreground')}>
            ₹{budget.spent.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground mb-0.5">Budget</p>
          <p className="text-base font-semibold text-muted-foreground tabular-nums">₹{budget.limitAmount.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: isOver
                ? 'linear-gradient(90deg, #EF4444, #DC2626)'
                : isDanger
                  ? 'linear-gradient(90deg, #F59E0B, #D97706)'
                  : `linear-gradient(90deg, ${budget.progressColor}cc, ${budget.progressColor})`,
              boxShadow: `0 0 8px ${budget.progressColor}40`,
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground">{pct.toFixed(0)}% used</span>
        <span className={cn('text-xs font-bold tabular-nums',
          isOver ? 'text-red-400' : isDanger ? 'text-amber-400' : 'text-emerald-400'
        )}>
          {isOver ? `₹${Math.abs(remaining).toLocaleString('en-IN')} over` : `₹${remaining.toLocaleString('en-IN')} left`}
        </span>
      </div>

      {/* Over-budget warning banner */}
      {isOver && (
        <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
          <p className="text-xs text-red-400 font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3" />
            Budget limit exceeded by ₹{Math.abs(remaining).toLocaleString('en-IN')}!
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Budget Modal (Create & Edit & Delete) ──────────────────────────────────
function BudgetModal({ budget, onClose }: { budget: Budget | null; onClose: () => void }) {
  const isEdit = !!budget
  const createMutation = useCreateBudget()
  const updateMutation = useUpdateBudget()
  const deleteMutation = useDeleteBudget()

  const [category, setCategory] = useState(budget?.category || '')
  const [amount, setAmount] = useState(budget ? String(budget.limitAmount) : '')
  const [description, setDescription] = useState(budget?.description || '')
  const [period, setPeriod] = useState(budget?.period || 'monthly')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category || !amount) {
      toast.error('Please fill in all required fields')
      return
    }

    const selectedCategory = CATEGORIES_LIST.find(c => c.name === category) || CATEGORIES_LIST[0]

    const payload = {
      category,
      limitAmount: Number(amount),
      description,
      period,
      icon: selectedCategory.icon,
      color: selectedCategory.color,
      glowColor: selectedCategory.glowColor,
      progressColor: selectedCategory.progressColor,
    }

    try {
      if (isEdit && budget) {
        await updateMutation.mutateAsync({ id: budget.id, data: payload })
        toast.success('Budget updated successfully')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Budget created successfully')
      }
      onClose()
    } catch {
      toast.error('An error occurred. Please try again.')
    }
  }

  const handleDelete = async () => {
    if (!budget) return
    if (!window.confirm(`Are you sure you want to delete the budget for ${budget.category}?`)) return
    try {
      await deleteMutation.mutateAsync(budget.id)
      toast.success('Budget deleted successfully')
      onClose()
    } catch {
      toast.error('Failed to delete budget')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl shadow-black/60 overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">{isEdit ? 'Edit Budget' : 'Create Budget'}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{isEdit ? 'Update limits for category' : 'Set a spending limit for a category'}</p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center hover:bg-muted rounded-lg transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select value={category} onChange={e => setCategory(e.target.value)} disabled={isEdit}
                className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-3.5 text-foreground text-sm outline-none focus:border-primary/40 appearance-none cursor-pointer">
                <option value="">Select category</option>
                {CATEGORIES_LIST.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Monthly Limit</label>
            <div className="flex items-center rounded-xl border border-border bg-muted focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20">
              <DollarSign className="w-4 h-4 text-muted-foreground ml-3 flex-shrink-0" />
              <input type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)}
                className="flex-1 bg-transparent px-3 py-3.5 text-foreground text-lg font-bold placeholder:text-muted-foreground/50 outline-none tabular-nums" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Period</label>
            <div className="flex gap-2 bg-muted border border-border rounded-xl p-1">
              {['monthly', 'quarterly', 'yearly'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-colors',
                    period === p ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Description</label>
            <input
              type="text"
              placeholder="e.g. Restaurants, groceries, delivery"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-foreground text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20"
            />
          </div>
          <div className="flex gap-3 pt-1">
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center gap-1.5"
                title="Delete Budget"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-muted transition-all">Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isEdit ? 'Save Changes' : 'Create Budget'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

// ─── Charts ──────────────────────────────────────────────────────────────────
function BudgetVsActualChart({ budgets }: { budgets: Budget[] }) {
  const labels = budgets.map(b => b.category.split(' ')[0])
  const data = {
    labels,
    datasets: [
      {
        label: 'Budget', data: budgets.map(b => b.limitAmount),
        backgroundColor: 'rgba(99,131,255,0.35)', borderColor: '#6383FF', borderWidth: 1.5, borderRadius: 6,
      },
      {
        label: 'Actual', data: budgets.map(b => b.spent),
        backgroundColor: budgets.map(b => b.spent > b.limitAmount ? 'rgba(239,68,68,0.45)' : 'rgba(16,185,129,0.35)'),
        borderColor: budgets.map(b => b.spent > b.limitAmount ? '#EF4444' : '#10B981'),
        borderWidth: 1.5, borderRadius: 6,
      },
    ],
  }
  return (
    <div style={{ height: 220 }}>
      {budgets.length > 0 ? (
        <Bar data={data} options={{
          ...chartDefaults,
          plugins: {
            ...chartDefaults.plugins,
            legend: {
              display: true,
              labels: { color: '#64748B', font: { size: 11 }, boxWidth: 10, useBorderRadius: true, borderRadius: 3 },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: { grid: gridStyle, ticks: { ...tickStyle, callback: (v: string | number) => `₹${Number(v) / 1000}k` } },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No budget data to display</div>
      )}
    </div>
  )
}

function MonthlyTrendChart({ budgets }: { budgets: Budget[] }) {
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
  const totalBudget = budgets.reduce((s, b) => s + b.limitAmount, 0)
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0)
  const data = {
    labels: months,
    datasets: [
      {
        label: 'Budget', data: months.map(() => totalBudget),
        borderColor: '#6383FF', borderDash: [6, 3], borderWidth: 2,
        tension: 0, pointRadius: 0, fill: false,
      },
      {
        label: 'Actual',
        data: [82000, 91000, 105000, 88000, 97000, totalSpent],
        borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.08)', fill: true,
        tension: 0.4, borderWidth: 2, pointBackgroundColor: '#10B981', pointRadius: 4,
      },
    ],
  }
  return (
    <div style={{ height: 220 }}>
      {budgets.length > 0 ? (
        <Line data={data} options={{
          ...chartDefaults,
          plugins: {
            ...chartDefaults.plugins,
            legend: {
              display: true,
              labels: { color: '#64748B', font: { size: 11 }, boxWidth: 10, useBorderRadius: true, borderRadius: 3 },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: { grid: gridStyle, ticks: { ...tickStyle, callback: (v: string | number) => `₹${Number(v) / 1000}k` } },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No trend data to display</div>
      )}
    </div>
  )
}

function CategorySpendingChart({ budgets }: { budgets: Budget[] }) {
  const data = {
    labels: budgets.map(b => b.category.split(' ')[0]),
    datasets: [{
      data: budgets.map(b => b.spent),
      backgroundColor: budgets.map(b => b.progressColor + '99'),
      borderColor: budgets.map(b => b.progressColor),
      borderWidth: 2,
      hoverOffset: 8,
    }],
  }
  return (
    <div className="flex items-center gap-6">
      <div style={{ height: 160, width: 160, flexShrink: 0 }}>
        {budgets.length > 0 ? (
          <Doughnut data={data} options={{ ...chartDefaults, cutout: '60%' }} />
        ) : (
          <div className="h-full w-full rounded-full border-4 border-dashed border-border" />
        )}
      </div>
      <div className="flex flex-col gap-1.5 flex-1">
        {budgets.length > 0 ? (
          budgets.slice(0, 5).map(b => (
            <div key={b.id} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: b.progressColor }} />
              <span className="text-xs text-muted-foreground flex-1">{b.category.split(' ')[0]}</span>
              <span className="text-xs font-semibold text-foreground">₹{b.spent.toLocaleString('en-IN')}</span>
            </div>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">No budgets configured</span>
        )}
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────
export default function BudgetContent() {
  const [showModal, setShowModal] = useState(false)
  const [editBudget, setEditBudget] = useState<Budget | null>(null)

  const { data: budgets = [], isLoading } = useBudgets()

  const totalBudget = budgets.reduce((s, b) => s + b.limitAmount, 0)
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0)
  const remaining = totalBudget - totalSpent
  const savings = Math.max(0, remaining)
  const healthScore = totalBudget > 0 ? Math.round((savings / totalBudget) * 100) : 100
  const overBudget = budgets.filter(b => b.spent > b.limitAmount)
  const nearLimit = budgets.filter(b => b.spent / b.limitAmount >= 0.85 && b.spent <= b.limitAmount)
  const onTrack = budgets.filter(b => b.spent / b.limitAmount < 0.6)

  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`

  const circumference = 2 * Math.PI * 32
  const offset = circumference - (Math.min(healthScore, 100) / 100) * circumference

  if (isLoading) {
    return (
      <main className="flex-1 overflow-auto bg-background">
        <div className="p-5 sm:p-8 space-y-6 max-w-[1600px]">
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-36" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full" />
            ))}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 overflow-auto bg-background">
      <div className="p-5 sm:p-8 space-y-6 max-w-[1600px]">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">Budgets</h1>
            <p className="text-muted-foreground mt-1 text-sm">Stay within your monthly spending goals.</p>
          </div>
          <button
            onClick={() => { setEditBudget(null); setShowModal(true) }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:-translate-y-0.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Create Budget
          </button>
        </div>

        {/* ── Top Summary Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Monthly Budget', value: fmt(totalBudget), icon: <Wallet className="w-5 h-5 text-blue-400" />, color: 'bg-blue-500/10', sub: 'Total allocation' },
            { label: 'Remaining Budget', value: fmt(Math.max(0, remaining)), icon: <Target className="w-5 h-5 text-emerald-400" />, color: 'bg-emerald-500/10', sub: 'Available to spend' },
            { label: 'Spent This Month', value: fmt(totalSpent), icon: <TrendingDown className="w-5 h-5 text-red-400" />, color: 'bg-red-500/10', sub: `${totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of budget` },
            { label: 'Savings', value: fmt(savings), icon: <TrendingUp className="w-5 h-5 text-violet-400" />, color: 'bg-violet-500/10', sub: 'Saved this month' },
            { label: 'Budget Health', value: `${healthScore}%`, icon: <ShieldCheck className="w-5 h-5 text-amber-400" />, color: 'bg-amber-500/10', sub: overBudget.length > 0 ? `${overBudget.length} over limit` : 'All within limits' },
          ].map(({ label, value, icon, color, sub }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-4 card-glow flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', color)}>{icon}</div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground truncate">{label}</p>
                <p className="text-lg font-bold text-foreground tabular-nums">{value}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Budget Alerts ── */}
        {(overBudget.length > 0 || nearLimit.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {overBudget.map(b => (
              <div key={b.id} className="bg-red-500/8 border border-red-500/25 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-500/15 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{b.icon} {b.category}</p>
                  <p className="text-xs text-red-400">Exceeded by ₹{(b.spent - b.limitAmount).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
            {nearLimit.map(b => (
              <div key={b.id} className="bg-amber-500/8 border border-amber-500/25 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{b.icon} {b.category}</p>
                  <p className="text-xs text-amber-400">At {Math.round((b.spent / b.limitAmount) * 100)}% — Almost exceeded!</p>
                </div>
              </div>
            ))}
            {onTrack.slice(0, 1).map(b => (
              <div key={b.id} className="bg-emerald-500/8 border border-emerald-500/25 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{b.icon} {b.category}</p>
                  <p className="text-xs text-emerald-400">Well under budget — keep it up! ✨</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Budget Cards Grid ── */}
        <div>
          <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            Your Budgets
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full ml-1">{budgets.length}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {budgets.map(budget => (
              <BudgetCard key={budget.id} budget={budget} onEdit={(b) => setEditBudget(b)} />
            ))}
            {/* Add Budget Card */}
            <button
              onClick={() => { setEditBudget(null); setShowModal(true) }}
              className="border-2 border-dashed border-border rounded-2xl p-5 flex flex-col items-center justify-center gap-3 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 group min-h-[200px]"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Plus className="w-6 h-6 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-foreground">Add Budget</p>
                <p className="text-xs text-muted-foreground mt-0.5">Set a new spending goal</p>
              </div>
            </button>
          </div>
        </div>

        {/* ── Charts ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-card border border-border rounded-2xl p-5 card-glow">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-foreground text-sm">Budget vs Actual</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Compare planned vs actual spending</p>
              </div>
            </div>
            <BudgetVsActualChart budgets={budgets} />
          </div>
          <div className="bg-card border border-border rounded-2xl p-5 card-glow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground text-sm">Category Spending</h3>
            </div>
            <CategorySpendingChart budgets={budgets} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 card-glow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-foreground text-sm">Monthly Budget Trend</h3>
              <p className="text-xs text-muted-foreground mt-0.5">6-month spending vs budget overview</p>
            </div>
            <button className="text-xs text-primary font-medium hover:text-primary/80 flex items-center gap-0.5">
              View history <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <MonthlyTrendChart budgets={budgets} />
        </div>

        {/* ── Health Score + History + Quick Tip ── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Budget Health Score */}
          <div className="bg-card border border-border rounded-2xl p-5 card-glow flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <svg width="80" height="80" viewBox="0 0 84 84">
                <circle cx="42" cy="42" r="32" fill="none" stroke="#1E293B" strokeWidth="8" />
                <circle cx="42" cy="42" r="32" fill="none" stroke="url(#bhg)" strokeWidth="8"
                  strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
                  transform="rotate(-90 42 42)" />
                <defs>
                  <linearGradient id="bhg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-foreground">{healthScore}</span>
                <span className="text-xs text-muted-foreground">/100</span>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-foreground text-sm mb-0.5">Budget Health Score</h3>
              <p className="text-xs text-muted-foreground">
                Score is <span className="text-amber-400 font-semibold">{healthScore >= 80 ? 'Excellent' : healthScore >= 65 ? 'Good' : 'Fair'}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">{overBudget.length} categories over limit</p>
            </div>
          </div>

          {/* Budget History */}
          <div className="bg-card border border-border rounded-2xl p-5 card-glow">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-blue-400" />
              <h3 className="font-bold text-foreground text-sm">Budget History</h3>
            </div>
            <div className="space-y-3">
              {[
                { month: 'June 2026', budget: 117000, spent: 97000, savings: 20000 },
                { month: 'May 2026', budget: 117000, spent: 88000, savings: 29000 },
                { month: 'April 2026', budget: 110000, spent: 105000, savings: 5000 },
                { month: 'March 2026', budget: 110000, spent: 91000, savings: 19000 },
              ].map(({ month, budget, spent, savings }) => {
                const pct = Math.round((spent / budget) * 100)
                return (
                  <div key={month} className="group hover:bg-muted/30 rounded-xl p-2.5 -mx-2.5 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-foreground">{month}</span>
                      <span className={cn('text-xs font-bold', savings > 0 ? 'text-emerald-400' : 'text-red-400')}>
                        {savings > 0 ? '+' : ''}₹{savings.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: pct > 90 ? '#EF4444' : '#6383FF' }} />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-muted-foreground">{pct}% used</span>
                      <span className="text-xs text-muted-foreground">₹{spent.toLocaleString('en-IN')} / ₹{budget.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick Tip — full width */}
          <div className="xl:col-span-2 glass-blue rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-blue-400" />
              <p className="text-sm font-bold text-foreground">Quick Tip</p>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Following the <span className="text-foreground font-semibold">50/30/20 rule</span> — 50% needs, 30% wants, 20% savings can help you reach financial freedom faster.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      {(showModal || editBudget) && (
        <BudgetModal
          budget={editBudget}
          onClose={() => { setShowModal(false); setEditBudget(null) }}
        />
      )}
    </main>
  )
}

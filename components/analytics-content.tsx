'use client'

import { useState } from 'react'
import {
  TrendingUp, TrendingDown, DollarSign, Wallet, BarChart3, PieChart as PieChartIcon,
  Activity, Calendar, Download, FileText, Share2, Sparkles, ChevronRight,
  ArrowUpRight, ArrowDownRight, Brain, Target, Flame,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Filler, Tooltip, Legend,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  useMonthlyAnalytics,
  useCategoryBreakdown,
  useWeeklyAnalytics,
  useYearlyAnalytics,
  useAnalyticsSummary,
  useCashFlowAnalytics,
} from '@/lib/hooks/useAnalytics'
import { Skeleton } from './ui/skeleton'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend)

// ─── Chart helpers ───────────────────────────────────────────────────────────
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

const gridStyle = {
  color: 'rgba(30,41,59,0.8)',
  drawBorder: false,
}

const tickStyle = { color: '#64748B', font: { size: 11 } }

// ─── Components ──────────────────────────────────────────────────────────────
function SummaryCard({ label, value, change, icon, color, sub, isLoading }: {
  label: string; value: string; change: number; icon: React.ReactNode; color: string; sub?: string; isLoading?: boolean
}) {
  const positive = change >= 0

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-5 card-glow space-y-2">
        <div className="flex justify-between items-center">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <Skeleton className="w-12 h-5 rounded-full" />
        </div>
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-7 w-full" />
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 card-glow group hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
          {icon}
        </div>
        <span className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
          positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
        )}>
          {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(change)}%
        </span>
      </div>
      <p className="text-xs text-muted-foreground font-medium mb-1">{label}</p>
      <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  )
}

function ChartCard({ title, subtitle, children, action }: {
  title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 card-glow">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-foreground text-sm">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

function IncomeVsExpenseChart() {
  const { data: monthlyData = [], isLoading } = useMonthlyAnalytics(7)

  if (isLoading) {
    return <Skeleton className="h-56 w-full" />
  }

  const data = {
    labels: monthlyData.map(d => d.month),
    datasets: [
      {
        label: 'Income',
        data: monthlyData.map(d => d.income),
        borderColor: '#6383FF',
        backgroundColor: 'rgba(99,131,255,0.08)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointBackgroundColor: '#6383FF',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Expenses',
        data: monthlyData.map(d => d.expense),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239,68,68,0.06)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointBackgroundColor: '#EF4444',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  return (
    <div style={{ height: 220 }}>
      {monthlyData.length > 0 ? (
        <Line data={data} options={{
          ...chartDefaults,
          scales: {
            x: { grid: gridStyle, ticks: tickStyle },
            y: {
              grid: gridStyle, ticks: {
                ...tickStyle,
                callback: (v: string | number) => `₹${Number(v) / 1000}k`,
              }
            },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No transaction history</div>
      )}
    </div>
  )
}

function CategoryDoughnutChart() {
  const { data: breakdownData, isLoading } = useCategoryBreakdown('month')

  if (isLoading) {
    return <Skeleton className="h-44 w-full" />
  }

  const items = breakdownData?.data || []
  const labels = items.map(d => d.category.split(' ')[0])
  const values = items.map(d => d.percentage)
  const colors = items.map(d => d.color)

  const data = {
    labels,
    datasets: [{
      data: values,
      backgroundColor: colors.map(c => c + '99'),
      borderColor: colors,
      borderWidth: 2,
      hoverOffset: 8,
    }],
  }

  return (
    <div className="flex items-center gap-6">
      <div style={{ height: 180, width: 180, flexShrink: 0 }}>
        {items.length > 0 ? (
          <Doughnut data={data} options={{
            ...chartDefaults,
            cutout: '65%',
            plugins: { ...chartDefaults.plugins, legend: { display: false } },
          }} />
        ) : (
          <div className="h-full w-full rounded-full border-4 border-dashed border-border" />
        )}
      </div>
      <div className="flex flex-col gap-2 flex-1 max-h-44 overflow-y-auto scrollbar-none">
        {items.length > 0 ? (
          items.slice(0, 5).map((item, i) => (
            <div key={item.category} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: item.color }} />
              <span className="text-xs text-muted-foreground flex-1 truncate">{item.category}</span>
              <span className="text-xs font-semibold text-foreground">{item.percentage}%</span>
            </div>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">No categories this month</span>
        )}
      </div>
    </div>
  )
}

function MonthlySpendingChart() {
  const { data: monthlyData = [], isLoading } = useMonthlyAnalytics(7)

  if (isLoading) {
    return <Skeleton className="h-44 w-full" />
  }

  const data = {
    labels: monthlyData.map(d => d.month),
    datasets: [{
      label: 'Spending',
      data: monthlyData.map(d => d.expense),
      backgroundColor: monthlyData.map((_, i) => i === monthlyData.length - 1 ? '#6383FF' : 'rgba(99,131,255,0.35)'),
      borderRadius: 8,
      borderSkipped: false,
    }],
  }

  return (
    <div style={{ height: 200 }}>
      {monthlyData.length > 0 ? (
        <Bar data={data} options={{
          ...chartDefaults,
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: {
              grid: gridStyle, ticks: {
                ...tickStyle,
                callback: (v: string | number) => `₹${Number(v) / 1000}k`,
              }
            },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No monthly spend data</div>
      )}
    </div>
  )
}

function WeeklyTrendChart() {
  const { data: weeklyData = [], isLoading } = useWeeklyAnalytics()

  if (isLoading) {
    return <Skeleton className="h-44 w-full" />
  }

  const data = {
    labels: weeklyData.map(d => d.day),
    datasets: [{
      label: 'Spending',
      data: weeklyData.map(d => d.amount),
      borderColor: '#10B981',
      backgroundColor: 'rgba(16,185,129,0.1)',
      fill: true,
      tension: 0.4,
      borderWidth: 2,
      pointBackgroundColor: '#10B981',
      pointRadius: 4,
    }],
  }

  return (
    <div style={{ height: 180 }}>
      {weeklyData.length > 0 ? (
        <Line data={data} options={{
          ...chartDefaults,
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: {
              grid: gridStyle, ticks: {
                ...tickStyle,
                callback: (v: string | number) => `₹${Number(v) / 1000}k`,
              }
            },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No weekly spend data</div>
      )}
    </div>
  )
}

function CashFlowChart() {
  const { data: flowData = [], isLoading } = useCashFlowAnalytics()

  if (isLoading) {
    return <Skeleton className="h-44 w-full" />
  }

  const data = {
    labels: flowData.map(d => d.month),
    datasets: [{
      label: 'Net Cash Flow',
      data: flowData.map(d => d.net),
      backgroundColor: flowData.map(d => d.net >= 0 ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'),
      borderColor: flowData.map(d => d.net >= 0 ? '#10B981' : '#EF4444'),
      borderWidth: 2,
      borderRadius: 8,
    }],
  }

  return (
    <div style={{ height: 200 }}>
      {flowData.length > 0 ? (
        <Bar data={data} options={{
          ...chartDefaults,
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: {
              grid: gridStyle, ticks: {
                ...tickStyle,
                callback: (v: string | number) => `₹${Number(v) / 1000}k`,
              }
            },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No flow history</div>
      )}
    </div>
  )
}

function SavingsGrowthChart() {
  const { data: monthlyData = [], isLoading } = useMonthlyAnalytics(7)

  if (isLoading) {
    return <Skeleton className="h-44 w-full" />
  }

  const data = {
    labels: monthlyData.map(d => d.month),
    datasets: [{
      label: 'Savings',
      data: monthlyData.map(d => d.savings),
      borderColor: '#F59E0B',
      backgroundColor: 'rgba(245,158,11,0.12)',
      fill: true,
      tension: 0.4,
      borderWidth: 2.5,
      pointBackgroundColor: '#F59E0B',
      pointRadius: 4,
    }],
  }

  return (
    <div style={{ height: 200 }}>
      {monthlyData.length > 0 ? (
        <Line data={data} options={{
          ...chartDefaults,
          scales: {
            x: { grid: { display: false }, ticks: tickStyle },
            y: {
              grid: gridStyle, ticks: {
                ...tickStyle,
                callback: (v: string | number) => `₹${Number(v) / 1000}k`,
              }
            },
          },
        }} />
      ) : (
        <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No savings trend data</div>
      )}
    </div>
  )
}

function AIInsight({ icon, text, color, bg }: { icon: React.ReactNode; text: string; color: string; bg: string }) {
  return (
    <div className={cn('flex items-start gap-3 p-3.5 rounded-xl border border-white/5', bg)}>
      <div className={cn('mt-0.5 flex-shrink-0', color)}>{icon}</div>
      <p className="text-xs text-foreground/80 leading-relaxed">{text}</p>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────
type Period = 'Monthly' | 'Quarterly' | 'Yearly' | 'Custom'

export default function AnalyticsContent() {
  const [period, setPeriod] = useState<Period>('Monthly')

  // Stats summary hook
  const { data: summary, isLoading: isLoadingSummary } = useAnalyticsSummary()
  // Category breakdown hook
  const { data: breakdownData } = useCategoryBreakdown('month')

  const totalIncome = summary?.totalIncome || 0
  const totalExpense = summary?.totalExpense || 0
  const balance = totalIncome - totalExpense
  const monthlySavings = summary?.currentMonthIncome && summary?.currentMonthExpense
    ? summary.currentMonthIncome - summary.currentMonthExpense
    : 0

  const growthPct = totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0
  const healthScore = totalIncome > 0 ? Math.round((Math.max(0, balance) / totalIncome) * 100) : 100

  const circumference = 2 * Math.PI * 32
  const offset = circumference - (healthScore / 100) * circumference

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const topCategories = breakdownData?.data.slice(0, 4).map(c => ({
    label: c.category,
    amount: formatCurrency(c.amount),
    icon: c.category === 'Food & Dining' ? '🍔' : c.category === 'Transport' ? '🚗' : c.category === 'Shopping' ? '🛍️' : '📁',
    pct: c.percentage,
  })) || []

  return (
    <main className="flex-1 overflow-auto bg-background">
      <div className="p-5 sm:p-8 space-y-6 max-w-[1600px]">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">Analytics</h1>
            <p className="text-muted-foreground mt-1 text-sm">Visualize your financial performance.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-semibold transition-all card-glow">
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-semibold transition-all card-glow">
              <FileText className="w-4 h-4" /> PDF
            </button>
            <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:-translate-y-0.5">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* ── Period Filter ── */}
        <div className="flex items-center gap-1 bg-card border border-border rounded-xl p-1 w-fit">
          {(['Monthly', 'Quarterly', 'Yearly', 'Custom'] as Period[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={cn('px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                period === p ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'
              )}>
              {p}
            </button>
          ))}
        </div>

        {/* ── Summary Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <SummaryCard label="Income" value={formatCurrency(totalIncome)} change={14.2} icon={<TrendingUp className="w-5 h-5 text-emerald-400" />} color="bg-emerald-500/10" isLoading={isLoadingSummary} />
          <SummaryCard label="Expenses" value={formatCurrency(totalExpense)} change={-8.5} icon={<TrendingDown className="w-5 h-5 text-red-400" />} color="bg-red-500/10" isLoading={isLoadingSummary} />
          <SummaryCard label="Savings" value={formatCurrency(balance)} change={22.1} icon={<DollarSign className="w-5 h-5 text-blue-400" />} color="bg-blue-500/10" isLoading={isLoadingSummary} />
          <SummaryCard label="Net Balance" value={formatCurrency(balance)} change={5.3} icon={<Wallet className="w-5 h-5 text-violet-400" />} color="bg-violet-500/10" isLoading={isLoadingSummary} />
          <SummaryCard label="Cash Flow" value={formatCurrency(monthlySavings)} change={18.7} icon={<Activity className="w-5 h-5 text-amber-400" />} color="bg-amber-500/10" isLoading={isLoadingSummary} />
          <SummaryCard label="Savings Rate" value={`${growthPct}%`} change={4.5} icon={<BarChart3 className="w-5 h-5 text-cyan-400" />} color="bg-cyan-500/10" isLoading={isLoadingSummary} />
        </div>

        {/* ── Main Chart Row ── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2">
            <ChartCard
              title="Income vs Expenses"
              subtitle="Monthly comparison for the current year"
              action={
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded-full bg-primary inline-block" />Income</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded-full bg-red-500 inline-block" />Expenses</span>
                </div>
              }
            >
              <IncomeVsExpenseChart />
            </ChartCard>
          </div>
          <ChartCard title="Expense by Category" subtitle="Distribution this month">
            <CategoryDoughnutChart />
          </ChartCard>
        </div>

        {/* ── Charts Row 2 ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <ChartCard title="Monthly Spending" subtitle="Expense trend">
            <MonthlySpendingChart />
          </ChartCard>
          <ChartCard title="Weekly Trend" subtitle="This week's spending">
            <WeeklyTrendChart />
          </ChartCard>
          <ChartCard title="Cash Flow" subtitle="Net monthly flow">
            <CashFlowChart />
          </ChartCard>
          <ChartCard title="Savings Growth" subtitle="Month over month">
            <SavingsGrowthChart />
          </ChartCard>
        </div>

        {/* ── Bottom Row: Financial Health + Forecast + Reports + Right Sidebar ── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Left 2/3 — three cards in a tidy layout */}
          <div className="xl:col-span-2 space-y-5">
            {/* Financial Health + Savings Prediction side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Health Score */}
              <div className="bg-card border border-border rounded-2xl p-5 card-glow flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  <svg width="80" height="80" viewBox="0 0 84 84">
                    <circle cx="42" cy="42" r="32" fill="none" stroke="#1E293B" strokeWidth="8" />
                    <circle cx="42" cy="42" r="32" fill="none" stroke="url(#sg)" strokeWidth="8"
                      strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
                      transform="rotate(-90 42 42)" />
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#6383FF" />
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
                  <h3 className="font-bold text-foreground text-sm mb-1">Financial Health</h3>
                  <p className="text-xs text-muted-foreground mb-2">Score is <span className="text-emerald-400 font-semibold">{healthScore >= 70 ? 'Good' : 'Fair'}</span></p>
                  <button className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-0.5">
                    View details <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Savings Prediction */}
              <div className="glass-emerald rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Flame className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-bold text-foreground text-sm">Savings Prediction</h3>
                </div>
                <p className="text-2xl font-bold text-emerald-400 mb-1">{formatCurrency(balance * 12)}</p>
                <p className="text-xs text-muted-foreground mb-3">Projected annual savings at current rate</p>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full animate-pulse-glow" />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">75% of ₹2,88,000 goal</p>
              </div>
            </div>

            {/* Report Actions */}
            <div className="bg-card border border-border rounded-2xl p-5 card-glow">
              <h3 className="font-bold text-foreground text-sm mb-4">Generate Reports</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: <FileText className="w-4 h-4" />, label: 'Generate PDF', color: 'text-red-400', bg: 'bg-red-500/10 hover:bg-red-500/20 border-red-500/20' },
                  { icon: <Download className="w-4 h-4" />, label: 'Download Excel', color: 'text-emerald-400', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/20' },
                  { icon: <Share2 className="w-4 h-4" />, label: 'Share Report', color: 'text-blue-400', bg: 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/20' },
                ].map(({ icon, label, color, bg }) => (
                  <button key={label} className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border text-center transition-all hover:-translate-y-0.5', bg)}>
                    <div className={color}>{icon}</div>
                    <span className="text-xs font-semibold text-foreground">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            {/* Top Categories */}
            <div className="bg-card border border-border rounded-2xl p-5 card-glow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-foreground text-sm">Top Categories</h3>
                <button className="text-xs text-primary font-medium hover:text-primary/80">View all</button>
              </div>
              <div className="space-y-3">
                {topCategories.length > 0 ? (
                  topCategories.map((c, i) => (
                    <div key={c.label} className="flex items-center gap-3 group">
                      <span className="text-lg">{c.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-semibold text-foreground">{c.label}</p>
                          <p className="text-xs font-bold text-foreground">{c.amount}</p>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${c.pct}%` }} />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">No top categories configured</p>
                )}
              </div>
            </div>

            {/* Key Stats */}
            <div className="bg-card border border-border rounded-2xl p-5 card-glow space-y-3">
              <h3 className="font-bold text-foreground text-sm">Key Metrics</h3>
              {[
                { label: 'Largest Expense', val: formatCurrency(summary?.largestExpense || 0), sub: `${summary?.largestExpenseMerchant || '—'} · Expense`, icon: '✈️' },
                { label: 'Highest Income', val: formatCurrency(summary?.largestIncome || 0), sub: `${summary?.largestIncomeMerchant || '—'} · Income`, icon: '💰' },
                { label: 'Top Merchant', val: summary?.topMerchant || '—', sub: 'Most visited merchant', icon: '🏪' },
                { label: 'Most Used Category', val: summary?.mostUsedCategory || '—', sub: 'Frequently used', icon: '🔄' },
              ].map(({ label, val, sub, icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 bg-muted/40 rounded-xl hover:bg-muted/70 transition-colors">
                  <span className="text-lg">{icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-bold text-foreground">{val}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

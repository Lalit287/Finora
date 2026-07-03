'use client'

import { MoreHorizontal, TrendingDown, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CategoryStat {
  name: string
  amount: string
  percentage: number
  color: string
  bgColor: string
}

export default function QuickStats() {
  const expensesByCategory: CategoryStat[] = [
    { name: 'Food & Dining', amount: '$580', percentage: 35, color: 'bg-red-500', bgColor: 'bg-red-500/10 text-red-400' },
    { name: 'Transport', amount: '$320', percentage: 20, color: 'bg-blue-500', bgColor: 'bg-blue-500/10 text-blue-400' },
    { name: 'Entertainment', amount: '$240', percentage: 15, color: 'bg-violet-500', bgColor: 'bg-violet-500/10 text-violet-400' },
    { name: 'Utilities', amount: '$280', percentage: 17, color: 'bg-amber-500', bgColor: 'bg-amber-500/10 text-amber-400' },
    { name: 'Other', amount: '$180', percentage: 13, color: 'bg-slate-500', bgColor: 'bg-slate-500/10 text-slate-400' },
  ]

  return (
    <div className="space-y-5">
      {/* Budget Overview */}
      <div className="bg-card border border-border rounded-2xl p-5 card-glow">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-foreground text-sm">Budget Status</h3>
            <p className="text-xs text-muted-foreground mt-0.5">July 2025</p>
          </div>
          <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="space-y-4">
          {[
            { label: 'Monthly Budget', spent: 5100, total: 8500, color: 'bg-blue-500', shadow: 'shadow-blue-500/30' },
            { label: 'Food Budget', spent: 580, total: 700, color: 'bg-amber-500', shadow: 'shadow-amber-500/30' },
            { label: 'Transport', spent: 320, total: 400, color: 'bg-emerald-500', shadow: 'shadow-emerald-500/30' },
          ].map((b, i) => {
            const pct = Math.round((b.spent / b.total) * 100)
            const isOver = pct >= 80
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-medium text-foreground">{b.label}</p>
                  <p className={cn('text-xs font-bold', isOver ? 'text-amber-400' : 'text-primary')}>
                    ${b.spent.toLocaleString()} / ${b.total.toLocaleString()}
                  </p>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full shadow-lg transition-all duration-700', b.color, b.shadow)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-muted-foreground">{pct}% used</p>
                  {isOver && <p className="text-xs text-amber-400 font-semibold">⚠ Near limit</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top Expenses */}
      <div className="bg-card border border-border rounded-2xl p-5 card-glow">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <h3 className="font-bold text-foreground text-sm">Top Expenses</h3>
          </div>
          <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="space-y-3">
          {expensesByCategory.map((cat, i) => (
            <div key={i} className="flex items-center gap-3 group">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0', cat.bgColor)}>
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between mb-1">
                  <p className="text-xs font-semibold text-foreground truncate">{cat.name}</p>
                  <p className="text-xs font-bold text-foreground ml-2">{cat.amount}</p>
                </div>
                <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', cat.color)}
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground w-8 text-right flex-shrink-0">
                {cat.percentage}%
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tip */}
      <div className="glass-blue rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-blue-400" />
          <p className="text-sm font-bold text-foreground">AI Pro Tip</p>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          You&apos;re spending <span className="text-blue-400 font-semibold">15% less</span> on food this month. 
          Redirecting that saving to your emergency fund could hit your goal <span className="text-emerald-400 font-semibold">3 weeks earlier</span>!
        </p>
      </div>
    </div>
  )
}

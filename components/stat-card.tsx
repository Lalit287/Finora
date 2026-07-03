'use client'

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
  icon: LucideIcon
  color: string
  glowClass?: string
  sparkline?: number[]
}

export default function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  color,
  glowClass = '',
  sparkline = [40, 55, 48, 62, 58, 72, 68, 80, 75, 88],
}: StatCardProps) {
  const max = Math.max(...sparkline)
  const min = Math.min(...sparkline)

  return (
    <div
      className={cn(
        'relative bg-card border border-border rounded-2xl p-5 cursor-pointer group overflow-hidden transition-all duration-300 card-glow',
        glowClass
      )}
    >
      {/* Background gradient sweep on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent" />

      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{title}</p>
          <p className="text-2xl font-bold text-foreground tabular-nums animate-slide-up">{value}</p>
        </div>
        <div
          className={cn(
            'w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110',
            color
          )}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Sparkline */}
      <div className="flex items-end gap-0.5 h-10 mb-3">
        {sparkline.map((v, i) => {
          const heightPct = ((v - min) / (max - min || 1)) * 100
          return (
            <div
              key={i}
              className={cn(
                'flex-1 rounded-sm opacity-60 group-hover:opacity-90 transition-opacity duration-300',
                trend === 'up' ? 'bg-emerald-500' : 'bg-red-500'
              )}
              style={{ height: `${Math.max(heightPct, 12)}%`, transitionDelay: `${i * 20}ms` }}
            />
          )
        })}
      </div>

      {/* Change badge */}
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold',
            trend === 'up'
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-red-500/15 text-red-400'
          )}
        >
          {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </div>
        <span className="text-xs text-muted-foreground">vs last month</span>
      </div>
    </div>
  )
}

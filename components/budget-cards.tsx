'use client'

import { Plus, AlertCircle } from 'lucide-react'
import { useState } from 'react'

interface Budget {
  name: string
  spent: number
  limit: number
  color: string
}

export default function BudgetCards() {
  const [budgets] = useState<Budget[]>([
    { name: 'Food & Dining', spent: 580, limit: 600, color: 'from-red-500 to-pink-600' },
    { name: 'Transportation', spent: 320, limit: 400, color: 'from-blue-500 to-indigo-600' },
    { name: 'Entertainment', spent: 240, limit: 300, color: 'from-purple-500 to-pink-600' },
    { name: 'Utilities', spent: 280, limit: 300, color: 'from-yellow-500 to-orange-600' },
  ])

  const getWarningStatus = (spent: number, limit: number) => {
    const percentage = (spent / limit) * 100
    if (percentage >= 90) return 'critical'
    if (percentage >= 75) return 'warning'
    return 'normal'
  }

  return (
    <div className="space-y-6">
      {/* Add Budget Button */}
      <button className="w-full flex items-center justify-center gap-2 py-12 border-2 border-dashed border-border rounded-xl hover:border-primary hover:bg-muted/30 transition-all duration-200">
        <Plus className="w-5 h-5 text-muted-foreground" />
        <span className="text-muted-foreground font-medium">Add New Budget</span>
      </button>

      {/* Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((budget, index) => {
          const percentage = (budget.spent / budget.limit) * 100
          const status = getWarningStatus(budget.spent, budget.limit)

          return (
            <div
              key={index}
              className={`bg-card border rounded-xl p-6 transition-all duration-200 ${
                status === 'critical'
                  ? 'border-destructive/50 bg-destructive/5'
                  : status === 'warning'
                    ? 'border-yellow-500/50 bg-yellow-500/5'
                    : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-foreground">{budget.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    ${budget.spent.toFixed(2)} of ${budget.limit.toFixed(2)}
                  </p>
                </div>
                {status === 'critical' && (
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      status === 'critical'
                        ? 'bg-gradient-to-r from-destructive to-red-600'
                        : status === 'warning'
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-600'
                          : `bg-gradient-to-r ${budget.color}`
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </div>

              {/* Info */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  {percentage.toFixed(0)}% used
                </span>
                <span
                  className={`text-xs font-medium ${
                    status === 'critical'
                      ? 'text-destructive'
                      : status === 'warning'
                        ? 'text-yellow-600 dark:text-yellow-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  ${(budget.limit - budget.spent).toFixed(2)} left
                </span>
              </div>

              {/* Warning Badge */}
              {status === 'critical' && (
                <div className="mt-3 px-3 py-2 bg-destructive/10 rounded-lg">
                  <p className="text-xs text-destructive font-medium">
                    Budget limit almost reached!
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

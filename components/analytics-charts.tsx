'use client'

import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react'

export default function AnalyticsCharts() {
  return (
    <div className="space-y-8">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Income vs Expense */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">Income vs Expenses</h3>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div className="h-80 flex items-center justify-center bg-muted/30 rounded-lg">
            <p className="text-muted-foreground">Line Chart Component</p>
          </div>
        </div>

        {/* Expense by Category */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground">Expense by Category</h3>
            <PieChartIcon className="w-5 h-5 text-accent" />
          </div>
          <div className="h-80 flex items-center justify-center bg-muted/30 rounded-lg">
            <p className="text-muted-foreground">Pie Chart Component</p>
          </div>
        </div>
      </div>

      {/* Monthly Breakdown */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-foreground">Monthly Expenses Breakdown</h3>
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div className="h-80 flex items-center justify-center bg-muted/30 rounded-lg">
          <p className="text-muted-foreground">Bar Chart Component</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Avg Income', value: '$4,150', change: '+12%' },
          { label: 'Avg Expense', value: '$2,743', change: '-5%' },
          { label: 'Avg Savings', value: '$1,407', change: '+28%' },
        ].map((stat, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-6">
            <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold">
                {stat.change}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Search, Plus, ChevronRight, Trash2, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRecentTransactions } from '@/lib/hooks/useDashboard'
import { useDeleteTransaction } from '@/lib/hooks/useTransactions'
import { Skeleton } from './ui/skeleton'
import { toast } from 'sonner'
import Link from 'next/link'

interface RecentTransactionsProps {
  onAddTransaction: () => void
}

const CATEGORY_MAP: Record<string, { icon: string; color: string; bg: string }> = {
  'Food & Dining': { icon: '🍔', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  'Transport': { icon: '🚗', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  'Entertainment': { icon: '🎮', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  'Utilities': { icon: '⚡', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  'Shopping': { icon: '🛍️', color: 'text-pink-400', bg: 'bg-pink-500/10' },
  'Medical': { icon: '💊', color: 'text-red-400', bg: 'bg-red-500/10' },
  'Travel': { icon: '✈️', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  'Salary': { icon: '💰', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  'Freelance': { icon: '💻', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  'Investment': { icon: '📈', color: 'text-teal-400', bg: 'bg-teal-500/10' },
  'Education': { icon: '📚', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  'Bills': { icon: '🧾', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
}

export default function RecentTransactions({ onAddTransaction }: RecentTransactionsProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  const { data: transactions = [], isLoading } = useRecentTransactions()
  const deleteMutation = useDeleteTransaction()

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Transaction deleted successfully')
    } catch {
      toast.error('Failed to delete transaction')
    }
  }

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.description && tx.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = filterType === 'all' || tx.type === filterType
    return matchesSearch && matchesType
  })

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(val)
  }

  const getCategoryInfo = (category: string) => {
    return CATEGORY_MAP[category] || { icon: '💳', color: 'text-muted-foreground', bg: 'bg-muted/10' }
  }

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden card-glow">
      {/* Header */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Recent Transactions</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isLoading ? 'Loading transactions...' : `${transactions.length} recent transactions`}
            </p>
          </div>
          <button
            onClick={onAddTransaction}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 px-3 py-1.5 rounded-lg transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2 bg-muted border border-border rounded-xl px-3 py-2.5 focus-within:border-primary/40 transition-colors">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="bg-transparent outline-none text-sm flex-1 text-foreground placeholder:text-muted-foreground"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5 bg-muted border border-border rounded-xl p-1">
            {(['all', 'income', 'expense'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize',
                  filterType === type
                    ? type === 'income'
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                      : type === 'expense'
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                        : 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-border">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="px-5 py-3.5 flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-4 w-12 hidden sm:block" />
              <Skeleton className="h-5 w-20" />
            </div>
          ))
        ) : filtered.length > 0 ? (
          filtered.map((tx) => {
            const catInfo = getCategoryInfo(tx.category)
            const dateStr = new Date(tx.date).toLocaleDateString('en-IN', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
            return (
              <div
                key={tx.id}
                className="px-5 py-3.5 flex items-center gap-4 hover:bg-muted/30 transition-colors group cursor-pointer"
              >
                {/* Icon */}
                <div className={cn("w-10 h-10 rounded-xl border border-border flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-105 transition-transform", catInfo.bg)}>
                  {catInfo.icon}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{tx.merchant}</p>
                  <p className="text-xs text-muted-foreground">{tx.category}</p>
                </div>

                {/* Date */}
                <p className="text-xs text-muted-foreground hidden sm:block flex-shrink-0">{dateStr}</p>

                {/* Amount */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center',
                    tx.type === 'income' ? 'bg-emerald-500/15' : 'bg-red-500/15'
                  )}>
                    {tx.type === 'income'
                      ? <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                      : <ArrowUpRight className="w-3 h-3 text-red-400" />}
                  </div>
                  <span className={cn(
                    'font-bold text-sm tabular-nums',
                    tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                  )}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>

                {/* Delete */}
                <button
                  onClick={(e) => handleDelete(e, tx.id)}
                  disabled={deleteMutation.isPending}
                  className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/15 rounded-lg transition-all text-red-400 disabled:opacity-50"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          })
        ) : (
          /* Empty State */
          <div className="py-16 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-muted border border-border flex items-center justify-center text-3xl">
              🔍
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">No transactions found</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filter</p>
            </div>
            <button
              onClick={onAddTransaction}
              className="flex items-center gap-2 text-sm font-semibold text-primary bg-primary/10 border border-primary/20 hover:bg-primary/20 px-4 py-2 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              Add your first transaction
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-border bg-muted/20 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Showing <span className="text-foreground font-semibold">{filtered.length}</span> of <span className="text-foreground font-semibold">{transactions.length}</span> transactions
        </p>
        <Link href="/transactions" className="flex items-center gap-1 text-primary hover:gap-2 transition-all text-xs font-semibold group">
          View All
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  )
}

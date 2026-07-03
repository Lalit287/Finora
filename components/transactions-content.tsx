'use client'

import { useState, useMemo } from 'react'
import {
  Plus, Download, Search, ChevronDown, ChevronLeft, ChevronRight,
  MoreHorizontal, Edit2, Trash2, Copy, Eye, TrendingUp, TrendingDown,
  ArrowUpDown, X, Calendar, CreditCard, Tag, FileDown,
  Wallet, Receipt, MapPin, Paperclip, Hash,
  RefreshCcw, AlertCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import AddTransactionModal from './add-transaction-modal'
import {
  useTransactions,
  useTransactionStats,
  useDeleteTransaction,
  useBulkDeleteTransactions,
  Transaction,
} from '@/lib/hooks/useTransactions'
import { Skeleton } from './ui/skeleton'
import { toast } from 'sonner'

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
  'Other': { icon: '📂', color: 'text-gray-400', bg: 'bg-gray-500/10' },
}

const PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cash', 'Wallet']
const PAGE_SIZE = 8

function StatCard({ label, value, sub, icon, color, glow, isLoading }: {
  label: string; value: string; sub: string; icon: React.ReactNode; color: string; glow: string; isLoading?: boolean
}) {
  if (isLoading) {
    return (
      <div className={cn('bg-card border border-border rounded-2xl p-5 card-glow flex items-center gap-4', glow)}>
        <Skeleton className="w-11 h-11 rounded-xl flex-shrink-0" />
        <div className="space-y-1.5 flex-1 min-w-0">
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    )
  }

  return (
    <div className={cn('bg-card border border-border rounded-2xl p-5 card-glow flex items-center gap-4', glow)}>
      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium truncate">{label}</p>
        <p className="text-xl font-bold text-foreground tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: Transaction['status'] }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
      status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' :
        status === 'pending' ? 'bg-amber-500/15 text-amber-400' :
          'bg-red-500/15 text-red-400'
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full', status === 'completed' ? 'bg-emerald-400' : status === 'pending' ? 'bg-amber-400' : 'bg-red-400')} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

// ─── Details Drawer ─────────────────────────────────────────────────────────
function TransactionDrawer({ tx, onClose, onEdit, onDelete }: {
  tx: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  if (!tx) return null
  const cat = CATEGORY_MAP[tx.category] || { icon: '💳', color: 'text-muted-foreground', bg: 'bg-muted/10' }

  return (
    <div className="fixed inset-0 z-50 flex" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-card border-l border-border shadow-2xl flex flex-col animate-slide-up"
        style={{ animation: 'slide-in-right 0.3s ease-out' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-xl', cat.bg)}>
              {cat.icon}
            </div>
            <div>
              <h2 className="font-bold text-foreground text-base">{tx.merchant}</h2>
              <p className="text-xs text-muted-foreground">{tx.description || 'No description'}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl hover:bg-muted flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Amount hero */}
        <div className={cn('mx-6 mt-5 rounded-2xl p-5 flex items-center justify-between',
          tx.type === 'income' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'
        )}>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Amount</p>
            <p className={cn('text-3xl font-bold tabular-nums', tx.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
              {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
            </p>
          </div>
          {tx.type === 'income' ? <TrendingUp className="w-8 h-8 text-emerald-400 opacity-60" /> : <TrendingDown className="w-8 h-8 text-red-400 opacity-60" />}
        </div>

        {/* Details */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: <Tag className="w-3.5 h-3.5" />, label: 'Category', val: tx.category },
              { icon: <Calendar className="w-3.5 h-3.5" />, label: 'Date', val: new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
              { icon: <CreditCard className="w-3.5 h-3.5" />, label: 'Payment', val: tx.paymentMethod },
              { icon: <AlertCircle className="w-3.5 h-3.5" />, label: 'Status', val: tx.status },
            ].map(({ icon, label, val }) => (
              <div key={label} className="bg-muted/50 rounded-xl p-3 border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                  {icon}
                  <span className="text-xs">{label}</span>
                </div>
                <p className="text-sm font-semibold text-foreground capitalize">{val}</p>
              </div>
            ))}
          </div>

          {/* Notes */}
          <div className="bg-muted/50 rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Receipt className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium">Notes</span>
            </div>
            <p className="text-sm text-foreground">{tx.notes || 'No notes added.'}</p>
          </div>

          {/* Tags */}
          {tx.tags && tx.tags.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Hash className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Tags</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tx.tags.map(tag => (
                  <span key={tag} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full border border-primary/20 font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Location */}
          {tx.location && (
            <div className="bg-muted/50 rounded-xl p-4 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Location</span>
              </div>
              <p className="text-sm text-foreground">{tx.location}</p>
            </div>
          )}

          {/* Attachments placeholder */}
          <div className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-primary/40 transition-colors cursor-pointer">
            <Paperclip className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">Drop receipt or attachment here</p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button
            onClick={() => { onClose(); onEdit(tx) }}
            className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-all flex items-center justify-center gap-2"
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            onClick={() => { onClose(); onDelete(tx.id) }}
            className="flex-1 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────
export default function TransactionsContent() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'merchant'>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [drawerTx, setDrawerTx] = useState<Transaction | null>(null)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [actionMenu, setActionMenu] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Query stats
  const { data: stats, isLoading: isLoadingStats } = useTransactionStats()

  // Query transactions list
  const { data: txData, isLoading: isLoadingTx } = useTransactions({
    search,
    type: typeFilter,
    category: categoryFilter,
    paymentMethod: paymentFilter,
    status: statusFilter,
    dateFrom,
    dateTo,
    sortBy,
    sortDir,
    page,
    limit: PAGE_SIZE,
  })

  const deleteMutation = useDeleteTransaction()
  const bulkDeleteMutation = useBulkDeleteTransactions()

  const paginated = txData?.transactions || []
  const totalPages = txData?.pagination.totalPages || 0
  const totalItems = txData?.pagination.total || 0

  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('desc') }
  }

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === paginated.length) setSelected(new Set())
    else setSelected(new Set(paginated.map(t => t.id)))
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Transaction deleted successfully')
      setSelected(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    } catch {
      toast.error('Failed to delete transaction')
    }
  }

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteMutation.mutateAsync(Array.from(selected))
      toast.success(`${selected.size} transactions deleted successfully`)
      setSelected(new Set())
    } catch {
      toast.error('Failed to delete transactions')
    }
  }

  const resetFilters = () => {
    setSearch(''); setTypeFilter('all'); setCategoryFilter('all')
    setPaymentFilter('all'); setStatusFilter('all'); setSortBy('date'); setSortDir('desc')
    setDateFrom(''); setDateTo(''); setPage(1)
  }

  const activeFilterCount = [typeFilter !== 'all', categoryFilter !== 'all', paymentFilter !== 'all', statusFilter !== 'all', dateFrom, dateTo].filter(Boolean).length

  return (
    <main className="flex-1 overflow-auto bg-background">
      <div className="p-5 sm:p-8 space-y-6 max-w-[1600px]">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">Transactions</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage and monitor all your income and expenses.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-semibold transition-all card-glow">
              <Download className="w-4 h-4" /> Export
            </button>
            <button
              onClick={() => { setEditTx(null); setIsModalOpen(true) }}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="w-4 h-4" /> Add Transaction
            </button>
          </div>
        </div>

        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard label="Total Transactions" value={String(stats?.totalCount || 0)} sub="All time" icon={<Wallet className="w-5 h-5 text-blue-400" />} color="bg-blue-500/10" glow="" isLoading={isLoadingStats} />
          <StatCard label="Income Txns" value={String(stats?.incomeCount || 0)} sub={fmt(stats?.totalIncome || 0)} icon={<TrendingUp className="w-5 h-5 text-emerald-400" />} color="bg-emerald-500/10" glow="" isLoading={isLoadingStats} />
          <StatCard label="Expense Txns" value={String(stats?.expenseCount || 0)} sub={fmt(stats?.totalExpense || 0)} icon={<TrendingDown className="w-5 h-5 text-red-400" />} color="bg-red-500/10" glow="" isLoading={isLoadingStats} />
          <StatCard label="Avg Transaction" value={fmt(stats?.avgAmount || 0)} sub="Per transaction" icon={<ArrowUpDown className="w-5 h-5 text-violet-400" />} color="bg-violet-500/10" glow="" isLoading={isLoadingStats} />
          <StatCard label="Largest Expense" value={fmt(stats?.largestExpense || 0)} sub="Single transaction" icon={<TrendingDown className="w-5 h-5 text-orange-400" />} color="bg-orange-500/10" glow="" isLoading={isLoadingStats} />
          <StatCard label="Largest Income" value={fmt(stats?.largestIncome || 0)} sub="Single transaction" icon={<TrendingUp className="w-5 h-5 text-teal-400" />} color="bg-teal-500/10" glow="" isLoading={isLoadingStats} />
        </div>

        {/* ── Filters ── */}
        <div className="bg-card border border-border rounded-2xl p-4 card-glow space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-muted border border-border rounded-xl px-3 py-2.5 focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground flex-1"
              />
              {search && <button onClick={() => setSearch('')}><X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" /></button>}
            </div>

            {/* Date range */}
            <div className="flex items-center gap-2 bg-muted border border-border rounded-xl px-3 py-2.5">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }}
                className="bg-transparent outline-none text-xs text-foreground w-28 cursor-pointer" />
              <span className="text-muted-foreground text-xs">→</span>
              <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }}
                className="bg-transparent outline-none text-xs text-foreground w-28 cursor-pointer" />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Category */}
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1) }}
                className="bg-muted border border-border rounded-xl pl-8 pr-8 py-2 text-sm text-foreground outline-none focus:border-primary/40 appearance-none cursor-pointer">
                <option value="all">All Categories</option>
                {Object.keys(CATEGORY_MAP).map(label => (
                  <option key={label} value={label}>{CATEGORY_MAP[label].icon} {label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            {/* Type */}
            <div className="flex items-center gap-1 bg-muted border border-border rounded-xl p-1">
              {(['all', 'income', 'expense'] as const).map(t => (
                <button key={t} onClick={() => { setTypeFilter(t); setPage(1) }}
                  className={cn('px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize',
                    typeFilter === t
                      ? t === 'income' ? 'bg-emerald-500 text-white shadow-sm' : t === 'expense' ? 'bg-red-500 text-white shadow-sm' : 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {t}
                </button>
              ))}
            </div>

            {/* Payment Method */}
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <select value={paymentFilter} onChange={e => { setPaymentFilter(e.target.value); setPage(1) }}
                className="bg-muted border border-border rounded-xl pl-8 pr-8 py-2 text-sm text-foreground outline-none focus:border-primary/40 appearance-none cursor-pointer">
                <option value="all">All Methods</option>
                {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            {/* Status */}
            <div className="relative">
              <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
                className="bg-muted border border-border rounded-xl px-3 pr-8 py-2 text-sm text-foreground outline-none focus:border-primary/40 appearance-none cursor-pointer">
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <select value={`${sortBy}-${sortDir}`} onChange={e => {
                const [col, dir] = e.target.value.split('-')
                setSortBy(col as typeof sortBy)
                setSortDir(dir as 'asc' | 'desc')
              }}
                className="bg-muted border border-border rounded-xl pl-8 pr-8 py-2 text-sm text-foreground outline-none focus:border-primary/40 appearance-none cursor-pointer">
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
                <option value="merchant-asc">Merchant A–Z</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            {/* Reset */}
            {activeFilterCount > 0 && (
              <button onClick={resetFilters} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground bg-muted border border-border rounded-xl transition-all hover:border-primary/40">
                <RefreshCcw className="w-3.5 h-3.5" /> Reset
                <span className="w-4 h-4 bg-primary text-primary-foreground rounded-full text-xs flex items-center justify-center font-bold">{activeFilterCount}</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Bulk Actions ── */}
        {selected.size > 0 && (
          <div className="glass-blue rounded-xl p-3 flex items-center gap-4 animate-slide-up">
            <span className="text-sm font-semibold text-foreground">{selected.size} selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkDelete}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border border-transparent text-red-400 hover:bg-red-500/10')}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Selected
              </button>
              <button
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border border-transparent text-blue-400 hover:bg-blue-500/10')}
              >
                <FileDown className="w-3.5 h-3.5" /> Export Selected
              </button>
            </div>
            <button onClick={() => setSelected(new Set())} className="ml-auto text-xs text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Table ── */}
        <div className="bg-card border border-border rounded-2xl card-glow overflow-hidden">
          {/* Table header */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="w-10 px-4 py-3.5">
                    <input type="checkbox" checked={selected.size === paginated.length && paginated.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-border accent-primary cursor-pointer" />
                  </th>
                  {[
                    { label: 'Transaction', key: 'merchant' as const },
                    { label: 'Category', key: null },
                    { label: 'Amount', key: 'amount' as const },
                    { label: 'Payment', key: null },
                    { label: 'Status', key: null },
                    { label: 'Date', key: 'date' as const },
                    { label: 'Notes', key: null },
                  ].map(({ label, key }) => (
                    <th key={label} className="text-left px-4 py-3.5">
                      <button
                        type="button"
                        className={cn('flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors', key ? 'cursor-pointer' : 'cursor-default')}
                        onClick={() => key && toggleSort(key)}
                      >
                        {label}
                        {key && sortBy === key && (
                          <ArrowUpDown className={cn('w-3 h-3 text-primary', sortDir === 'asc' && 'rotate-180')} />
                        )}
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoadingTx ? (
                  Array.from({ length: PAGE_SIZE }).map((_, index) => (
                    <tr key={index}>
                      <td className="px-4 py-4"><Skeleton className="w-4 h-4" /></td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="w-10 h-10 rounded-xl" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-3 w-16" />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><Skeleton className="h-5 w-24" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-16" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-3 w-28" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-7 w-20 ml-auto" /></td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center">
                          <Wallet className="w-9 h-9 text-muted-foreground opacity-50" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-lg">No transactions found.</p>
                          <p className="text-muted-foreground text-sm mt-1">Try adjusting your filters or add your first transaction.</p>
                        </div>
                        <button
                          onClick={() => { setEditTx(null); setIsModalOpen(true) }}
                          className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
                        >
                          <Plus className="w-4 h-4" /> Add First Transaction
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map(tx => {
                    const cat = CATEGORY_MAP[tx.category] || { icon: '📂', color: 'text-gray-400', bg: 'bg-gray-500/10' }
                    const isSelected = selected.has(tx.id)

                    return (
                      <tr
                        key={tx.id}
                        className={cn(
                          'group transition-colors duration-150 hover:bg-muted/30',
                          isSelected && 'bg-primary/5'
                        )}
                      >
                        {/* Checkbox */}
                        <td className="px-4 py-4">
                          <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(tx.id)}
                            className="w-4 h-4 rounded border-border accent-primary cursor-pointer" />
                        </td>

                        {/* Transaction */}
                        <td className="px-4 py-4 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border border-border group-hover:border-primary/20 transition-colors", cat.bg)}>
                              {cat.icon}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">{tx.merchant}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[160px]">{tx.description}</p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-4">
                          <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg', cat.bg, cat.color)}>
                            <span>{cat.icon}</span>
                            <span className="hidden sm:inline">{tx.category}</span>
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="px-4 py-4 tabular-nums">
                          <span className={cn('text-sm font-bold', tx.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
                            {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                          </span>
                        </td>

                        {/* Payment */}
                        <td className="px-4 py-4">
                          <span className="text-xs text-muted-foreground font-medium bg-muted px-2.5 py-1 rounded-lg">{tx.paymentMethod}</span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <StatusBadge status={tx.status} />
                        </td>

                        {/* Date */}
                        <td className="px-4 py-4">
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </td>

                        {/* Notes */}
                        <td className="px-4 py-4 max-w-[120px]">
                          <p className="text-xs text-muted-foreground truncate">{tx.notes || '—'}</p>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setDrawerTx(tx)}
                              className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center transition-colors" title="View Details">
                              <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                            </button>
                            <div className="relative">
                              <button
                                onClick={() => setActionMenu(actionMenu === tx.id ? null : tx.id)}
                                className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                              </button>
                              {actionMenu === tx.id && (
                                <div className="absolute right-0 top-8 bg-popover border border-border rounded-xl shadow-2xl z-30 py-1 min-w-[140px] animate-slide-up">
                                  {[
                                    { icon: <Edit2 className="w-3.5 h-3.5" />, label: 'Edit' },
                                    { icon: <Eye className="w-3.5 h-3.5" />, label: 'View Details' },
                                    { icon: <Trash2 className="w-3.5 h-3.5" />, label: 'Delete', danger: true },
                                  ].map(({ icon, label, danger }) => (
                                    <button key={label}
                                      onClick={() => {
                                        setActionMenu(null)
                                        if (label === 'View Details') {
                                          setDrawerTx(tx)
                                        } else if (label === 'Edit') {
                                          setEditTx(tx)
                                          setIsModalOpen(true)
                                        } else if (label === 'Delete') {
                                          handleDelete(tx.id)
                                        }
                                      }}
                                      className={cn('w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors',
                                        danger ? 'text-red-400 hover:bg-red-500/10' : 'text-foreground hover:bg-muted'
                                      )}>
                                      {icon} {label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalItems > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{(page - 1) * PAGE_SIZE + 1}</span>–<span className="font-semibold text-foreground">{Math.min(page * PAGE_SIZE, totalItems)}</span> of <span className="font-semibold text-foreground">{totalItems}</span> transactions
              </p>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => setPage(n)}
                    className={cn('w-8 h-8 rounded-lg text-xs font-semibold transition-all',
                      page === n ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'border border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}>
                    {n}
                  </button>
                ))}
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click-outside for action menus */}
      {actionMenu && <div className="fixed inset-0 z-20" onClick={() => setActionMenu(null)} />}

      {/* Transaction Drawer */}
      <TransactionDrawer
        tx={drawerTx}
        onClose={() => setDrawerTx(null)}
        onEdit={(tx) => { setEditTx(tx); setIsModalOpen(true) }}
        onDelete={handleDelete}
      />

      {/* Add/Edit Transaction Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditTx(null) }}
        editTransaction={editTx}
      />
    </main>
  )
}

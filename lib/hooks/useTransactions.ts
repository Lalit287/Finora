import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'

export interface Transaction {
  id: string
  userId: string
  merchant: string
  description: string
  category: string
  amount: number
  type: 'income' | 'expense'
  paymentMethod: string
  status: 'completed' | 'pending' | 'failed'
  date: string
  notes: string
  tags: string[]
  location: string
  createdAt: string
}

export interface TransactionFilters {
  search?: string
  type?: 'all' | 'income' | 'expense'
  category?: string
  paymentMethod?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  sortBy?: 'date' | 'amount' | 'merchant'
  sortDir?: 'asc' | 'desc'
  page?: number
  limit?: number
}

export interface TransactionStats {
  totalIncome: number
  totalExpense: number
  totalCount: number
  incomeCount: number
  expenseCount: number
  avgAmount: number
  largestIncome: number
  largestExpense: number
}

const INVALIDATE_KEYS = ['transactions', 'dashboard', 'budgets', 'analytics']

// ─── Fetch transactions ───────────────────────────────────────────────────────
export function useTransactions(filters: TransactionFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search) params.set('search', filters.search)
  if (filters.type && filters.type !== 'all') params.set('type', filters.type)
  if (filters.category && filters.category !== 'all') params.set('category', filters.category)
  if (filters.paymentMethod && filters.paymentMethod !== 'all') params.set('paymentMethod', filters.paymentMethod)
  if (filters.status && filters.status !== 'all') params.set('status', filters.status)
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.sortBy) params.set('sortBy', filters.sortBy)
  if (filters.sortDir) params.set('sortDir', filters.sortDir)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: async () => {
      const res = await api.get(`/api/transactions?${params.toString()}`)
      return res.data as { transactions: Transaction[]; pagination: { total: number; page: number; limit: number; totalPages: number } }
    },
  })
}

// ─── Transaction stats ────────────────────────────────────────────────────────
export function useTransactionStats() {
  return useQuery({
    queryKey: ['transactions', 'stats'],
    queryFn: async () => {
      const res = await api.get('/api/transactions/stats')
      return res.data as TransactionStats
    },
  })
}

// ─── Create transaction ───────────────────────────────────────────────────────
export function useCreateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => {
      const res = await api.post('/api/transactions', data)
      return res.data.transaction as Transaction
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

// ─── Update transaction ───────────────────────────────────────────────────────
export function useUpdateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Transaction> }) => {
      const res = await api.put(`/api/transactions/${id}`, data)
      return res.data.transaction as Transaction
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

// ─── Delete transaction ───────────────────────────────────────────────────────
export function useDeleteTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/transactions/${id}`)
      return id
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

// ─── Bulk delete transactions ─────────────────────────────────────────────────
export function useBulkDeleteTransactions() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await api.delete('/api/transactions/bulk', { data: { ids } })
      return res.data
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'

export interface Budget {
  id: string
  userId: string
  category: string
  icon: string
  color: string
  glowColor: string
  progressColor: string
  limitAmount: number
  description: string
  period: string
  spent: number
  remaining: number
  percentUsed: number
  isExceeded: boolean
  createdAt: string
}

export interface CreateBudgetInput {
  category: string
  icon?: string
  color?: string
  glowColor?: string
  progressColor?: string
  limitAmount: number
  description?: string
  period?: string
}

const INVALIDATE_KEYS = ['budgets', 'dashboard', 'analytics']

export function useBudgets() {
  return useQuery({
    queryKey: ['budgets'],
    queryFn: async () => {
      const res = await api.get('/api/budgets')
      return res.data.budgets as Budget[]
    },
  })
}

export function useCreateBudget() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateBudgetInput) => {
      const res = await api.post('/api/budgets', data)
      return res.data.budget as Budget
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

export function useUpdateBudget() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CreateBudgetInput> }) => {
      const res = await api.put(`/api/budgets/${id}`, data)
      return res.data.budget as Budget
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

export function useDeleteBudget() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/budgets/${id}`)
      return id
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'

export interface SavingsGoal {
  id: string
  label: string
  currentAmount: number
  targetAmount: number
  color: string
  shadowColor: string
  percentComplete: number
}

const INVALIDATE_KEYS = ['dashboard', 'savings-goals']

export function useSavingsGoals() {
  return useQuery({
    queryKey: ['savings-goals'],
    queryFn: async () => {
      const res = await api.get('/api/savings-goals')
      return res.data.goals as SavingsGoal[]
    },
  })
}

export function useCreateSavingsGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: { label: string; targetAmount: number; currentAmount?: number; color?: string; shadowColor?: string }) => {
      const res = await api.post('/api/savings-goals', data)
      return res.data.goal as SavingsGoal
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach(key => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

export function useUpdateSavingsGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Omit<SavingsGoal, 'id' | 'percentComplete'>> }) => {
      const res = await api.put(`/api/savings-goals/${id}`, data)
      return res.data.goal as SavingsGoal
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach(key => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

export function useDeleteSavingsGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/savings-goals/${id}`)
      return id
    },
    onSuccess: () => {
      INVALIDATE_KEYS.forEach(key => qc.invalidateQueries({ queryKey: [key] }))
    },
  })
}

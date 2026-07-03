import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  bg: string
  type: 'income' | 'expense' | 'both'
}

export function useCategories(type?: 'income' | 'expense' | 'both') {
  return useQuery({
    queryKey: ['categories', type],
    queryFn: async () => {
      const url = type ? `/api/categories?type=${type}` : '/api/categories'
      const res = await api.get(url)
      return res.data.categories as Category[]
    },
  })
}

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'

export interface MonthlyAnalyticsItem {
  month: string
  income: number
  expense: number
  savings: number
}

export interface CategoryBreakdownItem {
  category: string
  amount: number
  percentage: number
  color: string
}

export interface WeeklyAnalyticsItem {
  day: string
  date: string
  amount: number
}

export interface YearlyAnalyticsItem {
  month: string
  income: number
  expense: number
}

export interface AnalyticsSummary {
  totalIncome: number
  totalExpense: number
  avgIncome: number
  avgExpense: number
  largestExpense: number
  largestExpenseMerchant: string
  largestIncome: number
  largestIncomeMerchant: string
  topMerchant: string
  mostUsedCategory: string
  incomeCount: number
  expenseCount: number
  currentMonthIncome: number
  currentMonthExpense: number
}

export function useMonthlyAnalytics(months = 7) {
  return useQuery({
    queryKey: ['analytics', 'monthly', months],
    queryFn: async () => {
      const res = await api.get(`/api/analytics/monthly?months=${months}`)
      return res.data.data as MonthlyAnalyticsItem[]
    },
  })
}

export function useCategoryBreakdown(period = 'month') {
  return useQuery({
    queryKey: ['analytics', 'categories', period],
    queryFn: async () => {
      const res = await api.get(`/api/analytics/categories?period=${period}`)
      return res.data as { data: CategoryBreakdownItem[]; total: number }
    },
  })
}

export function useWeeklyAnalytics() {
  return useQuery({
    queryKey: ['analytics', 'weekly'],
    queryFn: async () => {
      const res = await api.get('/api/analytics/weekly')
      return res.data.data as WeeklyAnalyticsItem[]
    },
  })
}

export function useYearlyAnalytics(year?: number) {
  const y = year || new Date().getFullYear()
  return useQuery({
    queryKey: ['analytics', 'yearly', y],
    queryFn: async () => {
      const res = await api.get(`/api/analytics/yearly?year=${y}`)
      return res.data as { data: YearlyAnalyticsItem[]; year: number }
    },
  })
}

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: async () => {
      const res = await api.get('/api/analytics/summary')
      return res.data as AnalyticsSummary
    },
  })
}

export function useCashFlowAnalytics() {
  return useQuery({
    queryKey: ['analytics', 'cash-flow'],
    queryFn: async () => {
      const res = await api.get('/api/analytics/cash-flow')
      return res.data.data as { month: string; net: number }[]
    },
  })
}

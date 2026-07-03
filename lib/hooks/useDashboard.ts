import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import type { Transaction } from './useTransactions'

export interface DashboardSummary {
  totalIncome: number
  totalExpense: number
  balance: number
  monthlySavings: number
  currentMonthIncome: number
  currentMonthExpense: number
  monthlyIncomeChange: number
  monthlyExpenseChange: number
  monthlySavingsChange: number
}

export interface CashFlowItem {
  month: string
  income: number
  expense: number
}

export interface HealthScore {
  score: number
  label: string
  breakdown: {
    savingsRate: number
    savingsScore: number
    budgetScore: number
    goalsScore: number
  }
}

export interface SavingsGoalItem {
  id: string
  label: string
  currentAmount: number
  targetAmount: number
  color: string
  shadowColor: string
  percentComplete: number
}

export interface RecurringBillItem {
  id: string
  name: string
  amount: number
  dueDay: number
  icon: string
  color: string
  daysUntil: number
  dueLabel: string
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/summary')
      return res.data as DashboardSummary
    },
  })
}

export function useCashFlow() {
  return useQuery({
    queryKey: ['dashboard', 'cash-flow'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/cash-flow')
      return res.data.cashFlow as CashFlowItem[]
    },
  })
}

export function useRecentTransactions() {
  return useQuery({
    queryKey: ['dashboard', 'recent-transactions'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/recent-transactions')
      return res.data.transactions as Transaction[]
    },
  })
}

export function useHealthScore() {
  return useQuery({
    queryKey: ['dashboard', 'health-score'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/health-score')
      return res.data as HealthScore
    },
  })
}

export function useSavingsGoals() {
  return useQuery({
    queryKey: ['dashboard', 'savings-goals'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/savings-goals')
      return res.data.goals as SavingsGoalItem[]
    },
  })
}

export function useUpcomingBills() {
  return useQuery({
    queryKey: ['dashboard', 'upcoming-bills'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/upcoming-bills')
      return res.data.bills as RecurringBillItem[]
    },
  })
}

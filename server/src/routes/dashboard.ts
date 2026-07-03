import { Router, Response } from 'express'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authMiddleware)

// GET /api/dashboard/summary
router.get('/summary', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999)

    const [
      totalIncomeAgg,
      totalExpenseAgg,
      currentMonthIncomeAgg,
      currentMonthExpenseAgg,
      prevMonthIncomeAgg,
      prevMonthExpenseAgg,
    ] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed' }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed' }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: prevMonthStart, lte: prevMonthEnd } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: prevMonthStart, lte: prevMonthEnd } }, _sum: { amount: true } }),
    ])

    const totalIncome = totalIncomeAgg._sum.amount ?? 0
    const totalExpense = totalExpenseAgg._sum.amount ?? 0
    const currentMonthIncome = currentMonthIncomeAgg._sum.amount ?? 0
    const currentMonthExpense = currentMonthExpenseAgg._sum.amount ?? 0
    const prevMonthIncome = prevMonthIncomeAgg._sum.amount ?? 0
    const prevMonthExpense = prevMonthExpenseAgg._sum.amount ?? 0

    const calcChange = (current: number, prev: number): number => {
      if (prev === 0) return current > 0 ? 100 : 0
      return Math.round(((current - prev) / prev) * 100 * 10) / 10
    }

    res.json({
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthlySavings: currentMonthIncome - currentMonthExpense,
      currentMonthIncome,
      currentMonthExpense,
      monthlyIncomeChange: calcChange(currentMonthIncome, prevMonthIncome),
      monthlyExpenseChange: calcChange(currentMonthExpense, prevMonthExpense),
      monthlySavingsChange: calcChange(
        currentMonthIncome - currentMonthExpense,
        prevMonthIncome - prevMonthExpense
      ),
    })
  } catch (err) {
    console.error('GET /dashboard/summary error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/dashboard/cash-flow
router.get('/cash-flow', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const months = 6
    const now = new Date()
    const result = []

    for (let i = months - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999)
      const label = start.toLocaleString('en-US', { month: 'short' })

      const [incomeAgg, expenseAgg] = await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ])

      result.push({
        month: label,
        income: incomeAgg._sum.amount ?? 0,
        expense: expenseAgg._sum.amount ?? 0,
      })
    }

    res.json({ cashFlow: result })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/dashboard/recent-transactions
router.get('/recent-transactions', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 10,
    })
    res.json({ transactions })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/dashboard/health-score
router.get('/health-score', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const [incomeAgg, expenseAgg, budgets, savingsGoals] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.budget.findMany({ where: { userId } }),
      prisma.savingsGoal.findMany({ where: { userId } }),
    ])

    const income = incomeAgg._sum.amount ?? 0
    const expense = expenseAgg._sum.amount ?? 0

    // Savings rate score (0-40)
    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0
    const savingsScore = Math.min(40, Math.round(savingsRate * 0.8))

    // Budget adherence score (0-30) — BUG FIX: compute spent per category, not total expense
    let budgetScore = 30
    if (budgets.length > 0) {
      // Compute the actual spent amount for each budget's category this period
      const spentPerCategory = await Promise.all(
        budgets.map(async (b) => {
          let startDate: Date
          if (b.period === 'yearly') {
            startDate = new Date(now.getFullYear(), 0, 1)
          } else if (b.period === 'weekly') {
            startDate = new Date(now)
            startDate.setDate(now.getDate() - now.getDay())
            startDate.setHours(0, 0, 0, 0)
          } else {
            startDate = currentMonthStart
          }
          const result = await prisma.transaction.aggregate({
            where: { userId, category: b.category, type: 'expense', status: 'completed', date: { gte: startDate } },
            _sum: { amount: true },
          })
          return (result._sum.amount ?? 0) > b.limitAmount
        })
      )
      const exceededCount = spentPerCategory.filter(Boolean).length
      budgetScore = Math.max(0, 30 - Math.round((exceededCount / budgets.length) * 30))
    }

    // Savings goals progress score (0-30)
    let goalsScore = 15 // base
    if (savingsGoals.length > 0) {
      const avgProgress = savingsGoals.reduce((s, g) => s + Math.min(1, g.currentAmount / g.targetAmount), 0) / savingsGoals.length
      goalsScore = Math.round(avgProgress * 30)
    }

    const totalScore = Math.min(100, savingsScore + budgetScore + goalsScore)

    const label = totalScore >= 80 ? 'Excellent' : totalScore >= 60 ? 'Good' : totalScore >= 40 ? 'Fair' : 'Needs Attention'

    res.json({
      score: totalScore,
      label,
      breakdown: {
        savingsRate: Math.round(savingsRate),
        savingsScore,
        budgetScore,
        goalsScore,
      },
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/dashboard/savings-goals
router.get('/savings-goals', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const goals = await prisma.savingsGoal.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } })
    res.json({
      goals: goals.map((g) => ({
        ...g,
        percentComplete: g.targetAmount > 0 ? Math.round((g.currentAmount / g.targetAmount) * 100) : 0,
      })),
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/dashboard/upcoming-bills
router.get('/upcoming-bills', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const bills = await prisma.recurringBill.findMany({ where: { userId, isActive: true }, orderBy: { dueDay: 'asc' } })
    const now = new Date()
    const currentDay = now.getDate()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()

    const billsWithDue = bills.map((b) => {
      const daysUntil = b.dueDay >= currentDay ? b.dueDay - currentDay : daysInMonth - currentDay + b.dueDay
      const dueDate = new Date(now.getFullYear(), now.getMonth() + (b.dueDay < currentDay ? 1 : 0), b.dueDay)
      return {
        ...b,
        daysUntil,
        dueLabel: dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }
    })

    res.json({ bills: billsWithDue.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5) })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

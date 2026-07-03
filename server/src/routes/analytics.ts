import { Router, Response } from 'express'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authMiddleware)

// GET /api/analytics/monthly?months=7
router.get('/monthly', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const monthCount = Math.min(24, Math.max(1, parseInt((req.query.months as string) || '7')))
    const now = new Date()
    const result = []

    for (let i = monthCount - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999)
      const label = start.toLocaleString('en-US', { month: 'short', year: '2-digit' })

      const [incomeAgg, expenseAgg] = await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ])

      const income = incomeAgg._sum.amount ?? 0
      const expense = expenseAgg._sum.amount ?? 0
      result.push({ month: label, income, expense, savings: income - expense })
    }

    res.json({ data: result })
  } catch (err) {
    console.error('GET /analytics/monthly error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/analytics/categories
router.get('/categories', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const { period = 'month' } = req.query as { period?: string }
    const now = new Date()
    let startDate: Date

    if (period === 'year') startDate = new Date(now.getFullYear(), 0, 1)
    else if (period === 'week') {
      startDate = new Date(now)
      startDate.setDate(now.getDate() - now.getDay())
      startDate.setHours(0, 0, 0, 0)
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    const groupResult = await prisma.transaction.groupBy({
      by: ['category'],
      where: { userId, type: 'expense', status: 'completed', date: { gte: startDate } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
    })

    const total = groupResult.reduce((s, r) => s + (r._sum.amount ?? 0), 0)
    const CATEGORY_COLORS: Record<string, string> = {
      'Food & Dining': '#F97316',
      'Transport': '#6383FF',
      'Entertainment': '#A78BFA',
      'Shopping': '#EC4899',
      'Utilities': '#FBBF24',
      'Medical': '#EF4444',
      'Travel': '#06B6D4',
      'Education': '#818CF8',
      'Bills': '#10B981',
      'Investment': '#14B8A6',
      'Other': '#94A3B8',
    }

    const data = groupResult.map((r) => ({
      category: r.category,
      amount: r._sum.amount ?? 0,
      percentage: total > 0 ? Math.round(((r._sum.amount ?? 0) / total) * 100 * 10) / 10 : 0,
      color: CATEGORY_COLORS[r.category] ?? '#94A3B8',
    }))

    res.json({ data, total })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/analytics/weekly
router.get('/weekly', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const now = new Date()
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const result = []

    for (let i = 6; i >= 0; i--) {
      const day = new Date(now)
      day.setDate(now.getDate() - i)
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0)
      const end = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999)

      const agg = await prisma.transaction.aggregate({
        where: { userId, type: 'expense', status: 'completed', date: { gte: start, lte: end } },
        _sum: { amount: true },
      })

      result.push({
        day: dayNames[day.getDay()],
        date: start.toISOString().split('T')[0],
        amount: agg._sum.amount ?? 0,
      })
    }

    res.json({ data: result })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/analytics/yearly
router.get('/yearly', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()))
    const result = []
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    for (let m = 0; m < 12; m++) {
      const start = new Date(year, m, 1)
      const end = new Date(year, m + 1, 0, 23, 59, 59, 999)

      const [incomeAgg, expenseAgg] = await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ])

      result.push({
        month: monthNames[m],
        income: incomeAgg._sum.amount ?? 0,
        expense: expenseAgg._sum.amount ?? 0,
      })
    }

    res.json({ data: result, year })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/analytics/summary
router.get('/summary', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      allIncomeAgg,
      allExpenseAgg,
      monthlyIncomeAgg,
      monthlyExpenseAgg,
      topMerchantResult,
      topCategoryResult,
    ] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed' }, _sum: { amount: true }, _avg: { amount: true }, _max: { amount: true }, _count: true }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed' }, _sum: { amount: true }, _avg: { amount: true }, _max: { amount: true }, _count: true }),
      prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: currentMonthStart } }, _sum: { amount: true } }),
      prisma.transaction.groupBy({ by: ['merchant'], where: { userId, type: 'expense', status: 'completed' }, _count: { merchant: true }, orderBy: { _count: { merchant: 'desc' } }, take: 1 }),
      prisma.transaction.groupBy({ by: ['category'], where: { userId, type: 'expense', status: 'completed' }, _count: { category: true }, orderBy: { _count: { category: 'desc' } }, take: 1 }),
    ])

    const largestExpenseResult = await prisma.transaction.findFirst({ where: { userId, type: 'expense', status: 'completed' }, orderBy: { amount: 'desc' } })
    const largestIncomeResult = await prisma.transaction.findFirst({ where: { userId, type: 'income', status: 'completed' }, orderBy: { amount: 'desc' } })

    res.json({
      totalIncome: allIncomeAgg._sum.amount ?? 0,
      totalExpense: allExpenseAgg._sum.amount ?? 0,
      avgIncome: Math.round(allIncomeAgg._avg.amount ?? 0),
      avgExpense: Math.round(allExpenseAgg._avg.amount ?? 0),
      largestExpense: allExpenseAgg._max.amount ?? 0,
      largestExpenseMerchant: largestExpenseResult?.merchant ?? '—',
      largestIncome: allIncomeAgg._max.amount ?? 0,
      largestIncomeMerchant: largestIncomeResult?.merchant ?? '—',
      topMerchant: topMerchantResult[0]?.merchant ?? '—',
      mostUsedCategory: topCategoryResult[0]?.category ?? '—',
      incomeCount: allIncomeAgg._count,
      expenseCount: allExpenseAgg._count,
      currentMonthIncome: monthlyIncomeAgg._sum.amount ?? 0,
      currentMonthExpense: monthlyExpenseAgg._sum.amount ?? 0,
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/analytics/cash-flow (net per month)
router.get('/cash-flow', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const monthCount = 7
    const now = new Date()
    const result = []

    for (let i = monthCount - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999)
      const [incomeAgg, expenseAgg] = await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: 'income', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: 'expense', status: 'completed', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      ])
      const income = incomeAgg._sum.amount ?? 0
      const expense = expenseAgg._sum.amount ?? 0
      result.push({ month: start.toLocaleString('en-US', { month: 'short' }), net: income - expense })
    }

    res.json({ data: result })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

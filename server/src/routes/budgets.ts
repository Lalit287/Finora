import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()
router.use(authMiddleware)

const budgetSchema = z.object({
  category: z.string().min(1),
  icon: z.string().default('💰'),
  color: z.string().default('from-blue-500 to-indigo-600'),
  glowColor: z.string().default('shadow-blue-500/20'),
  progressColor: z.string().default('#6383FF'),
  limitAmount: z.number().positive(),
  description: z.string().default(''),
  period: z.string().default('monthly'),
})

// Helper: compute spent for a budget (current month)
async function computeSpent(userId: string, category: string, period: string): Promise<number> {
  const now = new Date()
  let startDate: Date
  if (period === 'yearly') {
    startDate = new Date(now.getFullYear(), 0, 1)
  } else if (period === 'weekly') {
    const day = now.getDay()
    startDate = new Date(now)
    startDate.setDate(now.getDate() - day)
    startDate.setHours(0, 0, 0, 0)
  } else {
    // monthly
    startDate = new Date(now.getFullYear(), now.getMonth(), 1)
  }

  const result = await prisma.transaction.aggregate({
    where: {
      userId,
      category,
      type: 'expense',
      status: 'completed',
      date: { gte: startDate },
    },
    _sum: { amount: true },
  })
  return result._sum.amount ?? 0
}

// GET /api/budgets
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const budgets = await prisma.budget.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    const budgetsWithSpent = await Promise.all(
      budgets.map(async (b) => {
        const spent = await computeSpent(userId, b.category, b.period)
        return {
          ...b,
          spent,
          remaining: Math.max(0, b.limitAmount - spent),
          percentUsed: Math.round((spent / b.limitAmount) * 100),
          isExceeded: spent > b.limitAmount,
        }
      })
    )

    res.json({ budgets: budgetsWithSpent })
  } catch (err) {
    console.error('GET /budgets error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/budgets
router.post('/', validate(budgetSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const budget = await prisma.budget.create({ data: { userId, ...req.body } })
    const spent = await computeSpent(userId, budget.category, budget.period)
    res.status(201).json({
      budget: {
        ...budget,
        spent,
        remaining: Math.max(0, budget.limitAmount - spent),
        percentUsed: Math.round((spent / budget.limitAmount) * 100),
        isExceeded: spent > budget.limitAmount,
      },
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/budgets/:id
router.put('/:id', validate(budgetSchema.partial()), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const id = req.params.id as string
    const existing = await prisma.budget.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Budget not found' })
      return
    }
    const budget = await prisma.budget.update({ where: { id }, data: req.body })
    const spent = await computeSpent(userId, budget.category, budget.period)
    res.json({
      budget: {
        ...budget,
        spent,
        remaining: Math.max(0, budget.limitAmount - spent),
        percentUsed: Math.round((spent / budget.limitAmount) * 100),
        isExceeded: spent > budget.limitAmount,
      },
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/budgets/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const id = req.params.id as string
    const existing = await prisma.budget.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Budget not found' })
      return
    }
    await prisma.budget.delete({ where: { id } })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

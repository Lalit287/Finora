import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { Prisma } from '@prisma/client'

const router = Router()
router.use(authMiddleware)

const createSchema = z.object({
  merchant: z.string().min(1, 'Merchant is required'),
  description: z.string().default(''),
  category: z.string().min(1, 'Category is required'),
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['income', 'expense']),
  paymentMethod: z.string().default('Cash'),
  status: z.enum(['completed', 'pending', 'failed']).default('completed'),
  date: z.string().min(1, 'Date is required'),
  notes: z.string().default(''),
  tags: z.array(z.string()).default([]),
  location: z.string().default(''),
})

const updateSchema = createSchema.partial()

// GET /api/transactions
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const {
      search = '',
      type,
      category,
      paymentMethod,
      status,
      dateFrom,
      dateTo,
      sortBy = 'date',
      sortDir = 'desc',
      page = '1',
      limit = '10',
    } = req.query as Record<string, string>

    const where: Prisma.TransactionWhereInput = { userId }

    if (search) {
      where.OR = [
        { merchant: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (type && type !== 'all') where.type = type as 'income' | 'expense'
    if (category && category !== 'all') where.category = category
    if (paymentMethod && paymentMethod !== 'all') where.paymentMethod = paymentMethod
    if (status && status !== 'all') where.status = status as 'completed' | 'pending' | 'failed'
    if (dateFrom) where.date = { ...(where.date as object), gte: new Date(dateFrom) }
    if (dateTo) {
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      where.date = { ...(where.date as object), lte: toDate }
    }

    const validSortFields: Record<string, Prisma.TransactionOrderByWithRelationInput> = {
      date: { date: sortDir === 'asc' ? 'asc' : 'desc' },
      amount: { amount: sortDir === 'asc' ? 'asc' : 'desc' },
      merchant: { merchant: sortDir === 'asc' ? 'asc' : 'desc' },
    }
    const orderBy = validSortFields[sortBy] ?? { date: 'desc' }

    const pageNum = Math.max(1, parseInt(page))
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)))
    const skip = (pageNum - 1) * limitNum

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({ where, orderBy, skip, take: limitNum }),
      prisma.transaction.count({ where }),
    ])

    res.json({
      transactions,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    })
  } catch (err) {
    console.error('GET /transactions error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/transactions/stats
router.get('/stats', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const [incomeAgg, expenseAgg, count] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: 'income', status: 'completed' },
        _sum: { amount: true },
        _count: true,
        _max: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: 'expense', status: 'completed' },
        _sum: { amount: true },
        _count: true,
        _max: { amount: true },
      }),
      prisma.transaction.count({ where: { userId } }),
    ])

    const totalIncome = incomeAgg._sum.amount ?? 0
    const totalExpense = expenseAgg._sum.amount ?? 0
    const totalCount = count
    const avgAmount = totalCount > 0 ? (totalIncome + totalExpense) / totalCount : 0

    res.json({
      totalIncome,
      totalExpense,
      totalCount,
      incomeCount: incomeAgg._count,
      expenseCount: expenseAgg._count,
      avgAmount,
      largestIncome: incomeAgg._max.amount ?? 0,
      largestExpense: expenseAgg._max.amount ?? 0,
    })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/transactions
router.post('/', validate(createSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const data = req.body
    const tx = await prisma.transaction.create({
      data: {
        userId,
        merchant: data.merchant,
        description: data.description,
        category: data.category,
        amount: data.amount,
        type: data.type,
        paymentMethod: data.paymentMethod,
        status: data.status,
        date: new Date(data.date),
        notes: data.notes,
        tags: data.tags,
        location: data.location,
      },
    })
    res.status(201).json({ transaction: tx })
  } catch (err) {
    console.error('POST /transactions error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/transactions/:id
router.put('/:id', validate(updateSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const id = req.params.id as string
    const existing = await prisma.transaction.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Transaction not found' })
      return
    }
    const data = req.body
    const tx = await prisma.transaction.update({
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
    })
    res.json({ transaction: tx })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/transactions/bulk
router.delete('/bulk', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const { ids } = req.body as { ids: string[] }
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({ error: 'ids array required' })
      return
    }
    const { count } = await prisma.transaction.deleteMany({
      where: { id: { in: ids }, userId },
    })
    res.json({ deleted: count })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/transactions/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!
    const id = req.params.id as string
    const existing = await prisma.transaction.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Transaction not found' })
      return
    }
    await prisma.transaction.delete({ where: { id } })
    res.json({ deleted: true })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

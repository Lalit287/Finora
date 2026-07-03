import { Router, Response } from 'express'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authMiddleware)

// GET /api/categories
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type } = req.query as { type?: string }
    const where: { userId: string; type?: 'income' | 'expense' | 'both' } = { userId: req.userId! }
    if (type && ['income', 'expense', 'both'].includes(type)) {
      // Return categories that match the type or 'both'
    }
    const categories = await prisma.category.findMany({ where: { userId: req.userId! }, orderBy: { name: 'asc' } })
    const filtered = type ? categories.filter(c => c.type === type || c.type === 'both') : categories
    res.json({ categories: filtered })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

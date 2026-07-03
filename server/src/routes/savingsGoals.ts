import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()
router.use(authMiddleware)

const goalSchema = z.object({
  label: z.string().min(1),
  currentAmount: z.number().min(0).default(0),
  targetAmount: z.number().positive(),
  color: z.string().default('bg-primary'),
  shadowColor: z.string().default('shadow-primary/20'),
})

// GET /api/savings-goals
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goals = await prisma.savingsGoal.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: 'desc' } })
    res.json({ goals: goals.map(g => ({ ...g, percentComplete: g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0 })) })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

// POST /api/savings-goals
router.post('/', validate(goalSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goal = await prisma.savingsGoal.create({ data: { userId: req.userId!, ...req.body } })
    res.status(201).json({ goal: { ...goal, percentComplete: Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) } })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

// PUT /api/savings-goals/:id
router.put('/:id', validate(goalSchema.partial()), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string
    const existing = await prisma.savingsGoal.findUnique({ where: { id } })
    if (!existing || existing.userId !== req.userId) { res.status(404).json({ error: 'Not found' }); return }
    const goal = await prisma.savingsGoal.update({ where: { id }, data: req.body })
    res.json({ goal: { ...goal, percentComplete: Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) } })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

// DELETE /api/savings-goals/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string
    const existing = await prisma.savingsGoal.findUnique({ where: { id } })
    if (!existing || existing.userId !== req.userId) { res.status(404).json({ error: 'Not found' }); return }
    await prisma.savingsGoal.delete({ where: { id } })
    res.json({ deleted: true })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

export default router

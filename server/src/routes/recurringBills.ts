import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()
router.use(authMiddleware)

const billSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive(),
  dueDay: z.number().int().min(1).max(31),
  icon: z.string().default('💳'),
  color: z.string().default('bg-blue-500/15 text-blue-400'),
  isActive: z.boolean().default(true),
})

// GET /api/recurring-bills
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const now = new Date()
    const currentDay = now.getDate()
    const daysInCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const bills = await prisma.recurringBill.findMany({ where: { userId: req.userId!, isActive: true }, orderBy: { dueDay: 'asc' } })
    const billsWithDue = bills.map(b => {
      // Clamp dueDay to the actual number of days in the relevant month to avoid JS date overflow
      const clampedDueDay = Math.min(b.dueDay, daysInCurrentMonth)
      const daysUntil = clampedDueDay >= currentDay
        ? clampedDueDay - currentDay
        : daysInCurrentMonth - currentDay + clampedDueDay
      const targetMonth = now.getMonth() + (clampedDueDay < currentDay ? 1 : 0)
      const daysInTargetMonth = new Date(now.getFullYear(), targetMonth + 1, 0).getDate()
      const safeDueDay = Math.min(b.dueDay, daysInTargetMonth)
      const dueDate = new Date(now.getFullYear(), targetMonth, safeDueDay)
      return { ...b, daysUntil, dueLabel: dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
    })
    res.json({ bills: billsWithDue.sort((a, b) => a.daysUntil - b.daysUntil) })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

// POST /api/recurring-bills
router.post('/', validate(billSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bill = await prisma.recurringBill.create({ data: { userId: req.userId!, ...req.body } })
    res.status(201).json({ bill })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

// DELETE /api/recurring-bills/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string
    const existing = await prisma.recurringBill.findUnique({ where: { id } })
    if (!existing || existing.userId !== req.userId) { res.status(404).json({ error: 'Not found' }); return }
    await prisma.recurringBill.delete({ where: { id } })
    res.json({ deleted: true })
  } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
})

export default router

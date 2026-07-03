import { Router, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../db'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()
router.use(authMiddleware)

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  currency: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  avatar: z.string().optional(),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
})

// GET /api/profile
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, email: true, currency: true, avatar: true, phone: true, location: true, createdAt: true },
    })
    if (!user) { res.status(404).json({ error: 'User not found' }); return }
    res.json({ user })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/profile
router.put('/', validate(updateProfileSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: req.body,
      select: { id: true, name: true, email: true, currency: true, avatar: true, phone: true, location: true, createdAt: true },
    })
    res.json({ user })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/profile/password
router.put('/password', validate(changePasswordSchema), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await prisma.user.findUnique({ where: { id: req.userId } })
    if (!user) { res.status(404).json({ error: 'User not found' }); return }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!valid) { res.status(400).json({ error: 'Current password is incorrect' }); return }

    const passwordHash = await bcrypt.hash(newPassword, 12)
    await prisma.user.update({ where: { id: req.userId }, data: { passwordHash } })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

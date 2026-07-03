import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import rateLimit from 'express-rate-limit'
import { prisma } from '../db'
import { validate } from '../middleware/validate'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()

// ─── Rate Limiters ────────────────────────────────────────────────────────────
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // max 10 login attempts per window per IP
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,                    // max 5 new accounts per hour per IP
  message: { error: 'Too many accounts created from this IP. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  currency: z.string().default('INR'),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

function signToken(payload: { userId: string; email: string; name: string }): string {
  const secret = process.env.JWT_SECRET!
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d'
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions)
}

// POST /api/auth/register
router.post('/register', registerLimiter, validate(registerSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, currency } = req.body

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' })
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { name, email, passwordHash, currency },
    })

    // Seed default categories for new user
    await prisma.category.createMany({
      data: [
        { userId: user.id, name: 'Food & Dining', icon: '🍔', color: 'text-orange-400', bg: 'bg-orange-500/10', type: 'expense' },
        { userId: user.id, name: 'Transport', icon: '🚗', color: 'text-blue-400', bg: 'bg-blue-500/10', type: 'expense' },
        { userId: user.id, name: 'Entertainment', icon: '🎮', color: 'text-violet-400', bg: 'bg-violet-500/10', type: 'expense' },
        { userId: user.id, name: 'Utilities', icon: '⚡', color: 'text-yellow-400', bg: 'bg-yellow-500/10', type: 'expense' },
        { userId: user.id, name: 'Shopping', icon: '🛍️', color: 'text-pink-400', bg: 'bg-pink-500/10', type: 'expense' },
        { userId: user.id, name: 'Medical', icon: '💊', color: 'text-red-400', bg: 'bg-red-500/10', type: 'expense' },
        { userId: user.id, name: 'Travel', icon: '✈️', color: 'text-cyan-400', bg: 'bg-cyan-500/10', type: 'expense' },
        { userId: user.id, name: 'Education', icon: '📚', color: 'text-indigo-400', bg: 'bg-indigo-500/10', type: 'expense' },
        { userId: user.id, name: 'Bills', icon: '🧾', color: 'text-emerald-400', bg: 'bg-emerald-500/10', type: 'expense' },
        { userId: user.id, name: 'Investment', icon: '📈', color: 'text-teal-400', bg: 'bg-teal-500/10', type: 'expense' },
        { userId: user.id, name: 'Salary', icon: '💰', color: 'text-emerald-400', bg: 'bg-emerald-500/10', type: 'income' },
        { userId: user.id, name: 'Freelance', icon: '💻', color: 'text-indigo-400', bg: 'bg-indigo-500/10', type: 'income' },
        { userId: user.id, name: 'Business', icon: '🏢', color: 'text-amber-400', bg: 'bg-amber-500/10', type: 'income' },
        { userId: user.id, name: 'Bonus', icon: '🎁', color: 'text-rose-400', bg: 'bg-rose-500/10', type: 'income' },
        { userId: user.id, name: 'Gift', icon: '🎀', color: 'text-pink-400', bg: 'bg-pink-500/10', type: 'income' },
        { userId: user.id, name: 'Other', icon: '📂', color: 'text-gray-400', bg: 'bg-gray-500/10', type: 'both' },
      ],
    })

    const token = signToken({ userId: user.id, email: user.email, name: user.name })
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, currency: user.currency },
    })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/auth/login
router.post('/login', loginLimiter, validate(loginSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' })
      return
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' })
      return
    }

    const token = signToken({ userId: user.id, email: user.email, name: user.name })
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, currency: user.currency, avatar: user.avatar },
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, email: true, currency: true, avatar: true, phone: true, location: true, createdAt: true },
    })
    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }
    res.json({ user })
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

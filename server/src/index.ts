import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import authRouter from './routes/auth'
import transactionsRouter from './routes/transactions'
import budgetsRouter from './routes/budgets'
import dashboardRouter from './routes/dashboard'
import analyticsRouter from './routes/analytics'
import profileRouter from './routes/profile'
import savingsGoalsRouter from './routes/savingsGoals'
import recurringBillsRouter from './routes/recurringBills'
import categoriesRouter from './routes/categories'

const app = express()

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: [process.env.FRONTEND_URL ?? 'http://localhost:3000', 'http://localhost:3000'],
  credentials: true,
}))
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true }))

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter)
app.use('/api/transactions', transactionsRouter)
app.use('/api/budgets', budgetsRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/analytics', analyticsRouter)
app.use('/api/profile', profileRouter)
app.use('/api/savings-goals', savingsGoalsRouter)
app.use('/api/recurring-bills', recurringBillsRouter)
app.use('/api/categories', categoriesRouter)

// ─── 404 ─────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))

// ─── Error handler ────────────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT ?? '3001')
app.listen(PORT, () => {
  console.log(`🚀 Finora API server running on http://localhost:${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/health`)
})

export default app

import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  userId?: string
  user?: { id: string; email: string; name: string }
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: No token provided' })
    return
  }

  const token = authHeader.split(' ')[1]
  const secret = process.env.JWT_SECRET
  if (!secret) {
    res.status(500).json({ error: 'Server configuration error' })
    return
  }

  try {
    const decoded = jwt.verify(token, secret) as { userId: string; email: string; name: string }
    req.userId = decoded.userId
    req.user = { id: decoded.userId, email: decoded.email, name: decoded.name }
    next()
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' })
  }
}

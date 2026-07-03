'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  PieChart,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Coins,
  Smartphone,
  BarChart3,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

type FormState = 'idle' | 'loading' | 'success' | 'error'

const floatingElements = [
  { id: 1, x: '8%', y: '15%', delay: '0s', duration: '6s' },
  { id: 2, x: '75%', y: '20%', delay: '1.5s', duration: '7s' },
  { id: 3, x: '15%', y: '70%', delay: '0.8s', duration: '5.5s' },
  { id: 4, x: '80%', y: '65%', delay: '2.2s', duration: '6.5s' },
  { id: 5, x: '50%', y: '85%', delay: '1s', duration: '8s' },
]

function FinoraIllustration() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Background glow circles */}
      <div className="absolute w-72 h-72 rounded-full bg-blue-600/20 blur-3xl top-1/4 left-1/4 animate-pulse" />
      <div className="absolute w-48 h-48 rounded-full bg-indigo-500/20 blur-2xl bottom-1/4 right-1/4 animate-pulse" style={{ animationDelay: '1s' }} />

      {/* Central illustration */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Main wallet card */}
        <div
          className="relative bg-gradient-to-br from-[#3B5CCC] to-[#2a42a0] rounded-3xl p-6 w-72 shadow-2xl shadow-blue-900/50"
          style={{ animation: 'float 6s ease-in-out infinite' }}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-blue-200 text-xs font-medium uppercase tracking-widest mb-1">Total Balance</p>
              <p className="text-white text-3xl font-bold">₹24,856.50</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
          </div>
          {/* Mini chart bars */}
          <div className="flex items-end gap-1.5 h-12 mb-4">
            {[35, 55, 42, 68, 52, 80, 65, 90, 75, 88, 72, 95].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-white/30"
                style={{ height: `${h}%`, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-emerald-300 text-sm font-semibold">
              <TrendingUp className="w-4 h-4" />
              +12.4% this month
            </div>
            <div className="flex gap-1">
              {['●', '●', '●', '○'].map((dot, i) => (
                <span key={i} className={cn('text-xs', i < 3 ? 'text-white' : 'text-white/40')}>{dot}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Floating stats cards row */}
        <div className="flex gap-4">
          {/* Income card */}
          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 w-32 shadow-xl"
            style={{ animation: 'float 5.5s ease-in-out infinite', animationDelay: '0.5s' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500/30 flex items-center justify-center">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
              </div>
              <span className="text-white/70 text-xs">Income</span>
            </div>
            <p className="text-white font-bold text-lg">₹8,450</p>
            <p className="text-emerald-400 text-xs mt-1">+5.2%</p>
          </div>

          {/* Expense card */}
          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 w-32 shadow-xl"
            style={{ animation: 'float 7s ease-in-out infinite', animationDelay: '1s' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-red-500/30 flex items-center justify-center">
                <TrendingDown className="w-3 h-3 text-red-400" />
              </div>
              <span className="text-white/70 text-xs">Expense</span>
            </div>
            <p className="text-white font-bold text-lg">₹3,240</p>
            <p className="text-red-400 text-xs mt-1">-2.1%</p>
          </div>
        </div>

        {/* Pie chart + savings row */}
        <div className="flex gap-4">
          {/* Pie chart card */}
          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl"
            style={{ animation: 'float 6.5s ease-in-out infinite', animationDelay: '1.5s' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="w-4 h-4 text-blue-300" />
              <span className="text-white/70 text-xs">Spending</span>
            </div>
            {/* Simple SVG pie */}
            <svg viewBox="0 0 40 40" className="w-16 h-16">
              <circle cx="20" cy="20" r="15" fill="none" stroke="#3B5CCC" strokeWidth="8" strokeDasharray="47 53" strokeDashoffset="0" />
              <circle cx="20" cy="20" r="15" fill="none" stroke="#f97316" strokeWidth="8" strokeDasharray="28 72" strokeDashoffset="-47" />
              <circle cx="20" cy="20" r="15" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray="20 80" strokeDashoffset="-75" />
              <circle cx="20" cy="20" r="8" fill="rgba(255,255,255,0.1)" />
            </svg>
          </div>

          {/* Credit card mini */}
          <div
            className="bg-gradient-to-br from-violet-600 to-purple-800 rounded-2xl p-4 w-36 shadow-xl"
            style={{ animation: 'float 5s ease-in-out infinite', animationDelay: '2s' }}
          >
            <CreditCard className="w-5 h-5 text-white/80 mb-3" />
            <p className="text-white/60 text-xs">•••• 4829</p>
            <p className="text-white font-semibold text-sm mt-1">Visa Platinum</p>
            <div className="flex items-center gap-1 mt-2">
              <Coins className="w-3 h-3 text-yellow-400" />
              <span className="text-yellow-400 text-xs">2,450 pts</span>
            </div>
          </div>
        </div>

        {/* Mobile banking UI card */}
        <div
          className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center gap-3 shadow-xl"
          style={{ animation: 'float 8s ease-in-out infinite', animationDelay: '0.3s' }}
        >
          <div className="w-8 h-8 rounded-xl bg-blue-500/30 flex items-center justify-center">
            <Smartphone className="w-4 h-4 text-blue-300" />
          </div>
          <div>
            <p className="text-white text-xs font-medium">Mobile Banking</p>
            <p className="text-white/60 text-xs">Quick transfer ready</p>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-2" />
        </div>

        {/* Bar chart card */}
        <div
          className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 w-full max-w-xs shadow-xl"
          style={{ animation: 'float 7.5s ease-in-out infinite', animationDelay: '1.2s' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-blue-300" />
            <span className="text-white/70 text-xs">Savings Goal • 78%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-400 to-emerald-400 h-2 rounded-full" style={{ width: '78%' }} />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-white/50 text-xs">₹7,800 saved</span>
            <span className="text-white/50 text-xs">Goal: ₹10,000</span>
          </div>
        </div>
      </div>

      {/* Scattered floating coins */}
      {floatingElements.map((el) => (
        <div
          key={el.id}
          className="absolute w-3 h-3 rounded-full bg-yellow-400/60 blur-sm"
          style={{
            left: el.x,
            top: el.y,
            animation: `float ${el.duration} ease-in-out infinite`,
            animationDelay: el.delay,
          }}
        />
      ))}
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const { login, isAuthenticated } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formState, setFormState] = useState<FormState>('idle')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [mounted, setMounted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    setMounted(true)
    document.documentElement.classList.add('dark')
  }, [])

  // If already logged in, redirect
  useEffect(() => {
    if (isAuthenticated && mounted) {
      router.push('/')
    }
  }, [isAuthenticated, mounted, router])

  const validateEmail = (val: string) => {
    if (!val) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email'
    return ''
  }

  const validatePassword = (val: string) => {
    if (!val) return 'Password is required'
    if (val.length < 6) return 'Password must be at least 6 characters'
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const eErr = validateEmail(email)
    const pErr = validatePassword(password)
    setEmailError(eErr)
    setPasswordError(pErr)
    if (eErr || pErr) return

    setFormState('loading')
    setErrorMessage('')

    try {
      await login(email, password)
      setFormState('success')
      setTimeout(() => {
        router.push('/')
      }, 1000)
    } catch (err: any) {
      setFormState('error')
      setErrorMessage(err.response?.data?.error || 'Invalid credentials. Please try again.')
    }
  }

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-slide-up { animation: fadeSlideUp 0.7s ease-out forwards; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
        .delay-100 { animation-delay: 0.1s; opacity: 0; }
        .delay-200 { animation-delay: 0.2s; opacity: 0; }
        .delay-300 { animation-delay: 0.3s; opacity: 0; }
        .delay-400 { animation-delay: 0.4s; opacity: 0; }
        .delay-500 { animation-delay: 0.5s; opacity: 0; }
        .delay-600 { animation-delay: 0.6s; opacity: 0; }
      `}</style>

      <div className="dark min-h-screen flex overflow-hidden bg-[#0d0f1a]">
        {/* Left Panel - Illustration */}
        <div className="hidden lg:flex w-[42%] relative flex-col bg-gradient-to-br from-[#0d1535] via-[#101d4a] to-[#0a1128] overflow-hidden">
          {/* Animated mesh gradient */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_#3B5CCC33_0%,_transparent_60%)]" />
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_#2a42a033_0%,_transparent_60%)]" />
          </div>

          {/* Logo */}
          <div className="relative z-10 p-8 animate-fade-slide-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B5CCC] to-[#2a42a0] flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-900/50">
                F
              </div>
              <span className="text-white font-bold text-xl tracking-tight">Finora</span>
            </div>
          </div>

          {/* Illustration */}
          <div className="relative z-10 flex-1 px-8">
            <FinoraIllustration />
          </div>

          {/* Headline */}
          <div className="relative z-10 p-8 space-y-3">
            <h1 className="text-white text-3xl font-bold leading-tight animate-fade-slide-up delay-200">
              Welcome Back to<br />
              <span className="bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">Finora</span>
            </h1>
            <p className="text-white/60 text-sm leading-relaxed animate-fade-slide-up delay-300">
              Track your expenses, manage budgets,<br />
              and grow your financial future.
            </p>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-[#0d0f1a]">
          <div
            className={cn(
              'w-full max-w-md animate-fade-slide-up',
              !mounted && 'opacity-0'
            )}
          >
            {/* Glass card */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/50 hover:shadow-blue-900/20 transition-shadow duration-500">

              {/* Logo mobile */}
              <div className="flex lg:hidden items-center gap-2 mb-8">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3B5CCC] to-[#2a42a0] flex items-center justify-center text-white font-bold">
                  F
                </div>
                <span className="text-white font-bold text-lg">Finora</span>
              </div>

              {/* Heading */}
              <div className="mb-8 animate-fade-slide-up delay-100">
                <h2 className="text-white text-2xl font-bold mb-1">Sign In</h2>
                <p className="text-white/50 text-sm">Welcome back! Please login to continue.</p>
              </div>

              {/* Success state */}
              {formState === 'success' && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-emerald-400 font-semibold text-sm">Login successful!</p>
                    <p className="text-emerald-400/70 text-xs">Redirecting to your dashboard...</p>
                  </div>
                </div>
              )}

              {/* Error state */}
              {formState === 'error' && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div>
                    <p className="text-red-400 font-semibold text-sm">Login failed</p>
                    <p className="text-red-400/70 text-xs">{errorMessage}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Email */}
                <div className="animate-fade-slide-up delay-200">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    emailError
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <Mail className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailError('') }}
                      placeholder="john@example.com"
                      className="w-full bg-transparent pl-11 pr-4 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="email"
                    />
                    {email && !emailError && (
                      <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-400" />
                    )}
                    {emailError && (
                      <AlertCircle className="absolute right-4 w-4 h-4 text-red-400" />
                    )}
                  </div>
                  {emailError && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {emailError}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="animate-fade-slide-up delay-300">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">
                    Password
                  </label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    passwordError
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <Lock className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setPasswordError('') }}
                      placeholder="••••••••"
                      className="w-full bg-transparent pl-11 pr-12 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 text-white/30 hover:text-white/70 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordError && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {passwordError}
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <div className="animate-fade-slide-up delay-500">
                  <button
                    id="sign-in-btn"
                    type="submit"
                    disabled={formState === 'loading' || formState === 'success'}
                    className={cn(
                      'w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200',
                      'bg-gradient-to-r from-[#3B5CCC] to-[#2a42a0] text-white',
                      'hover:from-[#4a6fd8] hover:to-[#3B5CCC] hover:shadow-lg hover:shadow-blue-900/40 hover:-translate-y-0.5',
                      'active:translate-y-0',
                      'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0'
                    )}
                  >
                    {formState === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing In...
                      </>
                    ) : formState === 'success' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Success!
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Footer */}
              <p className="text-center text-white/40 text-sm mt-8 animate-fade-slide-up delay-600">
                Don&apos;t have an account?{' '}
                <Link
                  href="/signup"
                  className="text-[#3B5CCC] font-semibold hover:text-blue-400 transition-colors hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </div>

            {/* Bottom trust line */}
            <p className="text-center text-white/20 text-xs mt-6 animate-fade-slide-up delay-600">
              🔒 Your data is protected with 256-bit SSL encryption
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

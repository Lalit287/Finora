'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  TrendingUp,
  Target,
  Wallet,
  PieChart,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Coins,
  ShieldCheck,
  Sparkles,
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

interface PasswordRule {
  label: string
  test: (val: string) => boolean
}

const passwordRules: PasswordRule[] = [
  { label: 'Uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'Lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'Number', test: (v) => /\d/.test(v) },
  { label: 'Special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
  { label: 'Minimum 6 characters', test: (v) => v.length >= 6 },
]

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  const passed = passwordRules.filter((r) => r.test(password)).length
  if (!password) return { score: 0, label: '', color: '' }
  if (passed <= 1) return { score: 20, label: 'Very Weak', color: '#ef4444' }
  if (passed === 2) return { score: 40, label: 'Weak', color: '#f97316' }
  if (passed === 3) return { score: 60, label: 'Fair', color: '#eab308' }
  if (passed === 4) return { score: 80, label: 'Strong', color: '#22c55e' }
  return { score: 100, label: 'Very Strong', color: '#10b981' }
}

function GrowthIllustration() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Background glows */}
      <div className="absolute w-80 h-80 rounded-full bg-blue-600/15 blur-3xl top-1/4 left-1/4 animate-pulse" />
      <div className="absolute w-56 h-56 rounded-full bg-emerald-500/15 blur-2xl bottom-1/4 right-1/4 animate-pulse" style={{ animationDelay: '1.2s' }} />

      <div className="relative z-10 flex flex-col items-center gap-5">
        {/* Investment growth card */}
        <div
          className="bg-gradient-to-br from-[#3B5CCC] to-[#2a42a0] rounded-3xl p-6 w-72 shadow-2xl shadow-blue-900/50"
          style={{ animation: 'float 6s ease-in-out infinite' }}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-200 text-xs uppercase tracking-widest mb-1">Portfolio Value</p>
              <p className="text-white text-3xl font-bold">₹1,42,380</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
          </div>
          {/* Upward trend sparkline */}
          <svg viewBox="0 0 120 36" className="w-full mb-3">
            <defs>
              <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
            <path d="M0 30 L15 26 L30 22 L45 20 L60 15 L75 12 L90 8 L105 5 L120 2" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" />
            <path d="M0 30 L15 26 L30 22 L45 20 L60 15 L75 12 L90 8 L105 5 L120 2 L120 36 L0 36Z" fill="url(#sparkGrad)" />
          </svg>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span className="text-emerald-300 text-sm font-semibold">+34.2% all time</span>
          </div>
        </div>

        {/* Row: Savings goal + Piggy bank */}
        <div className="flex gap-4">
          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl"
            style={{ animation: 'float 5.5s ease-in-out infinite', animationDelay: '0.8s' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-emerald-400" />
              <span className="text-white/70 text-xs">Savings Goal</span>
            </div>
            <p className="text-white font-bold text-xl mb-2">₹50,000</p>
            <div className="w-full bg-white/10 rounded-full h-1.5 mb-1">
              <div className="bg-gradient-to-r from-emerald-400 to-blue-400 h-1.5 rounded-full" style={{ width: '64%' }} />
            </div>
            <p className="text-white/40 text-xs">64% achieved</p>
          </div>

          <div
            className="bg-gradient-to-br from-emerald-600 to-green-800 rounded-2xl p-4 w-28 shadow-xl flex flex-col items-center justify-center"
            style={{ animation: 'float 7s ease-in-out infinite', animationDelay: '1.5s' }}
          >
            <Wallet className="w-8 h-8 text-white mb-2" />
            <p className="text-white text-xs font-semibold text-center">Smart Savings</p>
            <div className="flex items-center gap-1 mt-2">
              <Coins className="w-3 h-3 text-yellow-300" />
              <span className="text-yellow-300 text-xs">Auto-save</span>
            </div>
          </div>
        </div>

        {/* Pie + bar row */}
        <div className="flex gap-4">
          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl"
            style={{ animation: 'float 6.5s ease-in-out infinite', animationDelay: '0.3s' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="w-4 h-4 text-blue-300" />
              <span className="text-white/70 text-xs">Allocation</span>
            </div>
            <svg viewBox="0 0 44 44" className="w-16 h-16">
              <circle cx="22" cy="22" r="16" fill="none" stroke="#3B5CCC" strokeWidth="9" strokeDasharray="50 50" strokeDashoffset="0" />
              <circle cx="22" cy="22" r="16" fill="none" stroke="#10b981" strokeWidth="9" strokeDasharray="30 70" strokeDashoffset="-50" />
              <circle cx="22" cy="22" r="16" fill="none" stroke="#f97316" strokeWidth="9" strokeDasharray="20 80" strokeDashoffset="-80" />
              <circle cx="22" cy="22" r="9" fill="rgba(255,255,255,0.08)" />
            </svg>
          </div>

          <div
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex-1 shadow-xl"
            style={{ animation: 'float 5s ease-in-out infinite', animationDelay: '2s' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-blue-300" />
              <span className="text-white/70 text-xs">Monthly</span>
            </div>
            <div className="flex items-end gap-1.5 h-12">
              {[40, 65, 50, 80, 60, 90, 75].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm"
                  style={{
                    height: `${h}%`,
                    background: i === 5 ? 'linear-gradient(to top, #3B5CCC, #60a5fa)' : 'rgba(255,255,255,0.15)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Achievement badge */}
        <div
          className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md border border-yellow-500/30 rounded-2xl px-5 py-3 flex items-center gap-3 shadow-xl"
          style={{ animation: 'float 8s ease-in-out infinite', animationDelay: '1s' }}
        >
          <div className="w-8 h-8 rounded-full bg-yellow-500/30 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-yellow-400" />
          </div>
          <div>
            <p className="text-white text-xs font-semibold">Goal Achieved!</p>
            <p className="text-white/50 text-xs">Emergency fund — ✓ 100%</p>
          </div>
        </div>
      </div>

      {/* Floating coins */}
      {[
        { x: '10%', y: '12%', delay: '0s', dur: '6s' },
        { x: '82%', y: '18%', delay: '1.5s', dur: '7s' },
        { x: '6%', y: '72%', delay: '0.8s', dur: '5.5s' },
        { x: '88%', y: '68%', delay: '2s', dur: '6.5s' },
      ].map((el, i) => (
        <div
          key={i}
          className="absolute w-3 h-3 rounded-full bg-yellow-400/50 blur-sm"
          style={{
            left: el.x,
            top: el.y,
            animation: `float ${el.dur} ease-in-out infinite`,
            animationDelay: el.delay,
          }}
        />
      ))}
    </div>
  )
}

export default function SignupPage() {
  const router = useRouter()
  const { register: registerAuth, isAuthenticated } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [formState, setFormState] = useState<FormState>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [mounted, setMounted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const strength = getPasswordStrength(password)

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

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!fullName.trim()) errs.fullName = 'Full name is required'
    if (!email) errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email'
    if (!password) errs.password = 'Password is required'
    else if (strength.score < 60) errs.password = 'Password is too weak (min 6 chars, uppercase, lowercase, number)'
    if (!confirmPassword) errs.confirmPassword = 'Please confirm your password'
    else if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match'
    if (!agreeTerms) errs.terms = 'You must agree to the Terms & Conditions'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setFormState('loading')
    setErrorMessage('')
    try {
      await registerAuth(fullName, email, password)
      setFormState('success')
      setTimeout(() => {
        router.push('/')
      }, 1000)
    } catch (err: any) {
      setFormState('error')
      setErrorMessage(err.response?.data?.error || 'Registration failed. Please check your inputs.')
    }
  }

  const clearError = (field: string) => {
    setErrors((prev) => { const next = { ...prev }; delete next[field]; return next })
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
        .delay-150 { animation-delay: 0.15s; opacity: 0; }
        .delay-200 { animation-delay: 0.2s; opacity: 0; }
        .delay-250 { animation-delay: 0.25s; opacity: 0; }
        .delay-300 { animation-delay: 0.3s; opacity: 0; }
        .delay-350 { animation-delay: 0.35s; opacity: 0; }
        .delay-400 { animation-delay: 0.4s; opacity: 0; }
        .delay-500 { animation-delay: 0.5s; opacity: 0; }
        .delay-600 { animation-delay: 0.6s; opacity: 0; }
      `}</style>

      <div className="dark min-h-screen flex overflow-hidden bg-[#0d0f1a]">
        {/* Left Panel */}
        <div className="hidden lg:flex w-[42%] relative flex-col bg-gradient-to-br from-[#0d1535] via-[#101d4a] to-[#0a1128] overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_#3B5CCC33_0%,_transparent_60%)]" />
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_#10b98133_0%,_transparent_60%)]" />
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
            <GrowthIllustration />
          </div>

          {/* Headline */}
          <div className="relative z-10 p-8 space-y-3">
            <h1 className="text-white text-3xl font-bold leading-tight animate-fade-slide-up delay-200">
              Start Your<br />
              <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">Financial Journey</span>
            </h1>
            <p className="text-white/60 text-sm leading-relaxed animate-fade-slide-up delay-300">
              Create your account and take complete<br />
              control of your money.
            </p>
          </div>
        </div>

        {/* Right Panel - Signup Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-10 bg-[#0d0f1a] overflow-y-auto">
          <div
            className={cn(
              'w-full max-w-md py-4 animate-fade-slide-up',
              !mounted && 'opacity-0'
            )}
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/50 hover:shadow-blue-900/20 transition-shadow duration-500">

              {/* Logo mobile */}
              <div className="flex lg:hidden items-center gap-2 mb-8">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3B5CCC] to-[#2a42a0] flex items-center justify-center text-white font-bold">
                  F
                </div>
                <span className="text-white font-bold text-lg">Finora</span>
              </div>

              {/* Heading */}
              <div className="mb-6 animate-fade-slide-up delay-100">
                <h2 className="text-white text-2xl font-bold mb-1">Create Account</h2>
                <p className="text-white/50 text-sm">It only takes a minute.</p>
              </div>

              {/* Success state */}
              {formState === 'success' && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-emerald-400 font-semibold text-sm">Account created successfully!</p>
                    <p className="text-emerald-400/70 text-xs">Welcome to Finora. Redirecting...</p>
                  </div>
                </div>
              )}

              {/* Error state */}
              {formState === 'error' && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div>
                    <p className="text-red-400 font-semibold text-sm">Registration failed</p>
                    <p className="text-red-400/70 text-xs">{errorMessage}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Full Name */}
                <div className="animate-fade-slide-up delay-150">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">Full Name</label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    errors.fullName
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <User className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => { setFullName(e.target.value); clearError('fullName') }}
                      placeholder="John Doe"
                      className="w-full bg-transparent pl-11 pr-4 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="name"
                    />
                    {fullName && !errors.fullName && (
                      <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  {errors.fullName && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.fullName}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="animate-fade-slide-up delay-200">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">Email Address</label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    errors.email
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <Mail className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError('email') }}
                      placeholder="john@example.com"
                      className="w-full bg-transparent pl-11 pr-4 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="email"
                    />
                    {email && !errors.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                      <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.email}
                    </p>
                  )}
                </div>

                {/* Phone (optional) */}
                <div className="animate-fade-slide-up delay-250">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">
                    Phone Number <span className="text-white/30 normal-case">(optional)</span>
                  </label>
                  <div className="relative flex items-center rounded-xl border border-white/10 bg-white/5 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30 transition-all duration-200">
                    <Phone className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 99999 99999"
                      className="w-full bg-transparent pl-11 pr-4 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="tel"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="animate-fade-slide-up delay-300">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">Password</label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    errors.password
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <Lock className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); clearError('password') }}
                      placeholder="Create a strong password"
                      className="w-full bg-transparent pl-11 pr-12 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="new-password"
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

                  {/* Password strength meter */}
                  {password && (
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1 flex-1">
                          {[20, 40, 60, 80, 100].map((threshold) => (
                            <div
                              key={threshold}
                              className="h-1.5 flex-1 rounded-full transition-all duration-300"
                              style={{
                                backgroundColor: strength.score >= threshold ? strength.color : 'rgba(255,255,255,0.1)',
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-xs ml-3 font-medium" style={{ color: strength.color }}>
                          {strength.label}
                        </span>
                      </div>

                      {/* Password rules */}
                      <div className="grid grid-cols-2 gap-1.5 p-3 rounded-xl bg-white/5 border border-white/5">
                        {passwordRules.map((rule) => {
                          const passed = rule.test(password)
                          return (
                            <div key={rule.label} className="flex items-center gap-1.5">
                              <CheckCircle2
                                className={cn('w-3 h-3 flex-shrink-0 transition-colors', passed ? 'text-emerald-400' : 'text-white/20')}
                              />
                              <span className={cn('text-xs transition-colors', passed ? 'text-white/70' : 'text-white/30')}>
                                {rule.label}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {errors.password && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="animate-fade-slide-up delay-350">
                  <label className="block text-white/70 text-xs font-medium mb-2 uppercase tracking-wider">Confirm Password</label>
                  <div className={cn(
                    'relative flex items-center rounded-xl border bg-white/5 transition-all duration-200',
                    errors.confirmPassword
                      ? 'border-red-500/50 ring-1 ring-red-500/30'
                      : confirmPassword && confirmPassword === password
                        ? 'border-emerald-500/50 ring-1 ring-emerald-500/20'
                        : 'border-white/10 focus-within:border-[#3B5CCC]/70 focus-within:ring-1 focus-within:ring-[#3B5CCC]/30'
                  )}>
                    <Lock className="absolute left-4 w-4 h-4 text-white/30" />
                    <input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword') }}
                      placeholder="Repeat your password"
                      className="w-full bg-transparent pl-11 pr-12 py-3.5 text-white text-sm placeholder-white/25 outline-none"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-4 text-white/30 hover:text-white/70 transition-colors"
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    {confirmPassword && confirmPassword === password && (
                      <CheckCircle2 className="absolute right-10 w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Terms checkbox */}
                <div className="animate-fade-slide-up delay-400">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div
                      onClick={() => { setAgreeTerms(!agreeTerms); clearError('terms') }}
                      className={cn(
                        'w-4 h-4 mt-0.5 rounded border flex-shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer',
                        agreeTerms
                          ? 'bg-[#3B5CCC] border-[#3B5CCC]'
                          : errors.terms
                            ? 'border-red-500/50'
                            : 'border-white/20 hover:border-white/40'
                      )}
                    >
                      {agreeTerms && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-white/60 text-sm leading-relaxed group-hover:text-white/80 transition-colors">
                      I agree to the{' '}
                      <a href="#" className="text-[#3B5CCC] hover:text-blue-400 hover:underline transition-colors">
                        Terms & Conditions
                      </a>{' '}
                      and{' '}
                      <a href="#" className="text-[#3B5CCC] hover:text-blue-400 hover:underline transition-colors">
                        Privacy Policy
                      </a>
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1 ml-7">
                      <AlertCircle className="w-3 h-3" />{errors.terms}
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <div className="animate-fade-slide-up delay-500 pt-1">
                  <button
                    id="create-account-btn"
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
                        Creating Account...
                      </>
                    ) : formState === 'success' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Account Created!
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Footer */}
              <p className="text-center text-white/40 text-sm mt-7 animate-fade-slide-up delay-600">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="text-[#3B5CCC] font-semibold hover:text-blue-400 transition-colors hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

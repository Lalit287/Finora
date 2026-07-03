'use client'

import { Bell, Globe, Lock, LogOut, ShieldAlert } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useProfile, useUpdateProfile } from '@/lib/hooks/useProfile'
import { toast } from 'sonner'
import { useTheme } from '@/components/theme-provider'

interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleSwitch({ checked, onChange }: ToggleSwitchProps) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
        checked ? 'bg-primary' : 'bg-muted'
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 transform rounded-full bg-white transition-transform',
          checked ? 'translate-x-5' : 'translate-x-1'
        )}
      />
    </button>
  )
}

export default function SettingsContent() {
  const { logout } = useAuth()
  const { data: user } = useProfile()
  const updateProfile = useUpdateProfile()
  const { theme, toggleTheme } = useTheme()

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    weeklyReport: true,
  })

  const [privacy, setPrivacy] = useState({
    twoFactor: true,
    loginAlerts: true,
    dataCollection: false,
  })

  const [currency, setCurrency] = useState('INR')

  useEffect(() => {
    if (user?.currency) {
      setCurrency(user.currency)
    }
  }, [user])

  const handleCurrencyChange = async (newCurr: string) => {
    setCurrency(newCurr)
    try {
      await updateProfile.mutateAsync({ currency: newCurr })
      toast.success(`Currency updated to ${newCurr}`)
    } catch {
      toast.error('Failed to update currency')
    }
  }

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      logout()
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-bold text-foreground mb-8">Settings</h1>

      {/* Notifications */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Notifications</h2>
        </div>

        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Get updates via email' },
            { key: 'push', label: 'Push Notifications', desc: 'Receive browser notifications' },
            { key: 'sms', label: 'SMS Alerts', desc: 'Critical alerts via SMS' },
            { key: 'weeklyReport', label: 'Weekly Report', desc: 'Summary of your spending' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
              <div>
                <p className="font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <ToggleSwitch
                checked={notifications[item.key as keyof typeof notifications]}
                onChange={(checked) =>
                  setNotifications({
                    ...notifications,
                    [item.key]: checked,
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Privacy & Security */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Lock className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Privacy & Security</h2>
        </div>

        <div className="space-y-4">
          {[
            { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Enhanced security for your account' },
            { key: 'loginAlerts', label: 'Login Alerts', desc: 'Get notified of new logins' },
            { key: 'dataCollection', label: 'Analytics', desc: 'Help us improve by sharing usage data' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
              <div>
                <p className="font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <ToggleSwitch
                checked={privacy[item.key as keyof typeof privacy]}
                onChange={(checked) =>
                  setPrivacy({
                    ...privacy,
                    [item.key]: checked,
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Globe className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Preferences</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Theme
            </label>
            <div className="flex gap-3">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { if (theme !== t) toggleTheme() }}
                  className={cn(
                    'flex-1 py-2 px-4 rounded-lg font-medium capitalize transition-colors',
                    theme === t
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                      : 'bg-muted text-foreground hover:bg-primary/20'
                  )}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-destructive/5 border border-destructive/30 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <ShieldAlert className="w-5 h-5 text-destructive" />
          <h2 className="text-xl font-bold text-destructive">Danger Zone</h2>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleLogout}
            className="w-full py-2 px-4 rounded-lg font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

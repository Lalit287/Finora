'use client'

import { Mail, Lock, User as UserIcon, Phone, MapPin, DollarSign } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useProfile, useUpdateProfile, useChangePassword } from '@/lib/hooks/useProfile'
import { toast } from 'sonner'
import { Skeleton } from './ui/skeleton'

export default function ProfileContent() {
  const [isEditing, setIsEditing] = useState(false)
  const { data: user, isLoading } = useProfile()
  const updateMutation = useUpdateProfile()
  const passwordMutation = useChangePassword()

  // Form states
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [currency, setCurrency] = useState('INR')

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Sync state with fetched user
  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setPhone(user.phone || '')
      setLocation(user.location || '')
      setCurrency(user.currency || 'INR')
    }
  }, [user])

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        name,
        phone,
        location,
        currency,
      })
      toast.success('Profile updated successfully')
      setIsEditing(false)
    } catch {
      toast.error('Failed to update profile')
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match')
      return
    }

    try {
      await passwordMutation.mutateAsync({
        currentPassword,
        newPassword,
      })
      toast.success('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to change password')
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-bold text-foreground mb-8">Profile Settings</h1>

      {/* Profile Header */}
      <div className="bg-card border border-border rounded-xl p-8 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl font-bold text-primary-foreground shadow-lg">
              {name ? name.slice(0, 2).toUpperCase() : 'JD'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">{name || 'John Doe'}</h2>
              <p className="text-muted-foreground">Premium Member</p>
              <p className="text-xs text-muted-foreground mt-2">
                Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'December 2024'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (isEditing) {
                // reset state to match fetched values
                setName(user?.name || '')
                setPhone(user?.phone || '')
                setLocation(user?.location || '')
                setCurrency(user?.currency || 'INR')
              }
              setIsEditing(!isEditing)
            }}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium"
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <div className="space-y-6">
        {/* Name */}
        <div className="bg-card border border-border rounded-xl p-6">
          <label className="flex items-center gap-3 mb-2">
            <UserIcon className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Full Name</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!isEditing}
            className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Email */}
        <div className="bg-card border border-border rounded-xl p-6">
          <label className="flex items-center gap-3 mb-2">
            <Mail className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Email Address</span>
          </label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none opacity-50 cursor-not-allowed"
          />
        </div>

        {/* Currency Selection */}
        <div className="bg-card border border-border rounded-xl p-6">
          <label className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Currency</span>
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            disabled={!isEditing}
            className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed appearance-none cursor-pointer"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>

        {/* Phone */}
        <div className="bg-card border border-border rounded-xl p-6">
          <label className="flex items-center gap-3 mb-2">
            <Phone className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Phone Number</span>
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={!isEditing}
            className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Location */}
        <div className="bg-card border border-border rounded-xl p-6">
          <label className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground">Location</span>
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={!isEditing}
            className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex-1 py-2 px-4 rounded-lg font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="bg-card border border-border rounded-xl p-6 space-y-4">
          <label className="flex items-center gap-3 mb-2">
            <Lock className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground font-semibold">Change Password</span>
          </label>
          <div className="space-y-3">
            <input
              type="password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-muted border border-border rounded-lg px-4 py-2 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={passwordMutation.isPending}
            className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium disabled:opacity-50"
          >
            {passwordMutation.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}

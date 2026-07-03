import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export interface ProfileData {
  id: string
  name: string
  email: string
  currency: string
  avatar: string | null
  phone: string | null
  location: string | null
  createdAt: string
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await api.get('/api/profile')
      return res.data.user as ProfileData
    },
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  const { updateUser } = useAuth()
  return useMutation({
    mutationFn: async (data: Partial<Omit<ProfileData, 'id' | 'email' | 'createdAt'>>) => {
      const res = await api.put('/api/profile', data)
      return res.data.user as ProfileData
    },
    onSuccess: (data) => {
      qc.setQueryData(['profile'], data)
      updateUser({
        name: data.name,
        currency: data.currency,
        avatar: data.avatar,
      })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const res = await api.put('/api/profile/password', data)
      return res.data
    },
  })
}

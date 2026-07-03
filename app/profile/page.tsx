'use client'

import AppShell from '@/components/app-shell'
import ProfileContent from '@/components/profile-content'

export default function ProfilePage() {
  return (
    <AppShell>
      <main className="flex-1 overflow-auto bg-background p-8">
        <ProfileContent />
      </main>
    </AppShell>
  )
}

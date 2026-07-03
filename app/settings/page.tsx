'use client'

import AppShell from '@/components/app-shell'
import SettingsContent from '@/components/settings-content'

export default function SettingsPage() {
  return (
    <AppShell>
      <main className="flex-1 overflow-auto bg-background p-8">
        <SettingsContent />
      </main>
    </AppShell>
  )
}

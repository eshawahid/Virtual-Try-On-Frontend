"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"

export default function SettingsPage() {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 pb-16 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white/10 border border-white/20 rounded-2xl p-8">
              <h1 className="text-3xl font-bold text-white mb-3">Settings</h1>
              <p className="text-white/70">Account settings panel is ready. Additional preferences can be connected here.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

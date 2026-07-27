"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { apiUrl } from "@/lib/api-client"

const COLORS = ["#f97316", "#ec4899", "#8b5cf6", "#06b6d4", "#22c55e"]

type BrandAnalytics = {
  total_interactions: number
  top_categories: Record<string, number>
  popular_colors: Record<string, number>
  avg_user_budget: number
  weekly_engagement: { week: string; count: number }[]
}

function toData(source: Record<string, number>, key: string) {
  return Object.entries(source).map(([name, value]) => ({ [key]: name, value }))
}

export default function BrandDashboardPage() {
  const router = useRouter()
  const [data, setData] = useState<BrandAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("auth_token")
      if (!token) {
        router.push("/login")
        return
      }

      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        const role = payload?.role || "user"
        if (role !== "brand" && role !== "admin") {
          router.push("/dashboard")
          return
        }
      } catch {
        localStorage.removeItem("auth_token")
        router.push("/login")
        return
      }

      try {
        const response = await axios.get(apiUrl("/api/brand/analytics"), {
          headers: { Authorization: `Bearer ${token}` },
        })
        setData(response.data)
      } catch (err: any) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          setError("Only brand accounts can access this dashboard.")
          return
        }
        setError(err?.response?.data?.detail || err?.message || "Failed to load brand analytics")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [router])

  const categoryData = useMemo(() => toData(data?.top_categories || {}, "category"), [data])
  const colorData = useMemo(() => toData(data?.popular_colors || {}, "color"), [data])

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 pb-16 px-4">
          <div className="max-w-7xl mx-auto space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-white">Brand Analytics Dashboard</h1>
              <p className="text-white/70 mt-2">B2B engagement and product intelligence</p>
            </div>

            {loading && <div className="text-white/70">Loading brand analytics...</div>}
            {error && <div className="text-red-300 bg-red-500/20 border border-red-500/40 p-3 rounded-lg">{error}</div>}

            {!loading && data && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Metric title="Total Interactions" value={String(data.total_interactions)} />
                  <Metric title="Average User Budget" value={`PKR ${Math.round(data.avg_user_budget || 0)}`} />
                  <Metric title="Tracked Weeks" value={String(data.weekly_engagement.length)} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Panel title="Category Performance">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
                        <XAxis dataKey="category" stroke="#fff" />
                        <YAxis stroke="#fff" />
                        <Tooltip />
                        <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>

                  <Panel title="Popular Colors">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={colorData} dataKey="value" nameKey="color" outerRadius={110}>
                          {colorData.map((_, idx) => (
                            <Cell key={`color-${idx}`} fill={COLORS[idx % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Panel>
                </div>

                <Panel title="Weekly Engagement Trend">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.weekly_engagement || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
                      <XAxis dataKey="week" stroke="#fff" />
                      <YAxis stroke="#fff" />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#ec4899" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </Panel>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white/10 border border-white/20 rounded-xl p-4">
      <p className="text-white/60 text-sm">{title}</p>
      <p className="text-white text-2xl font-bold mt-2">{value}</p>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/10 border border-white/20 rounded-xl p-4">
      <h2 className="text-white font-semibold mb-4">{title}</h2>
      {children}
    </div>
  )
}

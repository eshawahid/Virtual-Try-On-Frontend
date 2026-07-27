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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts"
import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { apiUrl } from "@/lib/api-client"

const COLORS = ["#8b5cf6", "#06b6d4", "#22c55e", "#f97316", "#ec4899", "#eab308"]

const DUMMY_DASHBOARD_DATA: DashboardSummary = {
  overview: {
    total_tryons: 18,
    total_searches: 12,
    avg_budget: 4850,
    most_used_brand: "Outfitters",
  },
  category_distribution: {
    Hoodies: 8,
    Tops: 7,
    Jeans: 6,
    Jackets: 4,
  },
  color_distribution: {
    Black: 10,
    White: 7,
    Beige: 6,
    Navy: 4,
  },
  brand_interactions: {
    Outfitters: 9,
    Zara: 7,
    Breakout: 6,
    "Lama Retail": 5,
  },
  weekly_activity: [
    { week: "2026-W01", count: 4 },
    { week: "2026-W02", count: 7 },
    { week: "2026-W03", count: 6 },
    { week: "2026-W04", count: 9 },
    { week: "2026-W05", count: 8 },
  ],
  style_summary:
    "You prefer minimalist dark outfits under PKR 5000 and frequently explore streetwear brands such as Zara and Outfitters.",
  demo_profile: {
    style_persona: "Minimalist Streetwear",
    budget_min: 3000,
    budget_max: 6000,
    preferred_categories: ["Hoodies", "Tops", "Jeans"],
    preferred_colors: ["Black", "White", "Beige"],
    is_demo: true,
  },
}

const DUMMY_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 9001,
    action_type: "try_on",
    brand_name: "Outfitters",
    category: "Hoodies",
    color: "Black",
    price: 4200,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 9002,
    action_type: "reverse_search",
    brand_name: "Zara",
    category: "Tops",
    color: "White",
    price: 3900,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 9003,
    action_type: "save",
    brand_name: "Breakout",
    category: "Jeans",
    color: "Beige",
    price: 5100,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
]

type DashboardSummary = {
  overview: {
    total_tryons: number
    total_searches: number
    avg_budget: number
    most_used_brand?: string | null
  }
  category_distribution: Record<string, number>
  color_distribution: Record<string, number>
  brand_interactions: Record<string, number>
  weekly_activity: { week: string; count: number }[]
  style_summary?: string | null
  demo_profile?: {
    style_persona?: string | null
    budget_min?: number | null
    budget_max?: number | null
    preferred_categories?: string[]
    preferred_colors?: string[]
    is_demo?: boolean
  } | null
}

type RecentActivityItem = {
  id: number
  action_type: "try_on" | "reverse_search" | "save" | "click" | "chatbot" | "filter"
  item_id?: string | null
  brand_name?: string | null
  category?: string | null
  color?: string | null
  price?: number | null
  timestamp: string
}

type ActionFilter = "all" | RecentActivityItem["action_type"]

function toChartData(source: Record<string, number>, keyName: string) {
  return Object.entries(source).map(([name, value]) => ({ [keyName]: name, value }))
}

function formatActionLabel(actionType: RecentActivityItem["action_type"]) {
  switch (actionType) {
    case "try_on":
      return "Try-On"
    case "reverse_search":
      return "Reverse Search"
    case "save":
      return "Save"
    case "click":
      return "Click"
    case "chatbot":
      return "Chatbot"
    case "filter":
      return "Filter"
    default:
      return actionType
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [recentActivities, setRecentActivities] = useState<RecentActivityItem[]>([])
  const [selectedActionFilter, setSelectedActionFilter] = useState<ActionFilter>("all")

  const isDataEmpty = useMemo(() => {
    if (!data) return false
    const noCategory = Object.keys(data.category_distribution || {}).length === 0
    const noColor = Object.keys(data.color_distribution || {}).length === 0
    const noBrand = Object.keys(data.brand_interactions || {}).length === 0
    const noWeekly = (data.weekly_activity || []).length === 0
    const noOverview = (data.overview?.total_tryons || 0) === 0 && (data.overview?.total_searches || 0) === 0
    return noCategory && noColor && noBrand && noWeekly && noOverview
  }, [data])

  const displayData = isDataEmpty ? DUMMY_DASHBOARD_DATA : data
  const displayRecentActivities = isDataEmpty && recentActivities.length === 0 ? DUMMY_RECENT_ACTIVITY : recentActivities

  const fetchRecentActivities = async (token: string, filter: ActionFilter) => {
    const params = new URLSearchParams({ limit: "24" })
    if (filter !== "all") params.append("action_type", filter)

    const response = await axios.get(apiUrl(`/api/dashboard/recent?${params.toString()}`), {
      headers: { Authorization: `Bearer ${token}` },
    })

    setRecentActivities(response.data?.activities || [])
    setSelectedActionFilter(filter)
  }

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
        if (role !== "user" && role !== "admin") {
          router.push("/brand-dashboard")
          return
        }
      } catch {
        localStorage.removeItem("auth_token")
        router.push("/login")
        return
      }

      try {
        const [summaryResponse, recentResponse] = await Promise.all([
          axios.get(apiUrl("/api/dashboard/summary"), {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(apiUrl("/api/dashboard/recent?limit=24"), {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        setData(summaryResponse.data)
        setRecentActivities(recentResponse.data?.activities || [])
        setSelectedActionFilter("all")
      } catch (err: any) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          localStorage.removeItem("auth_token")
          router.push("/login")
          return
        }
        setError(err?.response?.data?.detail || err?.message || "Failed to load dashboard")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [router])

  const categoryData = useMemo(() => toChartData(displayData?.category_distribution || {}, "category"), [displayData])
  const colorData = useMemo(() => toChartData(displayData?.color_distribution || {}, "color"), [displayData])
  const brandData = useMemo(() => toChartData(displayData?.brand_interactions || {}, "brand"), [displayData])

  const actionCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const activity of displayRecentActivities) {
      counts[activity.action_type] = (counts[activity.action_type] || 0) + 1
    }
    return counts
  }, [displayRecentActivities])

  const handleCardFilter = async (filter: ActionFilter) => {
    try {
      const token = localStorage.getItem("auth_token")
      if (!token) return
      await fetchRecentActivities(token, filter)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || "Failed to load recent activity")
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 pb-16 px-4">
          <div className="max-w-7xl mx-auto space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-white">Personalized Dashboard</h1>
              <p className="text-white/70 mt-2">Your AI-powered fashion behavior insights</p>
            </div>

            {loading && <div className="text-white/70">Loading dashboard...</div>}
            {error && <div className="text-red-300 bg-red-500/20 border border-red-500/40 p-3 rounded-lg">{error}</div>}

            {!loading && displayData && (
              <>
                {isDataEmpty && (
                  <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-3 text-amber-100 text-sm">
                    Showing demo graph data for presentation. Real analytics will appear as soon as user activity is recorded.
                  </div>
                )}

                {displayData.style_summary && (
                  <div className="bg-primary/15 border border-primary/40 rounded-xl p-4 text-white">
                    <p className="text-sm text-primary font-semibold mb-1">AI Style Insight</p>
                    <p>{displayData.style_summary}</p>
                  </div>
                )}

                {displayData.demo_profile && (
                  <div className="bg-white/10 border border-white/20 rounded-xl p-4 text-white">
                    <p className="text-sm text-primary font-semibold mb-2">Personal Style Profile</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <p><span className="text-white/60">Style Persona:</span> {displayData.demo_profile.style_persona || "N/A"}</p>
                      <p>
                        <span className="text-white/60">Budget Range:</span>{" "}
                        {typeof displayData.demo_profile.budget_min === "number" && typeof displayData.demo_profile.budget_max === "number"
                          ? `PKR ${Math.round(displayData.demo_profile.budget_min)} - ${Math.round(displayData.demo_profile.budget_max)}`
                          : "N/A"}
                      </p>
                      <p>
                        <span className="text-white/60">Top Categories:</span>{" "}
                        {(displayData.demo_profile.preferred_categories || []).length > 0
                          ? displayData.demo_profile.preferred_categories?.join(", ")
                          : "N/A"}
                      </p>
                      <p>
                        <span className="text-white/60">Preferred Colors:</span>{" "}
                        {(displayData.demo_profile.preferred_colors || []).length > 0
                          ? displayData.demo_profile.preferred_colors?.join(", ")
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card title="Total Try-ons" value={String(displayData.overview.total_tryons)} onClick={() => handleCardFilter("try_on")} />
                  <Card title="Total Searches" value={String(displayData.overview.total_searches)} onClick={() => handleCardFilter("reverse_search")} />
                  <Card title="Average Budget" value={`PKR ${Math.round(displayData.overview.avg_budget || 0)}`} />
                  <Card title="Most Used Brand" value={displayData.overview.most_used_brand || "N/A"} onClick={() => handleCardFilter("click")} />
                </div>

                <Panel title="Personal Activity (Click to Inspect)">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <button
                      onClick={() => handleCardFilter("all")}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                        selectedActionFilter === "all"
                          ? "bg-primary/30 border-primary/60 text-white"
                          : "bg-white/5 border-white/20 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      All ({displayRecentActivities.length})
                    </button>
                    {(["try_on", "reverse_search", "save", "click", "chatbot", "filter"] as const).map((action) => (
                      <button
                        key={action}
                        onClick={() => handleCardFilter(action)}
                        className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                          selectedActionFilter === action
                            ? "bg-primary/30 border-primary/60 text-white"
                            : "bg-white/5 border-white/20 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {formatActionLabel(action)} ({actionCounts[action] || 0})
                      </button>
                    ))}
                  </div>

                  {displayRecentActivities.length === 0 ? (
                    <p className="text-white/60">No personal activity recorded yet. Start using try-on, chatbot, and favorites to see your timeline.</p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {displayRecentActivities.map((activity) => (
                        <div key={activity.id} className="p-3 rounded-lg border border-white/15 bg-white/5">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-sm text-white font-medium">{formatActionLabel(activity.action_type)}</span>
                            <span className="text-xs text-white/60">{new Date(activity.timestamp).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-white/70 mt-1">
                            {[activity.brand_name, activity.category, activity.color].filter(Boolean).join(" • ") || "General activity"}
                            {typeof activity.price === "number" ? ` • PKR ${Math.round(activity.price)}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Panel title="Category Distribution">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
                        <XAxis dataKey="category" stroke="#fff" />
                        <YAxis stroke="#fff" />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>

                  <Panel title="Color Distribution">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={colorData} dataKey="value" nameKey="color" outerRadius={110}>
                          {colorData.map((_, idx) => (
                            <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Panel>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Panel title="Brand Interactions">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={brandData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
                        <XAxis type="number" stroke="#fff" />
                        <YAxis type="category" dataKey="brand" stroke="#fff" width={120} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#06b6d4" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Panel>

                  <Panel title="Weekly Engagement Trend">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={displayData.weekly_activity || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
                        <XAxis dataKey="week" stroke="#fff" />
                        <YAxis stroke="#fff" />
                        <Tooltip />
                        <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={3} />
                      </LineChart>
                    </ResponsiveContainer>
                  </Panel>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function Card({ title, value, onClick }: { title: string; value: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white/10 border border-white/20 rounded-xl p-4 ${onClick ? "hover:bg-white/15 transition-colors" : ""}`}
    >
      <p className="text-white/60 text-sm">{title}</p>
      <p className="text-white text-2xl font-bold mt-2">{value}</p>
    </button>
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

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { apiUrl } from "@/lib/api-client"

export default function BrandLoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [brandName, setBrandName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const endpoint = mode === "login" ? "/api/brand/auth/login" : "/api/brand/auth/register"
      const payload = mode === "login" ? { email, password } : { brand_name: brandName, email, password }

      const response = await axios.post(apiUrl(endpoint), payload)
      const token = response.data?.token
      if (!token) throw new Error("Token not returned")

      localStorage.setItem("auth_token", token)
      router.push("/brand-dashboard")
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || "Authentication failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 pb-16 px-4">
          <div className="max-w-md mx-auto bg-white/10 border border-white/20 rounded-xl p-6">
            <h1 className="text-2xl font-bold text-white mb-2">Brand Access</h1>
            <p className="text-white/70 mb-6">Sign in as a brand to open the analytics dashboard.</p>

            <div className="flex gap-2 mb-4">
              <button onClick={() => setMode("login")} className={`px-3 py-2 rounded ${mode === "login" ? "bg-primary text-white" : "bg-white/10 text-white/70"}`}>
                Login
              </button>
              <button onClick={() => setMode("register")} className={`px-3 py-2 rounded ${mode === "register" ? "bg-primary text-white" : "bg-white/10 text-white/70"}`}>
                Register
              </button>
            </div>

            <form onSubmit={submit} className="space-y-3">
              {mode === "register" && (
                <input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Brand name"
                  className="w-full p-3 rounded bg-white/10 border border-white/20 text-white"
                  required
                />
              )}
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="Brand email"
                className="w-full p-3 rounded bg-white/10 border border-white/20 text-white"
                required
              />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Password"
                className="w-full p-3 rounded bg-white/10 border border-white/20 text-white"
                required
              />

              {error && <div className="text-red-300 text-sm">{error}</div>}

              <button disabled={loading} className="w-full p-3 rounded bg-primary text-white font-semibold">
                {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}

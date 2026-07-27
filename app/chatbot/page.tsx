"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useRef, useEffect } from "react"
import { Send, Trash2, ShoppingBag, DollarSign, Sparkles, Shirt, ExternalLink } from "lucide-react"
import { API_BASE_URL, apiUrl, imageUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

interface Message {
  id: string
  text?: string
  content?: any
  sender: "user" | "bot"
  timestamp: Date
  type?: "text" | "products" | "occasion" | "outfit"
}

type AgentType = "recommendation" | "budget" | "occasion" | "outfit"

interface AgentConfig {
  id: AgentType
  name: string
  icon: React.ReactNode
  color: string
  endpoint: string
  description: string
}

function getBrandBadgeClasses(storeName: string | undefined): string {
  const normalized = (storeName || "").toLowerCase()
  if (normalized.includes("lama")) {
    return "bg-amber-500/25 text-amber-200 border border-amber-400/40"
  }
  if (normalized.includes("outfitter")) {
    return "bg-cyan-500/25 text-cyan-200 border border-cyan-400/40"
  }
  if (normalized.includes("breakout")) {
    return "bg-pink-500/25 text-pink-200 border border-pink-400/40"
  }
  return "bg-primary/20 text-primary border border-primary/40"
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hi! I'm your FitLens AI style advisor. Choose an agent below to get started!",
      sender: "bot",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<AgentType>("recommendation")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const agents: AgentConfig[] = [
    {
      id: "recommendation",
      name: "Fashion Recommendations",
      icon: <ShoppingBag className="w-5 h-5" />,
      color: "from-pink-500 to-rose-500",
      endpoint: apiUrl("/api/recommend"),
      description: "Find similar fashion items based on your query",
    },
    {
      id: "budget",
      name: "Budget Advisor",
      icon: <DollarSign className="w-5 h-5" />,
      color: "from-green-500 to-emerald-500",
      endpoint: apiUrl("/api/budget"),
      description: "Find outfits within your budget",
    },
    {
      id: "occasion",
      name: "Event Suggestions",
      icon: <Sparkles className="w-5 h-5" />,
      color: "from-purple-500 to-violet-500",
      endpoint: apiUrl("/api/occasion"),
      description: "Get styling advice for special occasions",
    },
    {
      id: "outfit",
      name: "Outfit Builder",
      icon: <Shirt className="w-5 h-5" />,
      color: "from-blue-500 to-cyan-500",
      endpoint: apiUrl("/api/outfit"),
      description: "Build complete outfits step by step",
    },
  ]

  const currentAgent = agents.find((a) => a.id === selectedAgent)!

  const quickSuggestions: Record<AgentType, { text: string; query: string }[]> = {
    recommendation: [
      { text: "👗 Summer dress", query: "summer dress" },
      { text: "👔 Formal shirt", query: "formal shirt" },
      { text: "👠 Comfortable shoes", query: "comfortable shoes" },
    ],
    budget: [
      { text: "💰 Outfits under 3000 PKR", query: "Find outfits under 3000" },
      { text: "💰 Casual under 2000 PKR", query: "Find casual outfits under 2000" },
      { text: "💰 Formal under 5000 PKR", query: "Find formal outfits under 5000" },
    ],
    occasion: [
      { text: "💒 Wedding outfit ideas", query: "wedding outfit" },
      { text: "🎉 Party dress suggestions", query: "party dress" },
      { text: "👔 Office meeting outfit", query: "office meeting outfit" },
    ],
    outfit: [
      { text: "👗 Casual summer outfit", query: "casual summer outfit for women" },
      { text: "🏢 Professional work outfit", query: "professional work outfit" },
      { text: "💃 Date night outfit", query: "date night outfit for women" },
    ],
  }



  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      // Build request payload based on agent type
      let payload: any = { query: text }

      if (selectedAgent === "budget") {
        payload = {
          query: text,
          max_price: 5000,
          min_price: 0,
          top_k: 5,
        }
      } else if (selectedAgent === "recommendation") {
        payload = { query: text, top_k: 3 }
      } else if (selectedAgent === "occasion") {
        payload = { query: text, event_type: null }
      } else if (selectedAgent === "outfit") {
        payload = { query: text }
      }

      const response = await fetch(currentAgent.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()

      await logBehavior({
        action_type: "chatbot",
        category: selectedAgent,
      })

      // Debug log
      console.log("API Response:", data)
      console.log("Selected Agent:", selectedAgent)

      // Create message based on agent type
      let botMessage: Message

      if ((selectedAgent === "recommendation" || selectedAgent === "budget") && data.items) {
        // Show items as product cards
        botMessage = {
          id: (Date.now() + 1).toString(),
          type: "products",
          content: {
            items: data.items.slice(0, 3), // Show only first 3 items
            agent: selectedAgent,
            stats: data.price_stats,
            total: data.items.length,
          },
          sender: "bot",
          timestamp: new Date(),
        }
      } else if (selectedAgent === "occasion") {
        console.log("Occasion data:", data)
        // Unwrap the advice from the response
        const occasionData = data.advice || data
        botMessage = {
          id: (Date.now() + 1).toString(),
          type: "occasion",
          content: occasionData,
          sender: "bot",
          timestamp: new Date(),
        }
      } else if (selectedAgent === "outfit") {
        // Unwrap outfit data
        const outfitData = data.outfit || data
        botMessage = {
          id: (Date.now() + 1).toString(),
          type: "outfit",
          content: outfitData,
          sender: "bot",
          timestamp: new Date(),
        }
      } else {
        botMessage = {
          id: (Date.now() + 1).toString(),
          text: JSON.stringify(data, null, 2),
          type: "text",
          sender: "bot",
          timestamp: new Date(),
        }
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      console.error("Error:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Sorry, I encountered an error. Make sure the API is running at ${API_BASE_URL}`,
        sender: "bot",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setMessages([
      {
        id: "1",
        text: "Hi! I'm your FitLens AI style advisor. How can I help you today?",
        sender: "bot",
        timestamp: new Date(),
      },
    ])
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-4xl mx-auto h-[calc(100vh-220px)] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl md:text-4xl font-bold text-white">AI Style Advisor</h1>
              <button
                onClick={handleClear}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 text-sm transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            </div>

            {/* Agent Selector */}
            <div className="mb-6">
              <p className="text-sm text-white/70 mb-3 uppercase tracking-wide">Choose an agent:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {agents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => {
                      setSelectedAgent(agent.id)
                      setMessages([
                        {
                          id: "1",
                          text: `Great! I'm now using ${agent.name}. ${agent.description}. What would you like to know?`,
                          sender: "bot",
                          timestamp: new Date(),
                        },
                      ])
                    }}
                    className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                      selectedAgent === agent.id
                        ? `bg-gradient-to-r ${agent.color} border-white/40 text-white shadow-lg`
                        : "bg-primary/10 border-primary/30 text-white/70 hover:border-primary/60"
                    }`}
                  >
                    <span>{agent.icon}</span>
                    <span className="text-xs md:text-sm font-semibold hidden md:inline">{agent.name}</span>
                    <span className="text-xs md:hidden">{agent.name.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Container */}
            <div className="flex-1 flex flex-col bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/30 rounded-2xl overflow-hidden">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {/* User Message */}
                    {message.sender === "user" ? (
                      <div className="max-w-xs lg:max-w-md">
                        <div className="bg-primary text-white px-4 py-3 rounded-2xl">
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs opacity-60 mt-1">
                            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="max-w-2xl w-full">
                        {/* Product Cards */}
                        {message.type === "products" && (
                          <div className="space-y-3">
                            <p className="text-sm text-white/70">
                              Found {message.content.total} items • Showing top 3:
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {message.content.items.map((item: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/40 rounded-lg overflow-hidden hover:border-primary/60 hover:shadow-lg transition-all group cursor-pointer"
                                  onClick={() => {
                                    logBehavior({
                                      action_type: "click",
                                      item_id: item._id || item.id,
                                      brand_name: item.store_name,
                                      category: item.category,
                                      color: item.color,
                                      price: Number(item.price) || undefined,
                                    })
                                    if (item.url) {
                                      window.open(item.url, "_blank")
                                    }
                                  }}
                                >
                                  {/* Image Container */}
                                  <div className="h-40 bg-secondary/30 flex items-center justify-center overflow-hidden group-hover:bg-secondary/50 transition-colors relative">
                                    <img
                                      src={imageUrl(`/images/${item._id || item.id}`)}
                                      alt={item.dress_name}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      onError={(e) => {
                                        ;(e.target as HTMLImageElement).style.display = "none"
                                      }}
                                    />
                                    {/* Fallback icon if image fails */}
                                    <ShoppingBag className="w-8 h-8 text-primary/50 group-hover:text-primary/80 transition-colors absolute" />
                                  </div>

                                  {/* Content */}
                                  <div className="p-4">
                                    <h3 className="font-semibold text-white text-sm line-clamp-2 mb-2">
                                      {item.dress_name}
                                    </h3>
                                    <div className="space-y-1 mb-3">
                                      <p className="text-xs text-white/70">
                                        Color: <span className="text-primary">{item.color}</span>
                                      </p>
                                      {item.store_name && (
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs text-white/70">Store:</span>
                                          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${getBrandBadgeClasses(item.store_name)}`}>
                                            {item.store_name}
                                          </span>
                                        </div>
                                      )}
                                      <p className="text-lg font-bold text-primary">
                                        {item.price} <span className="text-xs text-white/60">PKR</span>
                                      </p>
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        logBehavior({
                                          action_type: "click",
                                          item_id: item._id || item.id,
                                          brand_name: item.store_name,
                                          category: item.category,
                                          color: item.color,
                                          price: Number(item.price) || undefined,
                                        })
                                        if (item.url) {
                                          window.open(item.url, "_blank")
                                        }
                                      }}
                                      className="w-full bg-primary/20 hover:bg-primary/40 text-primary text-xs py-2 rounded transition-colors font-semibold flex items-center justify-center gap-1"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      View Item
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            {message.content.stats && (
                              <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 mt-3">
                                <p className="text-xs text-white/70">
                                  Price range: <span className="text-primary font-semibold">{message.content.stats.lowest} - {message.content.stats.highest} PKR</span>
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Occasion Card */}
                        {message.type === "occasion" && (
                          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/40 rounded-lg p-6 space-y-4">
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                🎉 {message.content.event || "Event Styling"}
                              </h3>
                              {message.content.formality && (
                                <p className="text-xs text-purple-300">{message.content.formality}</p>
                              )}
                            </div>

                            {message.content.outfit && (
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">👕 Upper</p>
                                  <p className="text-white text-sm">{message.content.outfit.upper}</p>
                                </div>
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">👖 Lower</p>
                                  <p className="text-white text-sm">{message.content.outfit.lower}</p>
                                </div>
                                {(message.content.outfit.outerwear || message.content.outfit.outer_layer) && (
                                  <div className="bg-white/10 rounded p-3">
                                    <p className="text-xs text-white/60 font-semibold mb-1">🧥 Outerwear</p>
                                    <p className="text-white text-sm">{message.content.outfit.outerwear || message.content.outfit.outer_layer}</p>
                                  </div>
                                )}
                                {message.content.footwear && (
                                  <div className="bg-white/10 rounded p-3">
                                    <p className="text-xs text-white/60 font-semibold mb-1">👠 Footwear</p>
                                    <p className="text-white text-sm">{message.content.footwear}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {message.content.colors && (
                              <div className="space-y-2">
                                {message.content.colors.recommended && (
                                  <div className="bg-green-500/20 border border-green-500/40 rounded p-3">
                                    <p className="text-xs text-green-300 font-semibold mb-1">✅ Recommended Colors</p>
                                    <p className="text-white text-sm">{message.content.colors.recommended}</p>
                                  </div>
                                )}
                                {message.content.colors.avoid && (
                                  <div className="bg-red-500/20 border border-red-500/40 rounded p-3">
                                    <p className="text-xs text-red-300 font-semibold mb-1">❌ Colors to Avoid</p>
                                    <p className="text-white text-sm">{message.content.colors.avoid}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {message.content.accessories && (
                              <div className="bg-white/10 rounded p-3">
                                <p className="text-xs text-white/60 font-semibold mb-1">✨ Accessories</p>
                                <p className="text-white text-sm">
                                  {Array.isArray(message.content.accessories)
                                    ? message.content.accessories.join(", ")
                                    : message.content.accessories}
                                </p>
                              </div>
                            )}

                            {message.content.styling_tip && (
                              <div className="bg-primary/20 border border-primary/40 rounded p-3">
                                <p className="text-xs text-primary font-semibold mb-1">💡 Pro Tip</p>
                                <p className="text-white text-sm">{message.content.styling_tip}</p>
                              </div>
                            )}

                            {message.content.avoid && (
                              <div className="bg-yellow-500/20 border border-yellow-500/40 rounded p-3">
                                <p className="text-xs text-yellow-300 font-semibold mb-1">⚠️ Things to Avoid</p>
                                <p className="text-white text-sm">{message.content.avoid}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Outfit Card */}
                        {message.type === "outfit" && (
                          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/40 rounded-lg p-6 space-y-4">
                            <div>
                              <h3 className="text-xl font-bold text-white">
                                👗 {message.content.occasion}
                              </h3>
                              {message.content.formality && (
                                <p className="text-xs text-blue-300">{message.content.formality}</p>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              {message.content.upper && (
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">👕 Upper</p>
                                  <p className="text-white text-sm">{message.content.upper}</p>
                                </div>
                              )}
                              {message.content.lower && (
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">👖 Lower</p>
                                  <p className="text-white text-sm">{message.content.lower}</p>
                                </div>
                              )}
                              {(message.content.outer_layer || message.content.outer) && (
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">🧥 Outer</p>
                                  <p className="text-white text-sm">{message.content.outer_layer || message.content.outer}</p>
                                </div>
                              )}
                              {message.content.footwear && (
                                <div className="bg-white/10 rounded p-3">
                                  <p className="text-xs text-white/60 font-semibold mb-1">👠 Footwear</p>
                                  <p className="text-white text-sm">{message.content.footwear}</p>
                                </div>
                              )}
                            </div>
                            {message.content.accessories && (
                              <div className="bg-white/10 rounded p-3">
                                <p className="text-xs text-white/60 font-semibold mb-1">✨ Accessories</p>
                                <p className="text-white text-sm">
                                  {Array.isArray(message.content.accessories)
                                    ? message.content.accessories.join(", ")
                                    : message.content.accessories}
                                </p>
                              </div>
                            )}
                            {message.content.styling_tip && (
                              <div className="bg-primary/20 border border-primary/40 rounded p-3">
                                <p className="text-xs text-primary font-semibold mb-1">💡 Pro Tip</p>
                                <p className="text-white text-sm">{message.content.styling_tip}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Text Message */}
                        {message.type === "text" && (
                          <div className="bg-secondary/30 text-white/90 border border-primary/30 px-4 py-3 rounded-2xl">
                            <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                            <p className="text-xs opacity-60 mt-1">
                              {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        )}

                        {/* Default Text Message (when type is undefined) */}
                        {!message.type && (
                          <div className="bg-secondary/30 text-white/90 border border-primary/30 px-4 py-3 rounded-2xl">
                            <p className="text-sm">{message.text}</p>
                            <p className="text-xs opacity-60 mt-1">
                              {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary/30 border border-primary/30 px-4 py-3 rounded-2xl">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <div
                          className="w-2 h-2 bg-primary rounded-full animate-pulse"
                          style={{ animationDelay: "0.2s" }}
                        />
                        <div
                          className="w-2 h-2 bg-primary rounded-full animate-pulse"
                          style={{ animationDelay: "0.4s" }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies (when starting) */}
              {messages.length === 1 && (
                <div className="px-6 pb-4 space-y-2">
                  <p className="text-xs text-white/60 uppercase tracking-wide">Quick suggestions</p>
                  <div className="grid grid-cols-1 gap-2">
                    {quickSuggestions[selectedAgent].map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(suggestion.query)}
                        className="text-left px-3 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg text-white text-sm transition-colors"
                      >
                        {suggestion.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="border-t border-primary/20 p-4 bg-background/50 backdrop-blur-sm">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage(input)}
                    placeholder="Ask me anything about fashion..."
                    className="flex-1 px-4 py-3 bg-secondary/20 border border-primary/30 rounded-lg text-white placeholder:text-white/50 focus:outline-none focus:border-primary/60 transition-colors"
                  />
                  <button
                    onClick={() => handleSendMessage(input)}
                    disabled={isLoading || !input.trim()}
                    className="px-4 py-3 bg-primary hover:bg-primary/80 disabled:bg-primary/50 rounded-lg text-white transition-colors flex items-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

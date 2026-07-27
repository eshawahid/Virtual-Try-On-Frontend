"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useEffect } from "react"
import { Heart, Trash2, Eye, Download } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { apiUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

interface FavoriteItem {
  id: number
  image: string
  timestamp: string
  type: string
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [selectedImage, setSelectedImage] = useState<FavoriteItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      const response = await fetch(apiUrl("/api/favorites"))
      const data = await response.json()
      
      if (data.success) {
        setFavorites(data.favorites)
      }
    } catch (err) {
      console.error("Failed to fetch favorites:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteFavorite = async (id: number) => {
    try {
      const response = await fetch(apiUrl(`/api/favorites/${id}`), {
        method: "DELETE"
      })
      
      const data = await response.json()
      
      if (data.success) {
        setFavorites(favorites.filter(f => f.id !== id))
        if (selectedImage?.id === id) {
          setSelectedImage(null)
        }
      }
    } catch (err) {
      console.error("Failed to delete favorite:", err)
    }
  }

  const downloadImage = (image: string, id: number) => {
    logBehavior({
      action_type: "save",
      item_id: String(id),
      category: "favorites-download",
    })
    const link = document.createElement('a')
    link.href = image
    link.download = `favorite-${id}-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "virtual-tryon":
        return "Virtual Try-On"
      case "color-tryon":
        return "Color Try-On"
      case "video-tryon":
        return "Video Try-On"
      case "hair-tryon":
        return "Hair Try-On"
      default:
        return "Try-On"
    }
  }

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "virtual-tryon":
        return "bg-blue-500/30 text-blue-300"
      case "color-tryon":
        return "bg-purple-500/30 text-purple-300"
      case "video-tryon":
        return "bg-orange-500/30 text-orange-300"
      case "hair-tryon":
        return "bg-pink-500/30 text-pink-300"
      default:
        return "bg-primary/30 text-primary"
    }
  }

  const filteredFavorites = activeTab === "all" 
    ? favorites 
    : favorites.filter(f => f.type === activeTab)

  const tabs = [
    { id: "all", label: "All", count: favorites.length },
    { id: "virtual-tryon", label: "Virtual Try-On", count: favorites.filter(f => f.type === "virtual-tryon").length },
    { id: "color-tryon", label: "Color Try-On", count: favorites.filter(f => f.type === "color-tryon").length },
    { id: "video-tryon", label: "Video Try-On", count: favorites.filter(f => f.type === "video-tryon").length },
    { id: "hair-tryon", label: "Hair Try-On", count: favorites.filter(f => f.type === "hair-tryon").length },
  ]

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-12">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent mb-4">
                My Favorites
              </h1>
              <p className="text-white/60">
                {isLoading ? "Loading..." : `${filteredFavorites.length} saved try-on ${filteredFavorites.length === 1 ? 'image' : 'images'}`}
              </p>
            </div>

            {/* Tabs */}
            <div className="mb-8 flex gap-2 overflow-x-auto pb-4 border-b border-white/10">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id)
                    logBehavior({
                      action_type: "filter",
                      category: tab.id,
                    })
                  }}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white"
                      : "bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            {/* Grid */}
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                  <p className="text-white/60">Loading favorites...</p>
                </div>
              </div>
            ) : filteredFavorites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredFavorites.map((item) => (
                  <Card
                    key={item.id}
                    className="overflow-hidden bg-white/5 backdrop-blur-md border-white/10 hover:border-white/30 transition-all group"
                  >
                    {/* Image Preview */}
                    <div 
                      className="aspect-square bg-gradient-to-br from-primary/20 to-accent/20 relative overflow-hidden cursor-pointer"
                      onClick={() => {
                        setSelectedImage(item)
                        logBehavior({
                          action_type: "click",
                          item_id: String(item.id),
                          category: item.type,
                        })
                      }}
                    >
                      <img
                        src={item.image}
                        alt="Favorite"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-black/50 flex items-center justify-center transition-opacity">
                        <Eye className="w-8 h-8 text-white" />
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4 space-y-3">
                      <div>
                        <p className="text-sm text-white/50">
                          {new Date(item.timestamp).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>

                      {/* Badge */}
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTypeBadgeColor(item.type)}`}>
                          {getTypeLabel(item.type)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => downloadImage(item.image, item.id)}
                          className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary"
                          size="sm"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button
                          onClick={() => deleteFavorite(item.id)}
                          variant="outline"
                          className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                          size="sm"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">💝</div>
                <h3 className="text-2xl font-bold text-white mb-2">No favorites yet</h3>
                <p className="text-white/60 mb-6">
                  Try on some outfits and save your favorites to see them here
                </p>
                <Button
                  onClick={() => window.location.href = "/try-on"}
                  className="bg-gradient-to-r from-pink-500 to-purple-500"
                >
                  Start Try-On
                </Button>
              </div>
            )}
          </div>
        </main>

        {/* Full Size Preview Modal */}
        {selectedImage && (
          <div 
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl w-full">
              <img
                src={selectedImage.image}
                alt="Preview"
                className="w-full h-auto rounded-lg"
                onClick={(e) => e.stopPropagation()}
              />
              <Button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 bg-white/10 backdrop-blur-md"
                size="icon"
              >
                ✕
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

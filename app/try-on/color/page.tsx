"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useEffect } from "react"
import { ArrowLeft, Palette, RefreshCw, Download, Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { apiUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

interface FavoriteImage {
  id: number
  image: string
  timestamp: string
  type: string
}

interface DemoImage {
  id: string
  src: string
  name: string
}

const colors = [
  { name: "Red", hex: "#EF4444", value: "red" },
  { name: "Blue", hex: "#3B82F6", value: "blue" },
  { name: "Green", hex: "#10B981", value: "green" },
  { name: "Yellow", hex: "#F59E0B", value: "yellow" },
  { name: "Purple", hex: "#A855F7", value: "purple" },
  { name: "Pink", hex: "#EC4899", value: "pink" },
  { name: "Orange", hex: "#F97316", value: "orange" },
  { name: "Cyan", hex: "#06B6D4", value: "cyan" },
  { name: "Black", hex: "#000000", value: "black" },
  { name: "White", hex: "#FFFFFF", value: "white" },
  { name: "Gray", hex: "#6B7280", value: "gray" },
  { name: "Brown", hex: "#92400E", value: "brown" },
]

export default function ColorTryOnPage() {
  const router = useRouter()
  const [favorites, setFavorites] = useState<FavoriteImage[]>([])
  const [demoImages, setDemoImages] = useState<DemoImage[]>([])
  const [selectedImage, setSelectedImage] = useState<FavoriteImage | null>(null)
  const [selectedPart, setSelectedPart] = useState<"upper" | "lower" | "full" | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [showDemos, setShowDemos] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    fetchFavorites()
    loadDemoImages()
  }, [])

  const fetchFavorites = async () => {
    try {
      const response = await fetch(apiUrl("/api/favorites"))
      const data = await response.json()
      if (data.success) {
        // Filter to only show virtual-tryon and color-tryon (clothing related)
        // Exclude hair-tryon and video-tryon
        const filteredFavorites = data.favorites.filter((fav: FavoriteImage) => 
          fav.type === "virtual-tryon" || fav.type === "color-tryon"
        )
        setFavorites(filteredFavorites)
        if (filteredFavorites.length > 0) {
          setShowDemos(false)
        }
      }
    } catch (err) {
      console.error("Failed to fetch favorites:", err)
    }
  }

  const loadDemoImages = async () => {
    try {
      const demoFiles = [
        { id: "1", src: "/color_tryon/cloth.png", name: "Cloth" },
        { id: "2", src: "/color_tryon/person1.png", name: "Person 1" },
        { id: "3", src: "/color_tryon/person2.png", name: "Person 2" },
        { id: "4", src: "/color_tryon/person3.png", name: "Person 3" },
        { id: "5", src: "/color_tryon/person5.png", name: "Person 5" },
      ]
      setDemoImages(demoFiles)
    } catch (err) {
      console.error("Failed to load demo images:", err)
    }
  }

  const selectDemoImage = (demo: DemoImage) => {
    const favImage: FavoriteImage = {
      id: parseInt(demo.id),
      image: demo.src,
      timestamp: new Date().toISOString(),
      type: "demo"
    }
    setSelectedImage(favImage)
  }

  const handleColorChange = async () => {
    if (!selectedImage || !selectedPart || !selectedColor) {
      setError("Please select an image, body part, and color")
      return
    }

    setIsProcessing(true)
    setError(null)
    setResultImage(null)
    setJobId(null)

    try {
      // Extract base64 from data URL or use as-is if it's a path
      let base64Image = selectedImage.image
      
      // If it's a data URL, extract the base64 part
      if (base64Image.includes(',')) {
        base64Image = base64Image.split(',')[1]
      } else if (!base64Image.startsWith('data:')) {
        // If it's a file path (like /color_tryon/...), fetch and convert to base64
        try {
          const response = await fetch(selectedImage.image)
          const blob = await response.blob()
          const reader = new FileReader()
          base64Image = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const result = reader.result as string
              resolve(result.split(',')[1])
            }
            reader.onerror = reject
            reader.readAsDataURL(blob)
          })
        } catch (fetchErr) {
          setError("Failed to load image for processing")
          setIsProcessing(false)
          return
        }
      }
      
      // Generate very detailed prompt to maintain structure and only change color
      const colorMap: { [key: string]: string } = {
        "red": "bright red",
        "blue": "bright blue",
        "green": "bright green",
        "yellow": "bright yellow",
        "purple": "bright purple",
        "pink": "bright pink",
        "orange": "bright orange",
        "cyan": "bright cyan",
        "black": "deep black",
        "white": "pure white",
        "gray": "gray",
        "brown": "brown"
      }
      
      const colorDesc = colorMap[selectedColor] || selectedColor
      const partDesc = selectedPart === "full" ? "entire dress" : selectedPart === "upper" ? "upper body, dress top" : "lower body, dress bottom"
      
      // Very specific prompt to change color while preserving structure
      const prompt = selectedPart === "full" 
        ? `recolor the entire ${colorDesc} dress, keep exact same shape and design, elegant dress, high quality, detailed, photorealistic`
        : `recolor the ${partDesc} to ${colorDesc}, keep exact same shape and design, elegant dress, high quality, detailed, photorealistic`

      // Submit color change job
      const response = await fetch(apiUrl("/api/color-tryon"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image_base64: base64Image,
          prompt: prompt,
          strength: 0.3,
          num_inference_steps: 25,
          guidance_scale: 8.0
        })
      })

      const data = await response.json()

      if (data.success && data.job_id) {
        setJobId(data.job_id)
        pollJobStatus(data.job_id)
      } else {
        setError(data.error || "Failed to submit color change request")
        setIsProcessing(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process")
      setIsProcessing(false)
    }
  }

  const pollJobStatus = async (jobId: string) => {
    const maxAttempts = 60 // 2 minutes max
    let attempts = 0

    const checkStatus = async () => {
      try {
        const response = await fetch(apiUrl(`/api/color-tryon/status/${jobId}`))
        const data = await response.json()

        if (data.status === "COMPLETED") {
          setResultImage(`data:image/png;base64,${data.image_base64}`)
          await logBehavior({
            action_type: "try_on",
            category: "color-tryon",
            color: selectedColor || undefined,
          })
          setIsProcessing(false)
        } else if (data.status === "FAILED") {
          setError(data.error || "Color change failed")
          setIsProcessing(false)
        } else {
          attempts++
          if (attempts < maxAttempts) {
            setTimeout(checkStatus, 2000)
          } else {
            setError("Processing timed out. Please try again.")
            setIsProcessing(false)
          }
        }
      } catch (err) {
        setError("Failed to check status")
        setIsProcessing(false)
      }
    }

    checkStatus()
  }

  const saveToFavorites = async () => {
    if (!resultImage) {
      setError("No result image to save")
      return
    }

    setIsSaving(true)
    setSaveSuccess(false)

    try {
      const response = await fetch(apiUrl("/api/favorites/save"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: resultImage,
          timestamp: new Date().toISOString(),
          type: "color-tryon"
        })
      })

      const data = await response.json()

      if (data.success) {
        await logBehavior({
          action_type: "save",
          category: "color-tryon",
          color: selectedColor || undefined,
        })
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
      } else {
        setError(data.error || "Failed to save image")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <GalaxyBackground />
      <Navbar />
      
      <main className="relative z-10 container mx-auto px-4 pt-24 pb-16">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.push("/try-on-select")}
              className="bg-white/10 border-white/20 hover:bg-white/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Color Try-On
              </h1>
              <p className="text-gray-400 mt-2">Change the color of your saved try-on images</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left: Image Selection */}
            <div className="space-y-6">
              <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Palette className="w-5 h-5 text-purple-400" />
                  Select Image
                </h2>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs text-gray-400">Clothing try-ons only (Virtual & Color)</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={fetchFavorites}
                  >
                    Refresh
                  </Button>
                </div>

                {/* Tabs for Favorites and Demo - Always Visible */}
                <div className="flex gap-2 mb-4 border-b border-white/10">
                  <button
                    onClick={() => {
                      setShowDemos(true)
                      logBehavior({ action_type: "filter", category: "demo-images" })
                    }}
                    className={`pb-2 px-3 text-sm font-medium transition-colors ${
                      showDemos ? "text-purple-400 border-b-2 border-purple-400" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Demo Images
                  </button>
                  <button
                    onClick={() => {
                      setShowDemos(false)
                      logBehavior({ action_type: "filter", category: "my-favorites" })
                    }}
                    className={`pb-2 px-3 text-sm font-medium transition-colors ${
                      !showDemos ? "text-purple-400 border-b-2 border-purple-400" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    My Favorites {favorites.length > 0 && `(${favorites.length})`}
                  </button>
                </div>
                
                {showDemos && demoImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto">
                    {demoImages.map((demo) => (
                      <div
                        key={demo.id}
                        onClick={() => {
                          selectDemoImage(demo)
                          logBehavior({ action_type: "click", item_id: demo.id, category: "demo-image" })
                        }}
                        className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-all group ${
                          selectedImage?.id === parseInt(demo.id)
                            ? "border-purple-500 shadow-lg shadow-purple-500/50"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <div className="relative w-full h-32 overflow-hidden">
                          <img
                            src={demo.src}
                            alt={demo.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-2">
                            <span className="text-white text-xs font-semibold">{demo.name}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : favorites.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <p>No saved try-on images</p>
                    <Button
                      className="mt-4"
                      onClick={() => router.push("/try-on")}
                    >
                      Go to Try-On
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto">
                    {favorites.map((fav) => (
                      <div
                        key={fav.id}
                        onClick={() => {
                          setSelectedImage(fav)
                          logBehavior({ action_type: "click", item_id: String(fav.id), category: "favorite-image" })
                        }}
                        className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage?.id === fav.id
                            ? "border-purple-500 shadow-lg shadow-purple-500/50"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <img
                          src={fav.image}
                          alt="Saved try-on"
                          className="w-full h-32 object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {selectedImage && (
                <>
                  {/* Body Part Selection */}
                  <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
                    <h2 className="text-xl font-semibold mb-4">Select Body Part</h2>
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          setSelectedPart("full")
                          logBehavior({ action_type: "filter", category: "full" })
                        }}
                        className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                          selectedPart === "full"
                            ? "bg-gradient-to-r from-purple-500 to-pink-500"
                            : "bg-white/10 hover:bg-white/20"
                        }`}
                      >
                        Full Dress
                      </button>
                      <button
                        onClick={() => {
                          setSelectedPart("upper")
                          logBehavior({ action_type: "filter", category: "upper" })
                        }}
                        className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                          selectedPart === "upper"
                            ? "bg-gradient-to-r from-purple-500 to-pink-500"
                            : "bg-white/10 hover:bg-white/20"
                        }`}
                      >
                        Upper Part (Shirt, Top)
                      </button>
                      <button
                        onClick={() => {
                          setSelectedPart("lower")
                          logBehavior({ action_type: "filter", category: "lower" })
                        }}
                        className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                          selectedPart === "lower"
                            ? "bg-gradient-to-r from-purple-500 to-pink-500"
                            : "bg-white/10 hover:bg-white/20"
                        }`}
                      >
                        Lower Part (Pants, Skirt)
                      </button>
                    </div>
                  </Card>

                  {/* Color Palette */}
                  <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
                    <h2 className="text-xl font-semibold mb-4">Choose Color</h2>
                    <div className="grid grid-cols-4 gap-3">
                      {colors.map((color) => (
                        <button
                          key={color.value}
                          onClick={() => {
                            setSelectedColor(color.value)
                            logBehavior({ action_type: "filter", color: color.value, category: "color" })
                          }}
                          className={`aspect-square rounded-lg transition-all ${
                            selectedColor === color.value
                              ? "ring-4 ring-white scale-110"
                              : "hover:scale-105"
                          }`}
                          style={{ 
                            backgroundColor: color.hex,
                            border: color.value === 'white' ? '2px solid #333' : 'none'
                          }}
                          title={color.name}
                        />
                      ))}
                    </div>
                    {selectedColor && (
                      <p className="text-center mt-4 text-sm text-gray-400">
                        Selected: <span className="text-white capitalize">{selectedColor}</span>
                      </p>
                    )}
                  </Card>

                  {/* Error Display */}
                  {error && (
                    <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                      {error}
                    </div>
                  )}

                  {/* Apply Button */}
                  <Button
                    onClick={handleColorChange}
                    disabled={!selectedPart || !selectedColor || isProcessing}
                    className="w-full py-6 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Palette className="w-5 h-5 mr-2" />
                        Apply Color Change
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>

            {/* Right: Comparison View */}
            <div className="lg:col-span-2">
              <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10 h-full">
                <h2 className="text-xl font-semibold mb-6">Preview</h2>
                
                {!selectedImage ? (
                  <div className="flex items-center justify-center h-[600px] text-gray-400">
                    <div className="text-center space-y-4">
                      <Palette className="w-16 h-16 mx-auto opacity-50" />
                      <p>Select an image to start</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Original Image */}
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-center text-gray-300">Original</h3>
                      <div className="aspect-square rounded-lg overflow-hidden border border-white/20">
                        <img
                          src={selectedImage.image}
                          alt="Original"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Result Image */}
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-center text-gray-300">Color Changed</h3>
                      <div className="aspect-square rounded-lg overflow-hidden border border-purple-500/50 bg-white/5 flex items-center justify-center">
                        {isProcessing ? (
                          <div className="text-center space-y-4">
                            <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
                            <p className="text-sm text-gray-400">Changing color...</p>
                            <p className="text-xs text-gray-500">This may take 30-60 seconds</p>
                          </div>
                        ) : resultImage ? (
                          <img
                            src={resultImage}
                            alt="Result"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <p className="text-gray-400 text-center px-8">
                            Select body part and color, then click "Apply Color Change"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {resultImage && (
                  <div className="mt-6 flex gap-4 justify-center">
                    <Button
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = resultImage
                        link.download = `color-tryon-${Date.now()}.png`
                        link.click()
                      }}
                      className="bg-gradient-to-r from-blue-500 to-cyan-500"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Result
                    </Button>
                    <Button
                      onClick={saveToFavorites}
                      disabled={isSaving || saveSuccess}
                      className="bg-gradient-to-r from-pink-500 to-rose-500 disabled:opacity-50"
                    >
                      <Heart className={`w-4 h-4 mr-2 ${saveSuccess ? 'fill-current' : ''}`} />
                      {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save to Favorites'}
                    </Button>
                    <Button
                      onClick={() => {
                        setResultImage(null)
                        setSelectedPart(null)
                        setSelectedColor(null)
                      }}
                      variant="outline"
                      className="border-white/20"
                    >
                      Try Another
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

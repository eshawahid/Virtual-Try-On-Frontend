"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useRef } from "react"
import { Upload, Camera, Heart, Save, RefreshCw, Download } from "lucide-react"
import { apiUrl } from "@/lib/api-client"

export default function HairPage() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [selectedHair, setSelectedHair] = useState("straight")
  const [hairColor, setHairColor] = useState("black")
  const [results, setResults] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStatus, setProcessingStatus] = useState("")
  const [isSaving, setIsSaving] = useState<number | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const hairStyles = [
    { id: "straight", name: "Straight", emoji: "💇" },
    { id: "curly", name: "Curly", emoji: "🌀" },
    { id: "wavy", name: "Wavy", emoji: "〰️" },
    { id: "braid", name: "Braided", emoji: "🪢" },
    { id: "short", name: "Short Cut", emoji: "✂️" },
    { id: "bob", name: "Bob", emoji: "👩" },
  ]

  const hairColors = [
  { name: "black", label: "Black", hex: "#1b1b1b" },
  { name: "dark_brown", label: "Dark Brown", hex: "#3b2f2f" },
  { name: "brown", label: "Brown", hex: "#6f4e37" },
  { name: "light_brown", label: "Light Brown", hex: "#a67c52" },
  { name: "blonde", label: "Blonde", hex: "#f2d16b" },
  { name: "ash_blonde", label: "Ash Blonde", hex: "#d6cfc4" },
  { name: "auburn", label: "Auburn", hex: "#7c2d12" },
  { name: "gray", label: "Gray", hex: "#9ca3af" },
];


  const generateHairstyle = async () => {
    if (!uploadedImage) {
      alert("Please upload an image first")
      return
    }

    setIsProcessing(true)
    setProcessingStatus("Generating hairstyle variations...")
    setResults([])

    try {
      // Generate prompt based on user selections
      const prompt = `change hairstyle to ${selectedHair} and color ${hairColor}`
      
      // Get base64 from uploaded image
      const imageBase64 = uploadedImage.split(",")[1]

      // Generate 3 variations
      const jobIds: string[] = []
      
      for (let i = 0; i < 3; i++) {
        setProcessingStatus(`Submitting variation ${i + 1}/3...`)
        
        const response = await fetch(apiUrl("/api/color-tryon"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_base64: imageBase64,
            prompt: prompt,
            strength: 0.3,
            num_inference_steps: 25,
            guidance_scale: 8.0
          })
        })

        const data = await response.json()
        if (data.success && data.job_id) {
          jobIds.push(data.job_id)
        }
      }

      // Poll all jobs
      setProcessingStatus("Processing variations...")
      const generatedResults: string[] = []

      for (let i = 0; i < jobIds.length; i++) {
        const jobId = jobIds[i]
        let completed = false

        while (!completed) {
          await new Promise(resolve => setTimeout(resolve, 2000))
          
          const statusResponse = await fetch(apiUrl(`/api/color-tryon/status/${jobId}`))
          const statusData = await statusResponse.json()

          if (statusData.status === "COMPLETED") {
            generatedResults.push(`data:image/png;base64,${statusData.image_base64}`)
            completed = true
            setProcessingStatus(`Completed ${i + 1}/${jobIds.length} variations`)
          } else if (statusData.status === "FAILED") {
            console.error("Job failed:", statusData.error)
            completed = true
          }
        }
      }

      setResults(generatedResults)
      setProcessingStatus("All variations completed!")

    } catch (error) {
      console.error("Error generating hairstyle:", error)
      alert("Failed to generate hairstyle. Please try again.")
    } finally {
      setIsProcessing(false)
      setProcessingStatus("")
    }
  }

  const saveResultToFavorites = async (result: string, index: number) => {
    setIsSaving(index)
    setSaveSuccess(null)

    try {
      const response = await fetch(apiUrl("/api/favorites/save"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: result,
          timestamp: new Date().toISOString(),
          type: "hair-tryon"
        })
      })

      const data = await response.json()

      if (data.success) {
        setSaveSuccess(index)
        setTimeout(() => setSaveSuccess(null), 2000)
      } else {
        alert(data.error || "Failed to save image")
      }
    } catch (err) {
      alert("Failed to save image")
    } finally {
      setIsSaving(null)
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-12 text-center">Hair Module</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Controls */}
              <div className="lg:col-span-1 space-y-6">
                {/* Upload Section */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Upload Your Photo</h2>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-primary/50 rounded-xl p-8 cursor-pointer hover:border-primary/80 transition-colors text-center space-y-3 bg-primary/5"
                  >
                    <Upload className="w-8 h-8 text-primary mx-auto" />
                    <p className="text-white/80">Click to upload</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    className="hidden"
                  />

                  <button
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                    Capture
                  </button>
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    className="hidden"
                  />
                </div>

                {/* Hair Styles */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Hair Styles</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {hairStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedHair(style.id)}
                        className={`p-4 rounded-lg transition-all text-center space-y-2 ${
                          selectedHair === style.id
                            ? "bg-primary border-2 border-white"
                            : "bg-primary/20 border-2 border-transparent hover:bg-primary/30"
                        }`}
                      >
                        <div className="text-2xl">{style.emoji}</div>
                        <p className="text-xs text-white font-medium">{style.name}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hair Colors */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Hair Color</h2>
                  <div className="grid grid-cols-4 gap-2">
                    {hairColors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setHairColor(color.name)}
                        className={`w-full aspect-square rounded-lg transition-all border-2 ${
                          hairColor === color.name ? "border-white scale-110" : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.label}
                      />
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button 
                    onClick={generateHairstyle}
                    disabled={!uploadedImage || isProcessing}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-lg text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Generate Hairstyle
                      </>
                    )}
                  </button>
                  {processingStatus && (
                    <p className="text-sm text-white/70 text-center">{processingStatus}</p>
                  )}
                </div>
              </div>

              {/* Preview */}
              <div className="lg:col-span-2">
                {results.length > 0 ? (
                  <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-white">Generated Variations</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {results.map((result, idx) => (
                        <div key={idx} className="group relative aspect-square rounded-xl border border-primary/30 overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
                          <img
                            src={result}
                            alt={`Variation ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded text-xs text-white">
                            #{idx + 1}
                          </div>
                          
                          {/* Hover Actions */}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                            <button
                              onClick={() => saveResultToFavorites(result, idx)}
                              disabled={isSaving === idx || saveSuccess === idx}
                              className="flex items-center gap-2 px-4 py-2 bg-pink-500/80 hover:bg-pink-600 disabled:opacity-50 rounded-lg text-white text-sm font-semibold transition-colors"
                            >
                              {isSaving === idx ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  Saving...
                                </>
                              ) : saveSuccess === idx ? (
                                <>
                                  <Heart className="w-4 h-4 fill-current" />
                                  Saved!
                                </>
                              ) : (
                                <>
                                  <Heart className="w-4 h-4" />
                                  Save
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => {
                                const link = document.createElement('a')
                                link.href = result
                                link.download = `hair-tryon-${Date.now()}.png`
                                link.click()
                              }}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-500/80 hover:bg-blue-600 rounded-lg text-white text-sm font-semibold transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              Download
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-square rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden flex items-center justify-center">
                    {uploadedImage ? (
                      <div className="relative w-full h-full">
                        <img
                          src={uploadedImage}
                          alt="Hair Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <p className="text-white text-center px-4">
                            Select a hairstyle and color, then click Generate
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="text-6xl">💇‍♀️</div>
                        <p className="text-white/70">Upload a selfie to try hair styles</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

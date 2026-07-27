"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useRef, useEffect } from "react"
import { Upload, Download, Heart, Shirt, Palette, Video } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { apiUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

type BrandLook = {
  id: string
  label: string
  src: string
  tone: string
}

export default function VideoTryOnPage() {
  const router = useRouter()
  const [capturedFrame, setCapturedFrame] = useState<string | null>(null)
  const [resultVideo, setResultVideo] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [processingStatus, setProcessingStatus] = useState("")
  const [garmentType, setGarmentType] = useState("upper")
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [brandGallery, setBrandGallery] = useState<Record<string, BrandLook[]>>({})
  const [selectedBrand, setSelectedBrand] = useState("")
  const [selectedLookId, setSelectedLookId] = useState<string | null>(null)
  const [isOutfitsLoading, setIsOutfitsLoading] = useState(true)
  const videoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const loadBrandGallery = async () => {
      try {
        const response = await fetch(apiUrl("/api/brands/gallery"))
        const data = await response.json()
        if (!data?.success || !Array.isArray(data?.brands)) return

        const tones = [
          "from-blue-500/30 to-cyan-400/20",
          "from-pink-400/30 to-purple-400/20",
          "from-fuchsia-500/30 to-violet-500/20",
          "from-rose-500/30 to-amber-400/20",
          "from-amber-400/30 to-yellow-300/20",
          "from-orange-400/30 to-amber-300/20",
          "from-lime-400/30 to-emerald-300/20",
        ]

        const mapped: Record<string, BrandLook[]> = {}
        const aliasBySourceBrand: Record<string, string> = {
          Outfitters: "Offrider",
          "Lama Retail": "Llama",
        }

        data.brands.forEach((brand: any, brandIndex: number) => {
          const items = Array.isArray(brand?.items) ? brand.items : []
          const displayBrand = aliasBySourceBrand[brand.name] || brand.name
          mapped[displayBrand] = items.map((item: any, itemIndex: number) => ({
            id: item.id,
            label: item.label || item.id,
            src: apiUrl(item.image_path),
            tone: tones[(brandIndex + itemIndex) % tones.length],
          }))
        })

        const brandKeys = Object.keys(mapped)
        if (brandKeys.length > 0) {
          setBrandGallery(mapped)
          setSelectedBrand(brandKeys[0])
        }
      } catch (err) {
        console.error("Failed to load outfit gallery", err)
      } finally {
        setIsOutfitsLoading(false)
      }
    }

    loadBrandGallery()
  }, [])

  const handleVideoUpload = async (file: File) => {
    try {
      setError(null)
      setProcessingStatus("Capturing frame at 5s...")
      setVideoFile(file)
      
      const frameDataUrl = await (async () => {
        const video = document.createElement("video")
        video.src = URL.createObjectURL(file)
        video.crossOrigin = "anonymous"
        video.muted = true
        video.playsInline = true

        await new Promise<void>((resolve) => {
          video.onloadedmetadata = () => resolve()
        })

        // Prefer 5s mark; fallback to mid-frame if shorter
        const targetTime = Math.min(5, Math.max(0, (video.duration || 0) - 0.2)) || (video.duration / 2)
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked)
            resolve()
          }
          video.addEventListener("seeked", onSeeked)
          video.currentTime = targetTime
        })

        const canvas = document.createElement("canvas")
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext("2d")
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height)

        const url = canvas.toDataURL("image/jpeg", 0.95)
        URL.revokeObjectURL(video.src)
        return url
      })()

      setCapturedFrame(frameDataUrl)
      setProcessingStatus("")
    } catch (err) {
      setError("Failed to process video. Please try again.")
      setProcessingStatus("")
    }
  }

  const handleGenerate = async () => {
    if (!capturedFrame) {
      setError("Please upload a video so we can capture a frame")
      return
    }
    if (!selectedLookId) {
      setError("Please select an outfit from the gallery")
      return
    }

    setIsProcessing(true)
    setError(null)
    setResultVideo(null)
    setProcessingStatus("Preparing your video try-on...")

    try {
      const selectedLook = (brandGallery[selectedBrand] || []).find((look) => look.id === selectedLookId)
      if (!selectedLook) {
        setError("Selected outfit not found")
        setIsProcessing(false)
        return
      }

      // Ensure reference image is base64 (handles data URLs and URLs)
      const getBase64FromImage = async (img: string) => {
        if (img.startsWith("data:")) {
          const parts = img.split(",", 2)
          return parts[1] || img
        }
        if (img.startsWith("http") || img.startsWith("/")) {
          const res = await fetch(img)
          const blob = await res.blob()
          const b64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve((reader.result as string).split(",", 2)[1])
            reader.onerror = reject
            reader.readAsDataURL(blob)
          })
          return b64
        }
        return img
      }

      const referenceB64 = await getBase64FromImage(selectedLook.src)

      const frameB64 = capturedFrame.split(",", 2)[1] || capturedFrame

      const formData = new FormData()
      formData.append("image_frame_base64", frameB64)
      formData.append("reference_image_base64", referenceB64)
      formData.append("garment_type", garmentType)
      const parsedLookId = Number.parseInt(selectedLook.id, 10)
      if (!Number.isNaN(parsedLookId)) {
        formData.append("reference_clothing_id", String(parsedLookId))
      }
      formData.append("original_video_id", videoFile?.name || `upload-${Date.now()}`)

      setProcessingStatus("Generating try-on video...")
      const response = await fetch("/api/video-tryon", {
        method: "POST",
        body: formData
      })

      const data = await response.json()

      if (!data.success || !data.job_id) {
        setError(data.error || "Failed to start generation")
        setIsProcessing(false)
        return
      }

      const jobId = data.job_id

      // Poll for completion
      setProcessingStatus("Processing your video...")
      let completed = false
      let attempts = 0
      const maxAttempts = 60

      while (!completed && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        const statusResponse = await fetch(`/api/video-tryon/status/${jobId}`)
        const statusData = await statusResponse.json()

        if (statusData.status === "COMPLETED") {
          // Extract video URL from response - prioritize S3 URL
          let videoUrl = null
          
          // Try processed_video_url first (already formatted by backend)
          if (statusData.processed_video_url) {
            videoUrl = statusData.processed_video_url
          }
          // Try raw_output.s3_url (direct S3 video URL)
          else if (statusData.raw_output?.s3_url) {
            videoUrl = statusData.raw_output.s3_url
          }
          // Try other possible output structures
          else if (statusData.output?.s3_url) {
            videoUrl = statusData.output.s3_url
          } else if (statusData.output?.video_base64) {
            videoUrl = `data:video/mp4;base64,${statusData.output.video_base64}`
          } else if (statusData.output?.video_url) {
            videoUrl = statusData.output.video_url
          } else if (typeof statusData.output === "string" && statusData.output.startsWith("http")) {
            videoUrl = statusData.output
          }
          
          if (videoUrl) {
            setResultVideo(videoUrl)
            await logBehavior({
              action_type: "try_on",
              category: "video-tryon",
              item_id: selectedLook.id,
            })
            setProcessingStatus("Try-on ready!")
            completed = true
          } else {
            setError(`Unable to extract video URL. Check console for full response.`)
            console.log("Complete status response:", statusData)
            completed = true
          }
        } else if (statusData.status === "FAILED") {
          setError(statusData.error || "Generation failed")
          completed = true
        }

        attempts++
      }

      if (!completed) {
        setError("Generation timed out. Please try again.")
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process. Please try again.")
    } finally {
      setIsProcessing(false)
      setProcessingStatus("")
    }
  }

  const downloadVideo = () => {
    if (!resultVideo) return
    
    const link = document.createElement('a')
    link.href = resultVideo
    link.download = `animation-${Date.now()}.mp4`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const saveToFavorites = async () => {
    if (!resultVideo) {
      setError("No result video to save")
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
          image: resultVideo,
          timestamp: new Date().toISOString(),
          type: "video-tryon"
        })
      })

      const data = await response.json()

      if (data.success) {
        await logBehavior({
          action_type: "save",
          category: "video-tryon",
        })
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
      } else {
        setError(data.error || "Failed to save video")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setIsSaving(false)
    }
  }

  const brandKeys = Object.keys(brandGallery)
  const activeLooks = selectedBrand ? (brandGallery[selectedBrand] || []) : []
  const garmentTypes = [
    { id: "upper", label: "Upper Body" },
    { id: "lower", label: "Lower Body" },
    { id: "dress", label: "Full Dress" },
  ]

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">Video Animation Studio</h1>

            {/* Navigation Buttons */}
            <div className="flex flex-wrap gap-4 justify-center mb-12">
              <Button
                onClick={() => router.push("/try-on")}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 px-8 py-6 text-lg"
              >
                <Shirt className="w-5 h-5 mr-2" />
                Image Try-On
              </Button>
              <Button
                onClick={() => router.push("/try-on/color")}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 px-8 py-6 text-lg"
              >
                <Palette className="w-5 h-5 mr-2" />
                Color Try-On
              </Button>
              <Button
                onClick={() => router.push("/try-on/video")}
                 className="hover:opacity-90 px-8 py-6 text-lg"
                 style={{ background: "linear-gradient(to right, #00d1c1, #00d1c1)" }}
              >
                <Video className="w-5 h-5 mr-2" />
                Video Animation
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Controls */}
              <div className="lg:col-span-1 space-y-6">
                {/* Upload Video */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Upload Video</h2>
                  <button
                    onClick={() => videoInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-3 py-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 rounded-xl text-white font-semibold transition-all"
                  >
                    <Upload className="w-6 h-6" />
                    <div className="text-left">
                      <p className="font-bold">Select from your files</p>
                      <p className="text-xs opacity-80">We auto-handle prompts & fitting</p>
                    </div>
                  </button>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
                    className="hidden"
                  />
                  {videoFile && (
                    <p className="text-xs text-white/60">Selected: {videoFile.name}</p>
                  )}
                </div>

                {/* Captured Frame Preview */}
                {capturedFrame && (
                  <>
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold text-white">Captured Frame</h2>
                      <div className="rounded-lg border border-primary/30 overflow-hidden">
                        <img src={capturedFrame} alt="Captured" className="w-full h-32 object-cover" />
                      </div>
                      <button
                        onClick={() => {
                          setCapturedFrame(null)
                          setResultVideo(null)
                        }}
                        className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-all"
                      >
                        Start Over
                      </button>
                    </div>
                  </>
                )}

                {/* Outfit Selection */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white">Select Outfit</h2>
                    {isOutfitsLoading && <span className="text-xs text-white/50">Loading...</span>}
                  </div>
                  {brandKeys.length > 0 && (
                    <select
                      value={selectedBrand}
                      onChange={(e) => {
                        setSelectedBrand(e.target.value)
                        setSelectedLookId(null)
                      }}
                      className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg focus:outline-none focus:border-accent"
                    >
                      {brandKeys.map((brand) => (
                        <option key={brand} value={brand} className="text-black bg-white">{brand}</option>
                      ))}
                    </select>
                  )}
                  {activeLooks.length === 0 && !isOutfitsLoading && (
                    <p className="text-sm text-white/60">No outfits found for this brand.</p>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    {activeLooks.map((look) => (
                      <button
                        key={`${look.id}-${look.src}`}
                        onClick={() => {
                          setSelectedLookId(look.id)
                          void logBehavior({ action_type: "click", item_id: look.id, category: "video-outfit-gallery" })
                        }}
                        className={`relative rounded-lg border transition-all overflow-hidden ${
                          selectedLookId === look.id ? "border-green-400 ring-2 ring-green-400/60" : "border-white/15 hover:border-white/30"
                        }`}
                      >
                        <img src={look.src} alt={look.label} className="w-full h-28 object-cover" />
                        <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-x-2 bottom-2 text-[11px] text-white font-medium bg-black/35 rounded px-2 py-1 truncate">
                          {look.label}
                        </div>
                        {selectedLookId === look.id && (
                          <div className="absolute top-2 right-2 px-2 py-1 text-xs rounded bg-green-500/80 text-white">Selected</div>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedLookId && (
                    <p className="text-xs text-green-300">Outfit selected. Ready to generate.</p>
                  )}
                </div>

                {/* Garment Type */}
                <div className="space-y-3">
                  <h2 className="text-xl font-semibold text-white">Garment Type</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {garmentTypes.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setGarmentType(type.id)}
                        className={`px-3 py-2 rounded-lg text-sm transition-all ${
                          garmentType === type.id
                            ? "bg-primary text-white"
                            : "bg-white/10 text-white/70 hover:bg-white/20"
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Error Display */}
                {error && (
                  <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                    {error}
                  </div>
                )}

                {/* Processing Status */}
                {processingStatus && (
                  <div className="p-4 bg-primary/20 border border-primary/50 rounded-lg text-primary text-sm">
                    {processingStatus}
                  </div>
                )}

                {/* Generate Button */}
                {capturedFrame && (
                  <button
                    onClick={handleGenerate}
                    disabled={isProcessing || !selectedLookId || !capturedFrame}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-semibold transition-all"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Video className="w-5 h-5" />
                        Generate Try-On Video
                      </>
                    )}
                  </button>
                )}

                {/* Action Buttons */}
                {resultVideo && (
                  <div className="space-y-3">
                    <button 
                      onClick={downloadVideo}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-secondary/20 hover:bg-secondary/30 rounded-lg text-accent font-semibold transition-colors">
                      <Download className="w-5 h-5" />
                      Download Video
                    </button>
                    <button 
                      onClick={saveToFavorites}
                      disabled={isSaving || saveSuccess}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-pink-500/20 hover:bg-pink-500/30 rounded-lg text-pink-400 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      <Heart className={`w-5 h-5 ${saveSuccess ? 'fill-current' : ''}`} />
                      {isSaving ? 'Saving...' : saveSuccess ? 'Saved to Favorites!' : 'Save to Favorites'}
                    </button>
                  </div>
                )}
              </div>

              {/* Preview Section */}
              <div className="lg:col-span-2">
                <div className="space-y-6">
                  <div className="relative aspect-video rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden flex items-center justify-center">
                    {resultVideo ? (
                      <video
                        src={resultVideo}
                        controls
                        autoPlay
                        loop
                        className="w-full h-full object-contain"
                      />
                    ) : capturedFrame ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <img
                          src={capturedFrame}
                          alt="Preview"
                          className="max-w-full max-h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <p className="text-white text-center px-4">
                            Select an outfit from gallery, then click Generate
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="text-6xl">🎬</div>
                        <p className="text-white/70">Choose webcam or upload video to get started</p>
                        <p className="text-sm text-white/50">Bring your moments to life with motion</p>
                      </div>
                    )}

                    {isProcessing && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                          <p className="text-white font-semibold">Creating your animation...</p>
                          <p className="text-sm text-white/60">This may take 1-2 minutes</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

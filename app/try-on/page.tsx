"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useRef, useEffect } from "react"
import { Upload, Camera, Download, Heart, Shirt, Palette, Video, ChevronDown } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { apiUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

interface BrandLook {
  id: string
  label: string
  src: string
  tone: string
}

type ProductSourceMode = "offline" | "online"

interface LiveStoreOption {
  name: string
  display_brand: string
  collection_hint: string
}

export default function TryOnPage() {
  const router = useRouter()
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [clothImage, setClothImage] = useState<string | null>(null)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [garmentType, setGarmentType] = useState("upper")
  const [selectedBrand, setSelectedBrand] = useState("Offrider")
  const [productSourceMode, setProductSourceMode] = useState<ProductSourceMode>("offline")
  const [selectedOnlineStore, setSelectedOnlineStore] = useState("Lama Retail")
  const [onlineStores, setOnlineStores] = useState<LiveStoreOption[]>([])
  const [onlineCollectionUrls, setOnlineCollectionUrls] = useState("")
  const [onlineMaxProducts, setOnlineMaxProducts] = useState(8)
  const [isLiveLoading, setIsLiveLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showBefore, setShowBefore] = useState(true)
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [clothFile, setClothFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [offlineBrandGallery, setOfflineBrandGallery] = useState<Record<string, BrandLook[]>>({
    Offrider: [
      { id: "1.webp", label: "Soft-Brushed Sweater", src: "/brand_images/1.webp", tone: "from-blue-500/30 to-cyan-400/20" },
      { id: "3.jpg", label: "Urban Layer", src: "/brand_images/3.jpg", tone: "from-slate-500/30 to-blue-400/20" },
      { id: "9.webp", label: "Denim Straight", src: "/brand_images/9.webp", tone: "from-indigo-500/30 to-emerald-400/20" },
    ],
    Breakout: [
      { id: "10.webp", label: "Pom Tee", src: "/brand_images/10.webp", tone: "from-pink-400/30 to-purple-400/20" },
      { id: "11.webp", label: "Embroidered Top", src: "/brand_images/11.webp", tone: "from-fuchsia-500/30 to-violet-500/20" },
      { id: "12.webp", label: "Frayed Capri", src: "/brand_images/12.webp", tone: "from-rose-500/30 to-amber-400/20" },
    ],
    Llama: [
      { id: "2.webp", label: "Autumn Cardigan", src: "/brand_images/2.webp", tone: "from-amber-400/30 to-yellow-300/20" },
      { id: "3.jpg", label: "Round Neck Tee", src: "/brand_images/3.jpg", tone: "from-orange-400/30 to-amber-300/20" },
      { id: "4.webp", label: "Loose Tee", src: "/brand_images/4.webp", tone: "from-lime-400/30 to-emerald-300/20" },
    ],
  })
  const [onlineBrandGallery, setOnlineBrandGallery] = useState<Record<string, BrandLook[]>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const clothInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const currentSourceTag = productSourceMode === "online" ? "online" : "offline"

  useEffect(() => {
    const tones = [
      "from-blue-500/30 to-cyan-400/20",
      "from-pink-400/30 to-purple-400/20",
      "from-fuchsia-500/30 to-violet-500/20",
      "from-rose-500/30 to-amber-400/20",
      "from-amber-400/30 to-yellow-300/20",
      "from-orange-400/30 to-amber-300/20",
      "from-lime-400/30 to-emerald-300/20",
      "from-indigo-500/30 to-emerald-400/20",
      "from-slate-500/30 to-blue-400/20",
    ]

    const loadBrandGallery = async () => {
      try {
        const response = await fetch(apiUrl("/api/brands/gallery"))
        const data = await response.json()

        if (!data?.success || !Array.isArray(data.brands)) return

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

        if (Object.keys(mapped).length > 0) {
          setOfflineBrandGallery(mapped)
          setSelectedBrand((current) => (mapped[current] ? current : Object.keys(mapped)[0]))
        }
      } catch (err) {
        console.error("Failed to load dynamic brand gallery:", err)
      }
    }

    loadBrandGallery()
  }, [])

  useEffect(() => {
    const fallbackStores: LiveStoreOption[] = [
      {
        name: "Lama Retail",
        display_brand: "Llama",
        collection_hint: "https://pk.lamaretail.com/collections/men-polos",
      },
      {
        name: "Offrider",
        display_brand: "Offrider",
        collection_hint: "https://outfitters.com.pk/collections/men-t-shirts",
      },
    ]

    const loadLiveStores = async () => {
      try {
        const response = await fetch(apiUrl("/api/brands/live-stores"))
        const data = await response.json()
        const stores: LiveStoreOption[] = Array.isArray(data?.stores) ? data.stores : []
        if (data?.success && stores.length > 0) {
          setOnlineStores(stores)
          if (!stores.find((store) => store.name === selectedOnlineStore)) {
            setSelectedOnlineStore(stores[0].name)
          }
          return
        }
      } catch (err) {
        console.error("Failed to load live stores:", err)
      }

      setOnlineStores(fallbackStores)
    }

    loadLiveStores()
  }, [])

  useEffect(() => {
    const selectedStore = onlineStores.find((store) => store.name === selectedOnlineStore)
    if (selectedStore?.collection_hint) {
      setOnlineCollectionUrls(selectedStore.collection_hint)
    }
  }, [selectedOnlineStore, onlineStores])

  const fetchLiveProducts = async () => {
    const urls = onlineCollectionUrls
      .split(/[,\n]/)
      .map((url) => url.trim())
      .filter(Boolean)

    if (urls.length === 0) {
      setError("Please enter at least one collection URL for Online mode")
      return
    }

    setIsLiveLoading(true)
    setError(null)

    try {
      const response = await fetch(apiUrl("/api/brands/live-gallery"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          store_name: selectedOnlineStore,
          collection_urls: urls,
          max_products_per_collection: onlineMaxProducts,
        }),
      })

      const data = await response.json()
      if (!data?.success || !Array.isArray(data?.brands)) {
        setError(data?.error || "Failed to fetch live products")
        return
      }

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
      data.brands.forEach((brand: any, brandIndex: number) => {
        const items = Array.isArray(brand?.items) ? brand.items : []
        mapped[brand.name] = items.map((item: any, itemIndex: number) => ({
          id: item.id,
          label: item.label || item.id,
          src: apiUrl(item.image_path),
          tone: tones[(brandIndex + itemIndex) % tones.length],
        }))
      })

      if (Object.keys(mapped).length === 0) {
        setError("No live products found for the provided URL(s)")
        return
      }

      setOnlineBrandGallery(mapped)
      setSelectedBrand(Object.keys(mapped)[0])

      await logBehavior({
        action_type: "filter",
        brand_name: selectedOnlineStore,
        category: "live-fetch-online",
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch live products")
    } finally {
      setIsLiveLoading(false)
    }
  }

  const handleImageUpload = (file: File) => {
    setPersonFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleClothUpload = (file: File) => {
    setClothFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      setClothImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleTryOn = async () => {
    if (!personFile || (!clothFile && !clothImage)) {
      setError("Please upload both person and cloth images")
      return
    }

    setIsPrivacyModalOpen(true)
  }

  const executeTryOn = async (blurFace: boolean) => {
    if (!personFile || (!clothFile && !clothImage)) {
      setError("Please upload both person and cloth images")
      return
    }

    setIsProcessing(true)
    setIsPrivacyModalOpen(false)
    setError(null)
    setResultImage(null)

    try {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), 420000)

      const formData = new FormData()
      formData.append("person_image", personFile)
      if (clothFile) {
        formData.append("cloth_image", clothFile)
      } else if (clothImage) {
        const clothImageUrl = clothImage.startsWith("http")
          ? clothImage
          : `${window.location.origin}${clothImage}`
        formData.append("cloth_image_url", clothImageUrl)
      }
      formData.append("garment_type", garmentType)
      formData.append("blur_face", String(blurFace))

      const response = await fetch("/api/tryon-with-privacy", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      })

      window.clearTimeout(timeoutId)

      const contentType = response.headers.get("content-type") || ""
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() }

      if (!response.ok) {
        setError(data?.error || "Try-on request failed")
        return
      }

      if (data.success && data.result_image) {
        const finalImage = `data:image/png;base64,${data.result_image}`
        setResultImage(finalImage)
        setShowBefore(false)
        void logBehavior({
          action_type: "try_on",
          brand_name: selectedBrand,
          category: `${garmentType}-${currentSourceTag}`,
        })
        void saveToFavorites(finalImage, true)
      } else {
        setError(data.error || "Try-on failed")
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Try-on request timed out. Please try again.")
      } else {
        setError(err instanceof Error ? err.message : "Failed to process. Please try again.")
      }
    } finally {
      setIsProcessing(false)
    }
  }

  const saveToFavorites = async (image?: string, silent = false) => {
    const targetImage = image || resultImage
    if (!targetImage) {
      if (!silent) setError("No image to save")
      return
    }

    if (!silent) {
      setIsSaving(true)
      setSaveSuccess(false)
      setError(null)
    }

    try {
      const response = await fetch(apiUrl("/api/favorites/save"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: targetImage,
          timestamp: new Date().toISOString(),
          type: "virtual-tryon"
        })
      })

      const data = await response.json()

      if (data.success) {
        await logBehavior({
          action_type: "save",
          brand_name: selectedBrand,
          category: `virtual-tryon-${currentSourceTag}`,
        })
        if (!silent) {
          setSaveSuccess(true)
          setTimeout(() => setSaveSuccess(false), 3000)
        }
      } else {
        if (!silent) {
          setError(data.error || "Failed to save to favorites")
        }
        console.error("Save failed:", data)
      }
    } catch (err) {
      if (!silent) {
        setError(`Failed to save. ${err instanceof Error ? err.message : "Please try again."}`)
      }
      console.error("Save error:", err)
    } finally {
      if (!silent) setIsSaving(false)
    }
  }

  const downloadImage = () => {
    if (!resultImage) return
    
    const link = document.createElement('a')
    link.href = resultImage
    link.download = `tryon-result-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const garmentTypes = [
    { id: "upper", label: "Upper Body", description: "T-shirts, shirts, jackets" },
    { id: "lower", label: "Lower Body", description: "Pants, skirts, shorts" },
    { id: "dress", label: "Full Dress", description: "Dresses, jumpsuits" },
  ]

  const activeBrandGallery = productSourceMode === "online" ? onlineBrandGallery : offlineBrandGallery
  const activeBrandKeys = Object.keys(activeBrandGallery)
  const fallbackBrand = activeBrandKeys[0]
  const brandLooks = selectedBrand && activeBrandGallery[selectedBrand]
    ? activeBrandGallery[selectedBrand]
    : (fallbackBrand ? activeBrandGallery[fallbackBrand] : [])

  const handleBrandImageSelect = async (image: { label: string; src: string }) => {
    try {
      setError(null)
      setClothImage(image.src)
      setClothFile(null)
      await logBehavior({
        action_type: "click",
        item_id: image.label,
        brand_name: selectedBrand,
        category: `brand-gallery-${currentSourceTag}`,
      })
    } catch (err) {
      setError("Failed to load brand image. Please try uploading instead.")
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Dialog open={isPrivacyModalOpen} onOpenChange={setIsPrivacyModalOpen}>
          <DialogContent className="bg-black/90 border-white/20 text-white">
            <DialogHeader>
              <DialogTitle>Do you want to blur your face for privacy?</DialogTitle>
              <DialogDescription className="text-white/70">
                Choose Blur Face to anonymize your photo before virtual try-on.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => executeTryOn(false)}
                disabled={isProcessing}
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                Keep Original
              </Button>
              <Button
                onClick={() => executeTryOn(true)}
                disabled={isProcessing}
                className="bg-primary hover:bg-primary/80 text-white"
              >
                Blur Face
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">Virtual Try-On Studio</h1>

            {/* Navigation Buttons at Top */}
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
                Video / Webcam Try-On
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Upload Section */}
              <div className="lg:col-span-1 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Upload Person Photo</h2>

                  {/* Upload Area */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-primary/50 rounded-xl p-8 cursor-pointer hover:border-primary/80 transition-colors text-center space-y-3 bg-primary/5"
                  >
                    <Upload className="w-8 h-8 text-primary mx-auto" />
                    <p className="text-white/80">Upload your photo</p>
                    <p className="text-xs text-white/60">PNG, JPG up to 10MB</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    className="hidden"
                  />

                  {uploadedImage && (
                    <div className="rounded-lg border border-primary/30 overflow-hidden">
                      <img src={uploadedImage} alt="Person" className="w-full h-32 object-cover" />
                    </div>
                  )}

                  {/* Camera Capture */}
                  <button
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                    Capture with Camera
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

                {/* Cloth Upload + Brand Gallery */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Choose a Cloth</h2>
                  <div className="grid gap-3">
                    <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-white/5 border border-white/10">
                      <p className="text-sm text-white/80 font-medium">Product Source</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setProductSourceMode("offline")
                            setSelectedBrand(Object.keys(offlineBrandGallery)[0] || "Offrider")
                            logBehavior({ action_type: "filter", category: "source-offline" })
                          }}
                          className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                            productSourceMode === "offline"
                              ? "bg-primary text-white"
                              : "bg-white/10 text-white/70 hover:bg-white/20"
                          }`}
                        >
                          Offline Mode
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProductSourceMode("online")
                            const onlineFirst = Object.keys(onlineBrandGallery)[0]
                            if (onlineFirst) setSelectedBrand(onlineFirst)
                            logBehavior({ action_type: "filter", category: "source-online" })
                          }}
                          className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                            productSourceMode === "online"
                              ? "bg-primary text-white"
                              : "bg-white/10 text-white/70 hover:bg-white/20"
                          }`}
                        >
                          Online Mode
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={() => clothInputRef.current?.click()}
                      className="border-2 border-dashed border-accent/50 rounded-xl p-6 cursor-pointer hover:border-accent/80 transition-colors text-center space-y-2 bg-accent/5"
                    >
                      <Upload className="w-7 h-7 text-accent mx-auto" />
                      <p className="text-white/80 font-medium">Upload your cloth image</p>
                      <p className="text-xs text-white/60">PNG, JPG up to 10MB</p>
                    </div>
                    <input
                      ref={clothInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files?.[0] && handleClothUpload(e.target.files[0])}
                      className="hidden"
                    />

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-semibold">Pick from curated brands</p>
                        <p className="text-xs text-white/60">
                          {productSourceMode === "offline"
                            ? "Offline catalog: Offrider, Llama, Breakout"
                            : "Online live fetch from selected store"}
                        </p>
                      </div>
                      <div className="relative">
                        <select
                          value={selectedBrand}
                          onChange={(e) => {
                            const brand = e.target.value
                            setSelectedBrand(brand)
                            logBehavior({
                              action_type: "filter",
                              brand_name: brand,
                              category: `brand-filter-${currentSourceTag}`,
                            })
                          }}
                          className="appearance-none bg-white/5 border border-white/10 text-white px-4 py-2 pr-9 rounded-lg backdrop-blur-md focus:outline-none focus:border-accent"
                        >
                          {activeBrandKeys.map((brand) => (
                            <option key={brand} value={brand} className="text-black bg-white">{brand}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-white/60 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {productSourceMode === "online" && (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-white/70 block mb-1">Store</label>
                            <select
                              value={selectedOnlineStore}
                              onChange={(e) => setSelectedOnlineStore(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg focus:outline-none focus:border-accent"
                            >
                              {onlineStores.length > 0 ? (
                                onlineStores.map((store) => (
                                  <option key={store.name} value={store.name} className="text-black bg-white">
                                    {store.name}
                                  </option>
                                ))
                              ) : (
                                <option value="Lama Retail" className="text-black bg-white">Lama Retail</option>
                              )}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-white/70 block mb-1">Max Products</label>
                            <input
                              type="number"
                              min={1}
                              max={25}
                              value={onlineMaxProducts}
                              onChange={(e) => {
                                const value = Number.parseInt(e.target.value || "8", 10)
                                const clamped = Number.isNaN(value) ? 8 : Math.min(25, Math.max(1, value))
                                setOnlineMaxProducts(clamped)
                              }}
                              className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg focus:outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={fetchLiveProducts}
                              disabled={isLiveLoading}
                              className="w-full px-4 py-2 rounded-lg bg-primary hover:bg-primary/80 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isLiveLoading ? "Fetching..." : "Fetch Live Products"}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-white/70 block mb-1">Collection URL(s)</label>
                          <textarea
                            value={onlineCollectionUrls}
                            onChange={(e) => setOnlineCollectionUrls(e.target.value)}
                            rows={3}
                            placeholder="Paste one or more collection URLs (comma/new line separated)"
                            className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg focus:outline-none focus:border-accent placeholder:text-white/40"
                          />
                          <p className="mt-2 text-[11px] text-white/60">
                            Example: https://pk.lamaretail.com/collections/men-polos or https://outfitters.com.pk/collections/men-t-shirts
                          </p>
                        </div>
                      </div>
                    )}

                    {brandLooks.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {brandLooks.map((look) => (
                          <button
                            key={`${look.id}-${look.src}`}
                            onClick={() => handleBrandImageSelect(look)}
                            className={`group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${look.tone} hover:border-white/30 transition-all`}
                          >
                            <img src={look.src} alt={look.label} className="w-full h-40 object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-white text-sm">
                              <span className="font-semibold drop-shadow">{look.label}</span>
                              <span className="px-2 py-1 rounded-full bg-white/15 text-[11px] border border-white/20">Tap to use</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                        {productSourceMode === "online"
                          ? "No online products loaded yet. Add collection URL(s) and click Fetch Live Products."
                          : "No offline products available for this brand."}
                      </div>
                    )}

                    {clothImage && (
                      <div className="rounded-lg border border-accent/30 overflow-hidden">
                        <img src={clothImage} alt="Selected cloth" className="w-full h-32 object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Garment Type Selection */}
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Garment Type</h2>
                  <div className="space-y-2">
                    {garmentTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => {
                          setGarmentType(type.id)
                          logBehavior({
                            action_type: "filter",
                            category: type.id,
                          })
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                          garmentType === type.id
                            ? "bg-primary text-white"
                            : "bg-primary/10 text-white/70 hover:bg-primary/20"
                        }`}
                      >
                        <div className="font-semibold">{type.label}</div>
                        <div className="text-xs opacity-70">{type.description}</div>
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

                {/* Success Display */}
                {saveSuccess && (
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm">
                    ✓ Saved to Favorites! View in <a href="/favorites" className="underline font-semibold hover:text-green-100">Favorites</a>
                  </div>
                )}

                {/* Try On Button */}
                <button
                  onClick={handleTryOn}
                  disabled={!personFile || (!clothFile && !clothImage) || isProcessing}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-primary hover:bg-primary/80 disabled:bg-primary/50 disabled:cursor-not-allowed rounded-lg text-white font-semibold transition-colors"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5" />
                      Try On
                    </>
                  )}
                </button>

                {/* Action Buttons */}
                {resultImage && (
                  <div className="space-y-3">
                    <button 
                      onClick={downloadImage}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-secondary/20 hover:bg-secondary/30 rounded-lg text-accent font-semibold transition-colors">
                      <Download className="w-5 h-5" />
                      Download Result
                    </button>
                    <button 
                      onClick={() => saveToFavorites()}
                      disabled={isSaving}
                      className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${
                        saveSuccess
                          ? 'bg-green-500/30 hover:bg-green-500/40 text-green-300 border border-green-500/50'
                          : 'bg-pink-500/30 hover:bg-pink-500/40 text-pink-300 border border-pink-500/50 disabled:opacity-50 disabled:cursor-not-allowed'
                      }`}>
                      <Heart className={`w-5 h-5 ${saveSuccess ? 'fill-green-300' : ''}`} />
                      {isSaving ? 'Saving...' : saveSuccess ? '♥ Saved!' : 'Add to Favorites'}
                    </button>
                  </div>
                )}
              </div>

              {/* Preview Section */}
              <div className="lg:col-span-2">
                <div className="space-y-6">
                  <div className="relative aspect-square rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden flex items-center justify-center">
                    {uploadedImage && resultImage ? (
                      <div className="relative w-full h-full">
                        {showBefore ? (
                          <img
                            src={uploadedImage || "/placeholder.svg"}
                            alt="Original"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <img
                            src={resultImage || "/placeholder.svg"}
                            alt="Try-on Result"
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    ) : uploadedImage ? (
                      <img
                        src={uploadedImage || "/placeholder.svg"}
                        alt="Original"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="text-6xl">📸</div>
                        <p className="text-white/70">Upload person & cloth images to get started</p>
                        <p className="text-sm text-white/50">Then click "Try On" to see the result</p>
                      </div>
                    )}

                    {isProcessing && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                          <p className="text-white font-semibold">Processing your try-on...</p>
                          <p className="text-sm text-white/60">This may take 30-60 seconds</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {resultImage && (
                    <button
                      onClick={() => setShowBefore(!showBefore)}
                      className="w-full py-3 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary font-semibold transition-colors"
                    >
                      {showBefore ? "Show Try-On Result" : "Show Original"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

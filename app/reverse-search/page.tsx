"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { useState, useRef, useCallback } from "react"
import { Upload, Search, Heart, ShoppingCart } from "lucide-react"
import { apiUrl } from "@/lib/api-client"
import { logBehavior } from "@/lib/behavior-tracker"

interface SearchResult {
  id: number
  title: string
  match: number
  imageUrl: string
  link: string
  source: string
}

export default function ReverseSearchPage() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchComplete, setSearchComplete] = useState(false)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const failedImagesRef = useRef<Set<number>>(new Set())
  const failedProxyRef = useRef<Set<number>>(new Set())
  const [, forceUpdate] = useState({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleImageError = useCallback((id: number) => {
    if (!failedImagesRef.current.has(id)) {
      failedImagesRef.current.add(id)
      forceUpdate({})
    }
  }, [])

  const handleImageUpload = (file: File) => {
    setSelectedFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string)
      setSearchComplete(false)
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  const handleSearch = async () => {
    if (!selectedFile) {
      setError("Please select an image first")
      return
    }

    setIsSearching(true)
    setError(null)
    setInfo(null)
    setSearchComplete(false)
    failedImagesRef.current.clear()

    try {
      // Use backend endpoint for reverse image search
      const formData = new FormData()
      formData.append("file", selectedFile)

      const response = await fetch(apiUrl("/api/reverse-search"), {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.error || !data.success) {
        setError(data.error || "Search failed")
        setInfo(JSON.stringify(data.details || data))
        setIsSearching(false)
        return
      }

      // Step 3: Process results
      const providerResults = data.results || []
      const normalizeUrl = (raw: string | undefined) => {
        if (!raw) return ""
        // Some providers return protocol-relative URLs (//domain/path) which break when encoded directly.
        const withProtocol = raw.startsWith("http") ? raw : raw.startsWith("//") ? `https:${raw}` : `https://${raw}`
        return withProtocol
      }

      // Add uploaded image as the first result
      const uploadedImageResult: SearchResult = {
        id: 0,
        title: "Your Uploaded Image",
        match: 100,
        imageUrl: uploadedImage || "",
        link: "",
        source: "Upload",
      }

      const formattedResults: SearchResult[] = providerResults.slice(0, 9).map((result: any, index: number) => {
        const imageCandidate =
          result?.image ||
          result?.thumbnail ||
          result?.thumbnail_url ||
          result?.thumbnailUrl ||
          result?.image_url ||
          result?.imgUrl

        return {
          id: index + 1,
          title: result?.title || "Similar Item",
          match: Math.max(0, Math.min(95 - index * 2, 100)),
          imageUrl: normalizeUrl(imageCandidate),
          link: normalizeUrl(result?.link) || result?.link || "",
          source: result?.domain || result?.source || "Web",
        }
      })

      if (formattedResults.length === 0) {
        setInfo("No results returned by provider")
      }

      // Prepend the uploaded image to results
      const allResults = [uploadedImageResult, ...formattedResults]

      setSearchResults(allResults)
      await logBehavior({
        action_type: "reverse_search",
        category: "image-search",
      })
      if (formattedResults.some((r) => !r.imageUrl)) {
        setInfo("Provider returned results without image URLs. Showing what we can.")
      }
      setSearchComplete(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 text-center">Find Similar Clothes</h1>
            <p className="text-center text-white/60 mb-12 max-w-2xl mx-auto">
              Upload a photo of any item and find similar products instantly
            </p>

            {/* Upload Section */}
            <div className="max-w-2xl mx-auto mb-16">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-primary/50 rounded-2xl p-12 cursor-pointer hover:border-primary/80 transition-colors text-center space-y-4 bg-primary/5"
              >
                <Upload className="w-12 h-12 text-primary mx-auto" />
                <div>
                  <p className="text-white text-lg font-semibold">Upload an item photo</p>
                  <p className="text-white/60 text-sm mt-1">PNG, JPG up to 10MB</p>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                className="hidden"
              />

              {uploadedImage && !isSearching && !searchComplete && (
                <button
                  onClick={handleSearch}
                  className="w-full mt-6 flex items-center justify-center gap-2 py-4 bg-primary hover:bg-primary/80 rounded-lg text-white font-semibold transition-colors"
                >
                  <Search className="w-5 h-5" />
                  Search Similar Items
                </button>
              )}

              {error && (
                <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
                  {error}
                </div>
              )}
            </div>

            {/* Loading State */}
            {isSearching && (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full animate-spin" />
                </div>
                <p className="text-white text-lg">Searching for similar items...</p>
              </div>
            )}

            {/* Results Section */}
            {searchComplete && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Uploaded Image */}
                  <div className="lg:col-span-1">
                    <h2 className="text-lg font-semibold text-white mb-4">Your Upload</h2>
                    <div className="relative rounded-xl border border-primary/30 bg-primary/10 overflow-hidden aspect-square">
                      {uploadedImage && (
                        <img
                          src={uploadedImage || "/placeholder.svg"}
                          alt="Uploaded"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>

                  {/* Results Grid */}
                  <div className="lg:col-span-3">
                    <h2 className="text-lg font-semibold text-white mb-4">
                      Similar Items Found ({Math.max(0, searchResults.length - 1)})
                    </h2>
                    {searchResults.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {searchResults.map((result, index) => (
                          <div
                            key={result.id}
                            className={`rounded-lg border overflow-hidden transition-all group ${
                              result.id === 0
                                ? "border-primary bg-gradient-to-br from-primary/20 to-accent/20 ring-2 ring-primary/50"
                                : "border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 hover:border-primary/50"
                            }`}
                          >
                            {/* Product Image */}
                            <div className="aspect-square bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center overflow-hidden relative">
                              {result.id === 0 ? (
                                <img
                                  src={result.imageUrl}
                                  alt={result.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                (() => {
                                  const shouldFallback = failedImagesRef.current.has(result.id) || !result.imageUrl
                                  const proxyUrl = apiUrl(`/api/proxy-image?url=${encodeURIComponent(result.imageUrl || "")}&referer=${encodeURIComponent(result.link || result.imageUrl || "")}`)
                                  const activeSrc = failedProxyRef.current.has(result.id) ? result.imageUrl : proxyUrl

                                  if (shouldFallback && uploadedImage) {
                                    return (
                                      <img
                                        src={uploadedImage}
                                        alt={result.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      />
                                    )
                                  }

                                  if (shouldFallback && !uploadedImage) {
                                    return (
                                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                                        <div className="text-center p-4">
                                          <div className="text-6xl mb-2">🖼️</div>
                                          <p className="text-sm text-white/60">Image Not Available</p>
                                        </div>
                                      </div>
                                    )
                                  }

                                  return (
                                    <img
                                      key={`img-${result.id}-${failedProxyRef.current.has(result.id) ? "direct" : "proxy"}`}
                                      src={activeSrc || uploadedImage || "/placeholder.svg"}
                                      alt={result.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      loading="lazy"
                                      onError={() => {
                                        if (!failedProxyRef.current.has(result.id) && result.imageUrl) {
                                          // First failure: retry using the direct image URL
                                          failedProxyRef.current.add(result.id)
                                          forceUpdate({})
                                          return
                                        }
                                        if (!failedImagesRef.current.has(result.id)) {
                                          handleImageError(result.id)
                                        }
                                      }}
                                    />
                                  )
                                })()
                              )}
                            </div>

                            {/* Product Info */}
                            <div className="p-4 space-y-3">
                              <h3 className="font-semibold text-white line-clamp-2">{result.title}</h3>

                              {/* Source */}
                              {result.id === 0 ? (
                                <p className="text-xs text-primary font-semibold">✓ Original Upload</p>
                              ) : (
                                <p className="text-xs text-white/50">From: {result.source}</p>
                              )}

                              {/* Match Score */}
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-white/60">Match Score</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 h-2 bg-secondary/20 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full bg-gradient-to-r ${
                                        result.id === 0 ? "from-primary to-primary" : "from-primary to-accent"
                                      }`}
                                      style={{ width: `${result.match}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-semibold text-primary">
                                    {Math.round(result.match)}%
                                  </span>
                                </div>
                              </div>

                              {/* Actions */}
                              {result.id === 0 ? (
                                <div className="flex gap-2 pt-2">
                                  <div className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary/10 rounded text-primary/60 text-sm font-medium">
                                    Original Image
                                  </div>
                                </div>
                              ) : (
                                <div className="flex gap-2 pt-2">
                                  <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary/20 hover:bg-primary/30 rounded text-primary text-sm font-medium transition-colors">
                                    <Heart className="w-4 h-4" />
                                    Save
                                  </button>
                                  <a
                                    href={result.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary hover:bg-primary/80 rounded text-white text-sm font-medium transition-colors"
                                  >
                                    <ShoppingCart className="w-4 h-4" />
                                    View
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-white/60 text-center py-8 space-y-2">
                        <p>No results found. Try another image.</p>
                        {info && <p className="text-xs text-white/40">{info}</p>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

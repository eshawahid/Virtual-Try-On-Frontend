"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Shirt, Palette, Video } from "lucide-react"
import { useRouter } from "next/navigation"

export default function TryOnSelectPage() {
  const router = useRouter()

  const tryOnModes = [
    {
      id: "image",
      title: "Image Try-On",
      description: "Upload your photo and clothing images to see how they look together",
      icon: Shirt,
      gradient: "from-blue-500 to-cyan-500",
      route: "/try-on"
    },
    {
      id: "color",
      title: "Color Try-On",
      description: "Change the color of your saved try-on images instantly",
      icon: Palette,
      gradient: "from-purple-500 to-pink-500",
      route: "/try-on/color"
    },
    {
      id: "video",
      title: "Video Try-On",
      description: "Use your webcam or upload a video for dynamic try-on experience",
      icon: Video,
      gradient: "from-orange-500 to-red-500",
      route: "/try-on/video"
    }
  ]

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <GalaxyBackground />
      <Navbar />
      
      <main className="relative z-10 container mx-auto px-4 pt-24 pb-16">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
              Virtual Try-On Studio
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Experience the future of fashion with AI-powered try-on technology. Choose your preferred mode below.
            </p>
          </div>

          {/* Try-On Mode Cards */}
          <div className="grid md:grid-cols-3 gap-8">
            {tryOnModes.map((mode) => {
              const Icon = mode.icon
              return (
                <Card
                  key={mode.id}
                  className="group relative overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer"
                  onClick={() => router.push(mode.route)}
                >
                  <div className="p-8">
                    {/* Icon with gradient background */}
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold mb-3 text-white">
                      {mode.title}
                    </h3>
                    <p className="text-gray-400 mb-6 leading-relaxed">
                      {mode.description}
                    </p>

                    {/* Button */}
                    <Button
                      className={`w-full bg-gradient-to-r ${mode.gradient} hover:opacity-90 transition-opacity`}
                      size="lg"
                    >
                      Get Started
                    </Button>
                  </div>

                  {/* Hover Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${mode.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                </Card>
              )
            })}
          </div>

          {/* Features Section */}
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="text-3xl font-bold text-blue-400 mb-2">AI-Powered</div>
              <p className="text-gray-400">Advanced algorithms for realistic results</p>
            </div>
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="text-3xl font-bold text-purple-400 mb-2">Real-Time</div>
              <p className="text-gray-400">Fast processing with instant previews</p>
            </div>
            <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="text-3xl font-bold text-pink-400 mb-2">Save & Share</div>
              <p className="text-gray-400">Keep your favorites and share with friends</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

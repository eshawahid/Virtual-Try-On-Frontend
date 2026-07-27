import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { GalaxyBackground } from "@/components/galaxy-background"
import Link from "next/link"

export default function DemoPage() {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 text-center">Live Demo</h1>
            <p className="text-center text-white/60 mb-16 max-w-2xl mx-auto">
              Explore all FitLens features in action. Try uploading your own photos or use our sample images.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {[
                {
                  title: "Virtual Try-On",
                  description: "Upload a photo and try different clothing items",
                  href: "/try-on",
                  icon: "👕",
                },
                {
                  title: "Hair Module",
                  description: "Experiment with different hairstyles and colors",
                  href: "/hair",
                  icon: "💇",
                },
                {
                  title: "Reverse Image Search",
                  description: "Find similar items from photos you love",
                  href: "/reverse-search",
                  icon: "🔍",
                },
                {
                  title: "AI Chatbot",
                  description: "Get personalized style recommendations",
                  href: "/chatbot",
                  icon: "💬",
                },
              ].map((feature) => (
                <Link key={feature.href} href={feature.href}>
                  <div className="h-full rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 p-8 hover:border-primary/50 transition-all cursor-pointer group">
                    <div className="text-5xl mb-4">{feature.icon}</div>
                    <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h2>
                    <p className="text-white/60">{feature.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}

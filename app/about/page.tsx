import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { GalaxyBackground } from "@/components/galaxy-background"
import { Sparkles, Target, Users, Zap } from "lucide-react"
import Image from "next/image"

export default function AboutPage() {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      <div className="relative z-10">
        <Navbar />

        <main className="pt-24 pb-20 px-4">
          <div className="max-w-7xl mx-auto">
            {/* Hero Section */}
            <div className="max-w-3xl mx-auto text-center mb-20">
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">About FitLens</h1>
              <p className="text-xl text-white/70">
                We're revolutionizing the way people shop by bringing the fitting room experience directly to their
                fingertips through cutting-edge AI technology.
              </p>
            </div>

            {/* Mission Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 items-center">
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-4">Our Mission</h2>
                  <p className="text-white/70 leading-relaxed">
                    At FitLens, our mission is to eliminate the friction in online shopping. We believe everyone
                    deserves the confidence of knowing how clothes will look on them before they buy. Using advanced AI
                    and computer vision, we've built the most accurate virtual try-on platform on the market.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Target className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">Accurate Fitting</h3>
                      <p className="text-sm text-white/60">AI-powered technology for precise virtual try-ons</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">Lightning Fast</h3>
                      <p className="text-sm text-white/60">Real-time processing for instant results</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">User Focused</h3>
                      <p className="text-sm text-white/60">Intuitive design for effortless shopping</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 p-8 h-96 flex items-center justify-center">
                <div className="relative w-64 h-64">
                  <Image
                    src="/fitlens-logo.png"
                    alt="FitLens Logo"
                    fill
                    sizes="(max-width: 768px) 50vw, 256px"
                    className="object-contain drop-shadow-[0_0_25px_rgba(0,170,255,0.35)]"
                  />
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="max-w-4xl mx-auto mb-20">
              <h2 className="text-3xl font-bold text-white mb-12 text-center">Our Journey</h2>

              <div className="space-y-8">
                {[
                  {
                    year: "2022",
                    title: "Founded",
                    description: "FitLens was created with a vision to revolutionize online fashion",
                  },
                  {
                    year: "2023",
                    title: "First Launch",
                    description: "Released initial virtual try-on technology and built our early user base",
                  },
                  {
                    year: "2024",
                    title: "Expansion",
                    description: "Added hair module, reverse image search, and AI chatbot features",
                  },
                  {
                    year: "2025",
                    title: "Global Scale",
                    description: "Partnering with major fashion retailers worldwide",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-6">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
                        {idx + 1}
                      </div>
                      {idx < 3 && <div className="w-0.5 h-16 bg-primary/30 mt-2" />}
                    </div>

                    <div className="pb-8">
                      <p className="text-sm font-semibold text-primary">{item.year}</p>
                      <h3 className="text-xl font-bold text-white mt-1">{item.title}</h3>
                      <p className="text-white/60 mt-2">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Values */}
            <div className="max-w-5xl mx-auto mb-20">
              <h2 className="text-3xl font-bold text-white mb-12 text-center">Our Values</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { icon: Sparkles, title: "Innovation", desc: "We push the boundaries of what's possible with AI" },
                  { icon: Users, title: "Community", desc: "We build for our users and listen to their feedback" },
                  { icon: Zap, title: "Speed", desc: "We believe in delivering value quickly and efficiently" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 p-6 hover:border-primary/50 transition-colors"
                  >
                    <item.icon className="w-8 h-8 text-primary mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                    <p className="text-white/60 text-sm">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="max-w-2xl mx-auto text-center py-12">
              <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Shopping?</h2>
              <p className="text-white/60 mb-8">
                Join thousands of users already experiencing the future of fashion shopping.
              </p>
              <a
                href="/try-on"
                className="inline-block px-8 py-3 bg-primary hover:bg-primary/80 rounded-full text-white font-semibold transition-colors"
              >
                Get Started Today
              </a>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}

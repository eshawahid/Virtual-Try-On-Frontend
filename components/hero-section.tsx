"use client"

import Link from "next/link"
import Image from "next/image"

export function HeroSection() {
  return (
    <main className="pt-32 pb-12 px-4 flex flex-col items-center justify-start min-h-screen gap-10">
      <div className="max-w-4xl mx-auto text-center space-y-4 animate-float">
        <div className="inline-flex items-center justify-center mb-2">
          <div className="relative w-28 h-28">
            <Image
              src="/fitlens-logo.png"
              alt="FitLens"
              width={160}
              height={160}
              className="w-full h-full object-contain drop-shadow-lg"
            />
          </div>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight animate-neon-glow">FitLens</h1>

        {/* Subtitle */}
        <p className="text-base md:text-lg text-white/80 leading-relaxed max-w-2xl mx-auto">
          the smart AI-powered virtual try-on platform that brings the fitting room to your fingertips
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Link
            href="/login"
            className="px-8 py-3 bg-white text-background font-semibold rounded-full hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            Sign Up
          </Link>
          <Link
            href="/demo"
            className="px-8 py-3 bg-white text-background font-semibold rounded-full hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            Explore
          </Link>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-24 w-full max-w-7xl">
        {[
          { title: "Virtual Try-On", description: "Try clothes on virtually with AI", href: "/try-on" },
          { title: "Hair Module", description: "Experiment with different hairstyles", href: "/hair" },
          { title: "Reverse Search", description: "Find similar items from photos", href: "/reverse-search" },
          { title: "AI Chatbot", description: "Get personalized style advice", href: "/chatbot" },
        ].map((card) => (
          <Link key={card.title} href={card.href} className="group">
            <div className="relative p-8 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10 hover:border-primary/50 hover:from-primary/20 hover:to-secondary/20 transition-all duration-300 cursor-pointer h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-accent/0 group-hover:from-primary/5 group-hover:to-accent/5 rounded-xl transition-all duration-300" />
              <div className="relative space-y-3">
                <h3 className="font-semibold text-white text-xl">{card.title}</h3>
                <p className="text-base text-white/60">{card.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}

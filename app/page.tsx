"use client"

import { Navbar } from "@/components/navbar"
import { GalaxyBackground } from "@/components/galaxy-background"
import { AuthModal } from "@/components/auth-modal"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useAuth } from "@/contexts/auth-context-simple"
import { Lock } from "lucide-react"

export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const { isAuthenticated } = useAuth();

  const openLogin = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const openSignUp = () => {
    setAuthMode('signup');
    setShowAuthModal(true);
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      
      <Navbar onLoginClick={openLogin} onSignUpClick={openSignUp} />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Hero Section */}
        <div className="text-center space-y-8 max-w-4xl mx-auto pt-20">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative w-32 h-32 animate-pulse">
              <Image
                src="/fitlens-logo.png"
                alt="FitLens Logo"
                width={128}
                height={128}
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-6xl md:text-8xl font-bold text-white animate-neon-glow">
            FitLens
          </h1>

          {/* Subtitle */}
          <p className="text-sm md:text-base text-white font-normal max-w-2xl mx-auto leading-relaxed">
            the smart AI-powered virtual try-on platform that brings the fitting room to your fingertips
          </p>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center pt-8">
            <button 
              onClick={openSignUp}
              className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:scale-105 transition-transform"
            >
              Sign Up
            </button>
            <Link 
              href="/try-on" 
              className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:scale-105 transition-transform"
            >
              Explore
            </Link>
          </div>

        </div>

        {/* Feature Cards with Soft Gating */}
        <div className="relative max-w-7xl mx-auto mt-32 mb-20 w-full px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link 
              href={isAuthenticated ? "/try-on" : "#"}
              onClick={(e) => !isAuthenticated && e.preventDefault()}
              className={`p-6 rounded-2xl bg-white/5 border border-primary/20 hover:border-primary/50 transition-all backdrop-blur-sm ${
                !isAuthenticated ? 'blur-sm pointer-events-none' : 'hover:bg-white/10 cursor-pointer'
              }`}
            >
              <h3 className="text-xl font-bold text-white mb-3">Virtual Try-On</h3>
              <p className="text-white/60 text-sm">Try clothes on virtually with AI</p>
            </Link>

            <Link 
              href={isAuthenticated ? "/hair" : "#"}
              onClick={(e) => !isAuthenticated && e.preventDefault()}
              className={`p-6 rounded-2xl bg-white/5 border border-primary/20 hover:border-primary/50 transition-all backdrop-blur-sm ${
                !isAuthenticated ? 'blur-sm pointer-events-none' : 'hover:bg-white/10 cursor-pointer'
              }`}
            >
              <h3 className="text-xl font-bold text-white mb-3">Hair Module</h3>
              <p className="text-white/60 text-sm">Experiment with different hairstyles</p>
            </Link>

            <Link 
              href={isAuthenticated ? "/reverse-search" : "#"}
              onClick={(e) => !isAuthenticated && e.preventDefault()}
              className={`p-6 rounded-2xl bg-white/5 border border-primary/20 hover:border-primary/50 transition-all backdrop-blur-sm ${
                !isAuthenticated ? 'blur-sm pointer-events-none' : 'hover:bg-white/10 cursor-pointer'
              }`}
            >
              <h3 className="text-xl font-bold text-white mb-3">Reverse Search</h3>
              <p className="text-white/60 text-sm">Find similar items from photos</p>
            </Link>

            <Link 
              href={isAuthenticated ? "/chatbot" : "#"}
              onClick={(e) => !isAuthenticated && e.preventDefault()}
              className={`p-6 rounded-2xl bg-white/5 border border-primary/20 hover:border-primary/50 transition-all backdrop-blur-sm ${
                !isAuthenticated ? 'blur-sm pointer-events-none' : 'hover:bg-white/10 cursor-pointer'
              }`}
            >
              <h3 className="text-xl font-bold text-white mb-3">AI Chatbot</h3>
              <p className="text-white/60 text-sm">Get personalized style advice</p>
            </Link>
          </div>

          {/* Lock Overlay - Only show when NOT authenticated */}
          {!isAuthenticated && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center space-y-4 pointer-events-auto">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent shadow-2xl shadow-primary/50 animate-pulse">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">
                  Login to unlock AI-powered features
                </h3>
                <button
                  onClick={openLogin}
                  className="px-8 py-3 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-full hover:shadow-lg hover:shadow-primary/50 transition-all hover:scale-105"
                >
                  Unlock Features
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        defaultMode={authMode}
      />
    </div>
  )
}

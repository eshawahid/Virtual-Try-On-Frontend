"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Menu, X, LogOut, LayoutDashboard, History, Heart, Settings } from "lucide-react"
import { useAuth } from "@/contexts/auth-context-simple"

interface NavbarProps {
  onLoginClick?: () => void;
  onSignUpClick?: () => void;
}

export function Navbar({ onLoginClick, onSignUpClick }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showAccountPanel, setShowAccountPanel] = useState(false)
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Demo", href: "/demo" },
    { label: "Reverse Image Search", href: "/reverse-search" },
    { label: "Chatbot", href: "/chatbot" },
    { label: "Favorites", href: "/favorites" },
    { label: "About us", href: "/about" },
  ]

  const accountItems = [
    { label: "My Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Try-On History", href: "/try-on", icon: History },
    { label: "Saved Outfits", href: "/favorites", icon: Heart },
    { label: "Settings", href: "/settings", icon: Settings },
  ]

  useEffect(() => {
    if (!showAccountPanel) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowAccountPanel(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [showAccountPanel])

  useEffect(() => {
    setShowAccountPanel(false)
  }, [pathname])

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="fixed top-0 w-full z-50">
      {/* Glassmorphism Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to bottom, rgba(10, 0, 20, 0.7), rgba(10, 0, 20, 0.5))",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(168, 85, 247, 0.2)",
          }}
        />
      </div>

      <div className="relative px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          {/* Logo Section - Left */}
          <Link href="/" className="flex items-center gap-3 z-10 flex-shrink-0 group">
            <div className="relative w-14 h-14 flex-shrink-0 overflow-hidden rounded-xl group-hover:scale-110 transition-transform duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl" />
              <Image
                src="/fitlens-logo.png"
                alt="FitLens Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hidden sm:inline group-hover:drop-shadow-lg transition-all duration-300">
              FitLens
            </span>
          </Link>

          {/* Desktop Navigation - Center */}
          <div className="hidden md:flex items-center gap-8 flex-1 justify-center">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-base text-white hover:text-primary transition-all duration-300 font-semibold whitespace-nowrap relative group"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-accent group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </div>

          {/* Right Section - Auth Buttons or Profile */}
          <div className="hidden md:flex items-center gap-4 flex-shrink-0">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={onLoginClick}
                  className="px-6 py-2.5 text-white font-semibold rounded-full border-2 border-primary/50 hover:border-primary hover:bg-primary/10 transition-all duration-300 hover:shadow-lg hover:shadow-primary/30"
                >
                  Login
                </button>
                <button
                  onClick={onSignUpClick}
                  className="px-6 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-full hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 hover:scale-105"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAccountPanel(true)}
                className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold hover:scale-110 transition-transform shadow-lg hover:shadow-primary/50"
                aria-label="Open account panel"
              >
                {getInitials(user?.name || 'U')}
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3 z-10">
            {isAuthenticated && (
              <button
                onClick={() => setShowAccountPanel(true)}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm"
                aria-label="Open account panel"
              >
                {getInitials(user?.name || 'U')}
              </button>
            )}
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-white p-2 hover:bg-primary/20 rounded-lg transition-all duration-300 hover:scale-110"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-primary/20">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-4 py-3 text-lg text-white/80 hover:text-white hover:bg-primary/20 rounded-xl transition-all font-semibold"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            
            {!isAuthenticated && (
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-primary/20">
                <button
                  onClick={() => {
                    onLoginClick?.();
                    setIsOpen(false);
                  }}
                  className="px-4 py-3 text-white font-semibold rounded-xl border-2 border-primary/50 hover:bg-primary/10 transition-all"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    onSignUpClick?.();
                    setIsOpen(false);
                  }}
                  className="px-4 py-3 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-xl"
                >
                  Sign Up
                </button>
              </div>
            )}

            {isAuthenticated && (
              <button
                onClick={() => {
                  logout()
                  setShowAccountPanel(false)
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-primary/10 rounded-xl transition-all mt-4 pt-4 border-t border-primary/20"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isAuthenticated && (
        <>
          <div
            onClick={() => setShowAccountPanel(false)}
            className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 z-40 ${
              showAccountPanel ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
          />

          <aside
            className={`fixed top-0 right-0 h-screen w-full max-w-sm bg-gray-950/95 border-l border-primary/25 backdrop-blur-xl z-50 transform transition-transform duration-300 ease-out ${
              showAccountPanel ? "translate-x-0" : "translate-x-full"
            }`}
            aria-hidden={!showAccountPanel}
          >
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-primary/20 flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold text-lg">My Account</p>
                  <p className="text-white/60 text-sm">Manage your FitLens space</p>
                </div>
                <button
                  onClick={() => setShowAccountPanel(false)}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                  aria-label="Close account panel"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 border-b border-primary/15">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                    {getInitials(user?.name || 'U')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{user?.name}</p>
                    <p className="text-white/60 text-sm truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              <nav className="p-4 space-y-2 flex-1">
                {accountItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setShowAccountPanel(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                        isActive
                          ? "bg-primary/25 text-white border border-primary/50"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  )
                })}
              </nav>

              <div className="p-4 border-t border-primary/15">
                <button
                  onClick={() => {
                    logout()
                    setShowAccountPanel(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all"
                >
                  <LogOut size={18} />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </nav>
  )
}

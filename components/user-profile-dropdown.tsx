/**
 * User Profile Dropdown Component
 * Production-level SaaS user identity display with dropdown menu
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-context-simple';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';

export function UserProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { user, logout } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fade-in animation after mount
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  // Get user initials
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  return (
    <div 
      className={`relative transition-all duration-500 ${
        isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
      ref={dropdownRef}
    >
      {/* Trigger Button - Circular Avatar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative group focus:outline-none"
        aria-label="User menu"
      >
        {/* Avatar Container with Hover Effect */}
        <div className="relative">
          {/* Circular Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-primary/40 ring-2 ring-primary/30 group-hover:ring-primary/50">
            {getInitials(user.name)}
          </div>
          
          {/* Online Indicator - Small Green Dot */}
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background shadow-lg animate-pulse" />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <div className="fixed inset-0 z-40 md:hidden" onClick={() => setIsOpen(false)} />
          
          <div className="absolute right-0 mt-3 w-72 bg-card/95 backdrop-blur-xl rounded-2xl border border-primary/20 shadow-2xl shadow-primary/20 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-300">
            {/* User Info Section */}
            <div className="p-5 border-b border-primary/20 bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10">
              <div className="flex items-center gap-4">
                {/* Larger Avatar in Dropdown */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center text-white font-bold text-xl shadow-lg ring-2 ring-primary/30">
                    {getInitials(user.name)}
                  </div>
                  {/* Online Indicator */}
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-card shadow-lg" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate text-base">{user.name}</p>
                  <p className="text-white/60 text-xs truncate mt-0.5">{user.email}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-400 text-xs font-medium">Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-2">
              <button
                className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-primary/10 rounded-xl transition-all group"
                onClick={() => {
                  setIsOpen(false);
                  // Add profile navigation here
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <User className="w-4 h-4 group-hover:text-primary transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">View Profile</p>
                  <p className="text-xs text-white/40">Manage your account</p>
                </div>
              </button>

              <button
                className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-primary/10 rounded-xl transition-all group"
                onClick={() => {
                  setIsOpen(false);
                  // Add settings navigation here
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <Settings className="w-4 h-4 group-hover:text-primary transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">Settings</p>
                  <p className="text-xs text-white/40">Preferences & privacy</p>
                </div>
              </button>

              <div className="h-px bg-primary/20 my-2" />

              <button
                className="w-full flex items-center gap-3 px-4 py-3 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all group"
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-destructive/10 group-hover:bg-destructive/20 flex items-center justify-center transition-colors">
                  <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">Logout</p>
                  <p className="text-xs text-white/40">Sign out of your account</p>
                </div>
              </button>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-primary/5 border-t border-primary/20">
              <p className="text-xs text-white/40 text-center">FitLens © 2026</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

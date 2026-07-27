import Link from "next/link"
import { Mail, Linkedin, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="relative border-t border-primary/20 bg-gradient-to-b from-background/50 to-background">
      <div className="px-4 md:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">FitLens</h3>
              <p className="text-sm text-white/60">
                AI-powered virtual try-on platform bringing the fitting room to your fingertips.
              </p>
            </div>

            {/* Product */}
            <div className="space-y-3">
              <h4 className="font-semibold text-white text-sm uppercase tracking-wide">Product</h4>
              <ul className="space-y-2">
                {[
                  { label: "Virtual Try-On", href: "/try-on" },
                  { label: "Hair Module", href: "/hair" },
                  { label: "Reverse Search", href: "/reverse-search" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-sm text-white/60 hover:text-primary transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-3">
              <h4 className="font-semibold text-white text-sm uppercase tracking-wide">Company</h4>
              <ul className="space-y-2">
                {[
                  { label: "About Us", href: "/about" },
                  { label: "Contact", href: "#" },
                  { label: "Blog", href: "#" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-sm text-white/60 hover:text-primary transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social */}
            <div className="space-y-3">
              <h4 className="font-semibold text-white text-sm uppercase tracking-wide">Connect</h4>
              <div className="flex gap-3">
                {[
                  { icon: Mail, href: "#" },
                  { icon: Linkedin, href: "#" },
                  { icon: Twitter, href: "#" },
                ].map((item, idx) => (
                  <a
                    key={idx}
                    href={item.href}
                    className="p-2 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary transition-colors"
                  >
                    <item.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-primary/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/40">&copy; 2025 FitLens. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="#" className="text-xs text-white/40 hover:text-primary transition-colors">
                Privacy
              </Link>
              <Link href="#" className="text-xs text-white/40 hover:text-primary transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

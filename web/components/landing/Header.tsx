"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Platform", href: "#platform" },
  { label: "Pilot", href: "#pilot" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl transition-all duration-300",
        scrolled ? "top-3" : "top-4"
      )}
    >
      <nav className="nav-capsule flex items-center justify-between px-4 py-2.5">
        {/* Left: Logo */}
        <BrandLogo size="sm" />

        {/* Center: Nav links (desktop) */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-[#0B3A8D] transition-colors relative group"
            >
              {link.label}
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#0B3A8D] rounded-full group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </div>

        {/* Right: CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/login"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "text-slate-600 hover:text-[#0B3A8D] rounded-full",
            })}
          >
            Log In
          </Link>
          <a
            href="#contact"
            className={buttonVariants({
              size: "sm",
              className:
                "rounded-full bg-[#0B3A8D] hover:bg-[#0B3A8D]/90 shadow-sm transition-all hover:-translate-y-0.5",
            })}
          >
            Request Pilot
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 rounded-full hover:bg-slate-100 transition-colors"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mt-2 mx-2 bg-white/95 backdrop-blur border border-[#E5E7EB] rounded-2xl shadow-lg p-4 flex flex-col gap-3"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-slate-700 hover:text-[#0B3A8D] py-1 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex gap-2 pt-2 border-t border-[#E5E7EB]">
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "flex-1 rounded-full",
                })}
              >
                Log In
              </Link>
              <a
                href="#contact"
                className={buttonVariants({
                  size: "sm",
                  className: "flex-1 rounded-full bg-[#0B3A8D]",
                })}
              >
                Request Pilot
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

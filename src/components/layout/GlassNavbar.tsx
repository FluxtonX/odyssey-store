"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, ChevronRight, ShieldCheck, User, LogIn } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { motion, AnimatePresence } from "framer-motion";
import { getStoreAuthUrl } from "@/lib/authUrl";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";

export default function GlassNavbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("Member");
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [userInitials, setUserInitials] = useState("ME");
  const { items, openCartDrawer } = useCartStore();

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const checkNavbarAuth = () => {
    const token =
      localStorage.getItem("spoken_odyssey_token") ||
      localStorage.getItem("spokenOdysseyToken") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("token");

    const isAuthed = !!token;
    setIsAuthenticated(isAuthed);

    try {
      const rawUser =
        localStorage.getItem("spoken_odyssey_user") || localStorage.getItem("user");
      if (rawUser) {
        const user = JSON.parse(rawUser);
        const name = user.displayName || user.fullName || user.name || "Member";
        setUserName(name);
        const photo =
          user.photoURL ||
          user.photoUrl ||
          user.photo ||
          user.avatar ||
          user.picture ||
          user.image ||
          user.profilePicture ||
          null;
        if (photo) setUserPhoto(photo);
        const parts = name.trim().split(" ");
        setUserInitials(
          parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : name.substring(0, 2).toUpperCase()
        );
      }
    } catch (_) {}

    // Fetch latest user profile & photo from backend
    if (isAuthed && token) {
      fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success && resData.data) {
            const u = resData.data;
            const photo =
              u.photoURL ||
              u.photoUrl ||
              u.photo ||
              u.avatar ||
              u.picture ||
              u.image ||
              u.profilePicture ||
              null;
            if (photo) setUserPhoto(photo);
            const name = u.displayName || u.fullName || u.name || "Member";
            setUserName(name);
            const parts = name.trim().split(" ");
            setUserInitials(
              parts.length >= 2
                ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                : name.substring(0, 2).toUpperCase()
            );
            localStorage.setItem("spoken_odyssey_user", JSON.stringify(u));
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);

    checkNavbarAuth();
    window.addEventListener("spoken_auth_changed", checkNavbarAuth);
    window.addEventListener("storage", checkNavbarAuth);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("spoken_auth_changed", checkNavbarAuth);
      window.removeEventListener("storage", checkNavbarAuth);
    };
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Recording Glasses", href: "/product", badge: "In Stock" },
    { label: "Specifications", href: "/specs" },
    { label: "FAQ", href: "/faq" },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "py-3 bg-white/90 backdrop-blur-xl border-b border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
            : "py-5 bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Official Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
            <img
              src="/spoken.png"
              alt="Spoken Odyssey Logo"
              className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-gray-900 flex items-center gap-1.5">
                ODYSSEY <span className="text-[#2563EB] font-semibold text-[10px] px-2 py-0.5 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/20">STORE</span>
              </span>
              <span className="text-[9px] tracking-widest text-gray-500 uppercase font-semibold">Smart Glasses Vault</span>
            </div>
          </Link>

          {/* Desktop Nav Links with Order Now Color Active Styling */}
          <nav className="hidden md:flex items-center gap-2 p-1 bg-gray-100/70 backdrop-blur-md rounded-2xl border border-gray-200/60">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? "text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-[0_4px_14px_rgba(37,99,235,0.35)] scale-[1.02]"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/80"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase transition-all ${
                        active
                          ? "bg-white/25 text-white"
                          : "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20"
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {/* User Auth Profile Badge or Sign-In */}
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className={`flex items-center gap-2 p-1.5 pr-3 rounded-2xl border transition-all text-xs font-bold ${
                  pathname.startsWith("/dashboard")
                    ? "bg-[#2563EB]/10 border-[#2563EB]/40 text-[#2563EB] shadow-xs"
                    : "bg-gray-100/80 hover:bg-gray-200/80 border-gray-200 text-gray-800"
                }`}
                title="Account & Orders"
              >
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white flex items-center justify-center text-[11px] font-bold shadow-xs overflow-hidden shrink-0">
                  {userPhoto ? (
                    <img
                      src={userPhoto}
                      alt={userName}
                      className="w-full h-full object-cover"
                      onError={() => setUserPhoto(null)}
                    />
                  ) : (
                    userInitials
                  )}
                </span>
                <span className="hidden sm:inline">Orders</span>
              </Link>
            ) : (
              <a
                href={getStoreAuthUrl()}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200 transition-all text-xs font-semibold text-gray-700"
              >
                <LogIn size={14} className="text-[#2563EB]" />
                <span>Sign In</span>
              </a>
            )}

            {/* Cart Trigger */}
            <button
              onClick={openCartDrawer}
              className="relative p-2.5 rounded-2xl bg-gray-100/80 border border-gray-200 text-gray-800 hover:bg-[#2563EB]/10 hover:border-[#2563EB]/40 transition-all cursor-pointer active:scale-95 flex items-center gap-2"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={18} className="text-[#2563EB]" />
              <span className="hidden sm:inline font-semibold text-xs">Bag</span>
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white text-[11px] font-bold flex items-center justify-center shadow-md">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Order Now Primary CTA */}
            <Link
              href="/product"
              className="glass-button-primary hidden sm:flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide cursor-pointer"
            >
              <span>Order Now</span>
              <ChevronRight size={16} />
            </Link>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-2xl bg-gray-100 border border-gray-200 text-gray-700 hover:text-gray-900 transition cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-white/95 backdrop-blur-2xl md:hidden flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <div className="flex items-center gap-3">
                <img src="/spoken.png" alt="Spoken Odyssey Logo" className="h-8 w-auto object-contain" />
                <span className="font-bold text-base text-gray-900">ODYSSEY STORE</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-full bg-gray-100 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-3 py-6">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-lg font-bold p-3 rounded-2xl transition flex items-center justify-between ${
                      active
                        ? "text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-[0_4px_14px_rgba(37,99,235,0.3)]"
                        : "text-gray-800 hover:bg-gray-100"
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                        active ? "bg-white/20 text-white" : "bg-[#10B981]/10 text-[#10B981]"
                      }`}>
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <Link
                href="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-lg font-bold p-3 rounded-2xl transition flex items-center justify-between ${
                  pathname === "/cart"
                    ? "text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-[0_4px_14px_rgba(37,99,235,0.3)]"
                    : "text-gray-800 hover:bg-gray-100"
                }`}
              >
                <span>Shopping Bag</span>
                <span className="text-xs px-3 py-1 rounded-full bg-[#2563EB] text-white font-bold">{totalCartCount}</span>
              </Link>

              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-lg font-bold p-3 rounded-2xl transition flex items-center justify-between ${
                  pathname.startsWith("/dashboard")
                    ? "text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-[0_4px_14px_rgba(37,99,235,0.3)]"
                    : "text-gray-800 hover:bg-gray-100"
                }`}
              >
                <span>Order Dashboard</span>
              </Link>

              {!isAuthenticated ? (
                <a
                  href={getStoreAuthUrl()}
                  className="text-lg font-bold text-[#2563EB] p-3 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center gap-2"
                >
                  <LogIn size={20} />
                  <span>Sign In</span>
                </a>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-lg font-bold text-gray-900 p-3 rounded-2xl bg-gray-100 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
                    {userPhoto ? (
                      <img src={userPhoto} alt={userName} className="w-full h-full object-cover" />
                    ) : (
                      userInitials
                    )}
                  </div>
                  <span>{userName}</span>
                </Link>
              )}
            </nav>

            <div className="flex flex-col gap-4 border-t border-gray-200 pt-6">
              <Link
                href="/product"
                onClick={() => setIsMobileMenuOpen(false)}
                className="glass-button-primary w-full py-4 rounded-2xl font-semibold text-sm text-center flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25"
              >
                <span>Configure Glasses</span>
                <ChevronRight size={18} />
              </Link>
              <div className="flex items-center justify-center gap-2 text-xs text-gray-500 font-medium">
                <ShieldCheck size={14} className="text-[#10B981]" />
                <span>30-Day Money-Back Guarantee + 2-Year Warranty</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

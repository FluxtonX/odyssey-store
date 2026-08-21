"use client";

import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import HeroSection from "@/components/hero/HeroSection";
import ProductCard from "@/components/product/ProductCard";
import {
  RECORDING_GLASSES_PRODUCTS,
  RecordingGlassesProduct,
  GlassesVariant,
} from "@/data/products";
import { useCartStore } from "@/store/useCartStore";
import {
  Video,
  Lock,
  Cloud,
  Mountain,
  ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";

const PROFILE_AVATARS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80",
];

const BOTTOM_FEATURES = [
  {
    icon: Video,
    title: "Hands-free capture",
    desc: "Live in the moment.",
  },
  {
    icon: Lock,
    title: "Private & secure",
    desc: "Your data, your control.",
  },
  {
    icon: Cloud,
    title: "Seamless sync",
    desc: "Across all your devices.",
  },
  {
    icon: Mountain,
    title: "Made for life",
    desc: "Built to go everywhere.",
  },
];

export default function LandingPage() {
  const { addItem } = useCartStore();

  const handleQuickAdd = (
    product: RecordingGlassesProduct,
    variant?: GlassesVariant
  ) => {
    const targetVariant = variant || product.variants[0];
    addItem(
      product,
      targetVariant,
      product.storageOptions[0],
      product.lensOptions[0],
      1
    );
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-[#2563eb] selection:text-white relative">
      <GlassNavbar />
      <CartDrawer />

      {/* ── SECTION 1: HERO SECTION ── */}
      <HeroSection />

      {/* ── SECTION 2: CHOOSE YOUR GLASSES (Right below Hero) ── */}
      <section
        id="choose-glasses"
        className="py-16 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto relative z-10"
      >
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1a0a2e]">
            Choose your glasses
          </h2>

          <div className="flex items-center gap-2">
            <button
              aria-label="Scroll right"
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-slate-50 flex items-center justify-center text-gray-700 shadow-sm transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* 4 Glasses Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {RECORDING_GLASSES_PRODUCTS.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onQuickAdd={(p, v) => handleQuickAdd(p, v)}
            />
          ))}
        </div>

        {/* ── BOTTOM FEATURE & SOCIAL PROOF BAR ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12"
        >
          <div
            className="flex flex-col lg:flex-row items-center justify-between gap-6 rounded-3xl p-5 sm:px-7 sm:py-5 border"
            style={{
              background: "rgba(248, 250, 252, 0.85)",
              borderColor: "rgba(226, 232, 240, 0.9)",
            }}
          >
            {/* 4 Feature Items */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full lg:w-auto flex-1">
              {BOTTOM_FEATURES.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "rgba(79, 55, 255, 0.08)",
                      }}
                    >
                      <IconComponent size={16} style={{ color: "#4f37ff" }} />
                    </div>
                    <div className="leading-snug">
                      <p className="text-xs font-bold text-gray-900">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-gray-500 font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="h-8 w-[1px] bg-gray-200 hidden lg:block" />

            {/* Social Proof Avatars & Text */}
            <div className="flex items-center gap-3.5 flex-shrink-0">
              <div className="flex items-center -space-x-2">
                {PROFILE_AVATARS.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Odyssey member ${i + 1}`}
                    className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-xs"
                  />
                ))}
              </div>
              <div className="text-xs leading-snug">
                <p className="font-semibold text-gray-800">
                  Join thousands capturing extraordinary lives.
                </p>
                <p className="font-bold text-gray-900">
                  Be part of the <span style={{ color: "#4f37ff" }}>Odyssey.</span>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <GlassFooter />
    </div>
  );
}

"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Mic,
  Sparkles,
  Cloud,
  ArrowUpRight,
  ShieldCheck,
  Package,
} from "lucide-react";
import Link from "next/link";

const ease = [0.22, 1, 0.36, 1] as const;

const TOP_FEATURES = [
  {
    icon: Camera,
    title: "Capture",
    subtext: "Photo & video on the go",
  },
  {
    icon: Mic,
    title: "Voice Notes",
    subtext: "Record & save instantly",
  },
  {
    icon: Sparkles,
    title: "AI Assist",
    subtext: "Summarize, organize and tag moments",
  },
  {
    icon: Cloud,
    title: "Cloud Sync",
    subtext: "Secured stored. Always with you.",
  },
];

export default function HeroSection() {
  return (
    <section
      className="relative min-h-[90vh] lg:min-h-screen flex items-center overflow-hidden bg-slate-50 pt-20 pb-16"
    >
      {/* ── BACKGROUND IMAGE (odysseyhero.png - NO BLUR) ── */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/odysseyhero.png"
          alt="Spoken Odyssey AI Glasses Store"
          className="w-full h-full object-cover object-center"
        />
        {/* Soft, ultra-light background gradient mask for left text readability only */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.65) 35%, rgba(255,255,255,0.15) 60%, transparent 80%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full py-12 lg:py-20">
        
        {/* ── TOP RIGHT FEATURE CARDS ROW (4 icons) ── */}
        <div className="flex justify-end mb-8 lg:mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="hidden sm:grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-3xl"
          >
            {TOP_FEATURES.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2.5 px-3.5 rounded-2xl border"
                  style={{
                    background: "rgba(255, 255, 255, 0.85)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    borderColor: "rgba(255, 255, 255, 0.9)",
                    boxShadow:
                      "0 4px 16px -2px rgba(37,99,235,0.08), 0 2px 6px rgba(0,0,0,0.03)",
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "rgba(37,99,235,0.08)",
                      border: "1px solid rgba(37,99,235,0.15)",
                    }}
                  >
                    <IconComponent size={16} className="text-[#2563eb]" />
                  </div>
                  <div className="leading-tight min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-gray-500 font-medium truncate">
                      {item.subtext}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* ── HERO CONTENT GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Eyebrow, Title, Description, Shop Now CTA, Warranty card */}
          <motion.div
            className="lg:col-span-6 space-y-6 max-w-xl"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            {/* 1. Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
              className="space-y-0.5"
            >
              <p
                className="italic font-semibold text-base sm:text-lg"
                style={{ color: "#4f37ff" }}
              >
                See more. Capture more.
              </p>
              <p
                className="italic font-semibold text-base sm:text-lg flex items-center gap-1.5"
                style={{ color: "#4f37ff" }}
              >
                Remember everything.{" "}
                <span className="not-italic text-base" aria-hidden="true">
                  ♡
                </span>
              </p>
            </motion.div>

            {/* 2. Main Title */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease }}
            >
              <h1
                className="font-extrabold leading-[1.06] tracking-tight"
                style={{ fontSize: "clamp(2.8rem, 5.5vw, 5.2rem)" }}
              >
                <span className="text-[#0f172a]">AI Glasses</span>
                <br />
                <span className="text-[#2563eb]">Store.</span>
              </h1>
            </motion.div>

            {/* 3. Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease }}
              className="space-y-1 text-sm sm:text-base text-gray-600 font-medium leading-relaxed max-w-md"
            >
              <p>Capture life as it happens.</p>
              <p>Hands-free. Seamless. Smart.</p>
              <p>Designed for every journey.</p>
            </motion.div>

            {/* 4. Shop Now Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease }}
              className="pt-1"
            >
              <a
                id="hero-shop-now-btn"
                href="#choose-glasses"
                className="inline-flex items-center gap-2 rounded-full font-bold text-white text-sm px-8 py-3.5 transition-all duration-300 hover:-translate-y-0.5 active:scale-95 shadow-lg"
                style={{
                  background:
                    "linear-gradient(135deg, #2563eb 0%, #4f37ff 100%)",
                  boxShadow:
                    "0 10px 28px -4px rgba(37,99,235,0.38), 0 4px 10px -2px rgba(79,55,255,0.22)",
                }}
              >
                <span>Shop now</span>
                <ArrowUpRight size={16} strokeWidth={2.5} />
              </a>
            </motion.div>

            {/* 5. Bottom Warranty & Shipping Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.65, ease }}
              className="pt-3"
            >
              <div
                className="inline-flex flex-wrap items-center gap-6 rounded-2xl px-5 py-3.5 border"
                style={{
                  background: "rgba(255, 255, 255, 0.90)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  borderColor: "rgba(37, 99, 235, 0.12)",
                  boxShadow:
                    "0 8px 24px -4px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.02)",
                }}
              >
                {/* 2 Year Warranty */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-gray-700 flex-shrink-0">
                    <ShieldCheck size={16} />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-gray-900">
                      2 Year warranty
                    </p>
                    <p className="text-[11px] text-gray-500 font-medium">
                      Built to last.
                    </p>
                  </div>
                </div>

                <div className="h-6 w-[1px] bg-gray-200 hidden sm:block" />

                {/* Free Shipping */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-gray-700 flex-shrink-0">
                    <Package size={16} />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-gray-900">
                      Free shipping
                    </p>
                    <p className="text-[11px] text-gray-500 font-medium">
                      Worldwide.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Empty space allowing the 3D glasses artwork in odysseyhero.png to shine through clearly */}
          <div className="hidden lg:block lg:col-span-6" />
        </div>

      </div>
    </section>
  );
}

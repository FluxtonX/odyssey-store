"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import ScrollReveal from "@/components/animation/ScrollReveal";
import { W660_FLAGSHIP_SPECS } from "@/data/w660Specs";
import { useCartStore } from "@/store/useCartStore";
import { RECORDING_GLASSES_PRODUCTS } from "@/data/products";
import {
  Cpu,
  Camera,
  Volume2,
  Globe,
  BatteryCharging,
  Box,
  Layers,
  Sparkles,
  Shield,
  Zap,
  Glasses,
  Heart,
  BookOpen,
  ArrowRight,
  Package,
  Search,
  Aperture,
  Languages,
  Feather,
  ShieldCheck,
} from "lucide-react";

export default function SpecsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const flagshipProduct = RECORDING_GLASSES_PRODUCTS[0];
  const { addItem, openCartDrawer } = useCartStore();

  const handleOrderNow = async () => {
    await addItem(
      flagshipProduct,
      flagshipProduct.variants[0],
      flagshipProduct.storageOptions[0],
      flagshipProduct.lensOptions[0],
      1,
      "set"
    );
    openCartDrawer();
  };

  // Hero Stat Icon Resolver
  const getStatIcon = (iconName: string) => {
    switch (iconName) {
      case "Aperture":
        return <Aperture size={16} strokeWidth={2.2} />;
      case "Cpu":
        return <Cpu size={16} strokeWidth={2.2} />;
      case "Languages":
        return <Languages size={16} strokeWidth={2.2} />;
      case "BatteryCharging":
        return <BatteryCharging size={16} strokeWidth={2.2} />;
      case "Feather":
        return <Feather size={16} strokeWidth={2.2} />;
      case "ShieldCheck":
        return <ShieldCheck size={16} strokeWidth={2.2} />;
      default:
        return <Sparkles size={16} strokeWidth={2.2} />;
    }
  };

  // Category Icon Resolver
  const getCategoryIcon = (iconName: string, size = 16) => {
    switch (iconName) {
      case "Cpu":
        return <Cpu size={size} className="text-[#2563EB]" />;
      case "Camera":
        return <Camera size={size} className="text-[#2563EB]" />;
      case "Volume2":
        return <Volume2 size={size} className="text-[#2563EB]" />;
      case "Globe":
        return <Globe size={size} className="text-[#2563EB]" />;
      case "BatteryCharging":
        return <BatteryCharging size={size} className="text-[#2563EB]" />;
      case "Box":
        return <Box size={size} className="text-[#2563EB]" />;
      default:
        return <Layers size={size} className="text-[#2563EB]" />;
    }
  };

  const getBoxItemIcon = (iconName: string) => {
    switch (iconName) {
      case "Glasses":
        return <Glasses size={20} className="text-[#2563EB]" />;
      case "Zap":
        return <Zap size={20} className="text-amber-500" />;
      case "Shield":
        return <Shield size={20} className="text-emerald-500" />;
      case "Sparkles":
        return <Sparkles size={20} className="text-[#4A3AFF]" />;
      case "Heart":
        return <Heart size={20} className="text-rose-500" />;
      case "BookOpen":
        return <BookOpen size={20} className="text-cyan-500" />;
      case "Package":
        return <Package size={20} className="text-indigo-500" />;
      default:
        return <Box size={20} className="text-[#2563EB]" />;
    }
  };

  // Filtered categories
  const filteredCategories = useMemo(() => {
    let list = W660_FLAGSHIP_SPECS.categories;

    if (activeTab !== "all") {
      list = list.filter((cat) => cat.id === activeTab);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list
        .map((cat) => {
          const matchingSpecs = cat.specs.filter(
            (s) =>
              s.label.toLowerCase().includes(q) ||
              s.value.toLowerCase().includes(q)
          );
          return { ...cat, specs: matchingSpecs };
        })
        .filter((cat) => cat.specs.length > 0);
    }

    return list;
  }, [activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-800 selection:bg-[#2563EB] selection:text-white relative font-sans antialiased">
      <GlassNavbar />
      <CartDrawer />

      {/* --- HERO BANNER --- */}
      <section className="relative pt-32 pb-12 md:pt-36 md:pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center">
        {/* Model Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 border border-blue-200/80 text-[#2563EB] text-xs font-semibold tracking-wide mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          <span>Model W660 &bull; Technical Specifications</span>
        </div>

        {/* Clean Headline */}
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 font-display">
          SpokenOdyssey W660
        </h1>
        <p className="mt-3 text-slate-500 text-sm sm:text-base max-w-xl mx-auto font-normal leading-relaxed">
          AI-Powered Smart Glasses featuring Sony 20MP 4K optics, dual-chip processing, 139-language real-time translation, and featherweight 49g durability.
        </p>

        {/* Quick Order Button */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={handleOrderNow}
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs sm:text-sm shadow-sm transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
          >
            <span>Order Model W660 &bull; $349</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* --- 6 IMPROVED REFINED STATS CARDS WITH EXACT GRAPHIC DESIGNER ICONS --- */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 text-left">
          {W660_FLAGSHIP_SPECS.heroMetrics.map((metric, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group"
            >
              {/* Top Row: Icon Badge + Label */}
              <div className="flex items-center gap-2 mb-2">
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border shadow-xs ${metric.badgeColor}`}>
                  {getStatIcon(metric.iconName)}
                </div>
                <span className="text-[11px] font-medium text-slate-400 truncate">
                  {metric.label}
                </span>
              </div>

              {/* Middle: Crisp Metric Number */}
              <div className="my-1">
                <span className="text-xl sm:text-[22px] font-semibold text-slate-900 font-display tracking-tight group-hover:text-[#2563EB] transition-colors">
                  {metric.value}
                </span>
              </div>

              {/* Bottom: Refined Subtext */}
              <span className="text-xs text-slate-500 font-normal leading-snug line-clamp-1">
                {metric.sub}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* --- CATALOG MATRIX SPECIFICATIONS --- */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Domain Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "all"
                  ? "bg-[#2563EB] text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              All Specs
            </button>
            {W660_FLAGSHIP_SPECS.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeTab === cat.id
                    ? "bg-[#2563EB] text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {getCategoryIcon(cat.iconName, 13)}
                <span>{cat.categoryName}</span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search specifications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white border border-slate-200 focus:border-[#2563EB] outline-none text-xs text-slate-800 placeholder-slate-400 transition"
            />
          </div>
        </div>

        {/* Clean Spec Domain Cards */}
        <div className="space-y-6">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-4"
            >
              {/* Category Title */}
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="p-1.5 rounded-lg bg-blue-50">
                  {getCategoryIcon(category.iconName, 18)}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 font-display">
                    {category.categoryName}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {category.description}
                  </p>
                </div>
              </div>

              {/* Clean Spec Rows Table */}
              <div className="divide-y divide-slate-100">
                {category.specs.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
                  >
                    <div className="w-full sm:w-1/3 shrink-0 flex items-center gap-1.5">
                      <span className="text-xs font-medium text-slate-500">
                        {item.label}
                      </span>
                      {item.highlight && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-[#2563EB]">
                          Key
                        </span>
                      )}
                    </div>
                    <div className="w-full sm:w-2/3 text-xs sm:text-sm text-slate-900 font-normal">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- IN THE BOX ACCESSORIES --- */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 font-display">
            In The Box
          </h2>
          <p className="text-xs text-slate-500">
            Standard package contents included with every SpokenOdyssey W660.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {W660_FLAGSHIP_SPECS.inTheBox.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  {getBoxItemIcon(item.icon)}
                </div>
                <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-full">
                  {item.quantity}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- BOTTOM ORDER CALLOUT --- */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 shadow-xs space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 font-display">
            Get Your SpokenOdyssey W660
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto font-normal">
            Includes free worldwide express courier shipping, 30-day trial, and 1-year warranty.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={handleOrderNow}
              className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs sm:text-sm shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              Order Now &bull; $349
            </button>
            <Link
              href="/product"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs sm:text-sm transition-all cursor-pointer"
            >
              View 3D Model
            </Link>
          </div>
        </div>
      </section>

      <GlassFooter />
    </div>
  );
}

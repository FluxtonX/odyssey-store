"use client";

import { useState } from "react";
import { RecordingGlassesProduct, GlassesVariant } from "@/data/products";
import { Camera, Battery, ShoppingCart, Droplets, Feather } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface ProductCardProps {
  product: RecordingGlassesProduct;
  onQuickAdd: (product: RecordingGlassesProduct, variant: GlassesVariant) => void;
}

export default function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState<GlassesVariant>(
    product.variants[0]
  );

  const isPopular = product.popular || product.badge === "Most Popular";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -4 }}
      className="relative flex flex-col justify-between rounded-3xl bg-white p-5 transition-all duration-300 border shadow-sm hover:shadow-xl"
      style={{
        borderColor: isPopular ? "#4f37ff" : "rgba(226, 232, 240, 0.8)",
        boxShadow: isPopular
          ? "0 12px 35px -8px rgba(79, 55, 255, 0.18)"
          : "0 4px 20px rgba(0, 0, 0, 0.04)",
      }}
    >
      {/* Most Popular Badge */}
      {isPopular && (
        <div className="absolute -top-3.5 right-6 z-10">
          <span
            className="text-[11px] font-bold text-white rounded-full px-3.5 py-1 shadow-md"
            style={{
              background: "linear-gradient(135deg, #3521dc 0%, #4f37ff 100%)",
            }}
          >
            Most Popular
          </span>
        </div>
      )}

      {/* Top Image & Details */}
      <div>
        {/* Product Image */}
        <Link href="/product" className="block relative w-full aspect-[4/3] rounded-2xl bg-slate-50 overflow-hidden mb-4 group cursor-pointer">
          <img
            src={product.images.hero}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Product Name & Subtitle */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-lg font-extrabold text-[#1a0a2e] leading-snug">
              {product.name}
            </h3>
            <p className="text-xs text-gray-500 font-medium">{product.tagline}</p>
          </div>

          {/* Color Swatch Dots */}
          <div className="flex items-center gap-1.5 pt-1">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                title={variant.colorName}
                className={`w-3.5 h-3.5 rounded-full transition-all border ${
                  selectedVariant.id === variant.id
                    ? "ring-2 ring-[#4f37ff] ring-offset-1 scale-110"
                    : "opacity-75 hover:opacity-100"
                }`}
                style={{ backgroundColor: variant.colorHex }}
              />
            ))}
          </div>
        </div>

        {/* Key Specs Row */}
        <div className="space-y-2 my-4 pt-2 border-t border-gray-100 text-xs">
          {/* Spec 1: Camera / Feature */}
          <div className="flex items-center gap-2.5 text-gray-700">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(79, 55, 255, 0.08)" }}
            >
              {product.specs.videoResolution.includes("Water") ? (
                <Droplets size={14} style={{ color: "#4f37ff" }} />
              ) : product.specs.videoResolution.includes("Light") ? (
                <Feather size={14} style={{ color: "#4f37ff" }} />
              ) : (
                <Camera size={14} style={{ color: "#4f37ff" }} />
              )}
            </div>
            <div className="leading-snug">
              <p className="font-bold text-gray-900">
                {product.specs.videoResolution}
              </p>
              {product.specs.cameraSpecSub && (
                <p className="text-[11px] text-gray-500">
                  {product.specs.cameraSpecSub}
                </p>
              )}
            </div>
          </div>

          {/* Spec 2: Battery */}
          <div className="flex items-center gap-2.5 text-gray-700">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(79, 55, 255, 0.08)" }}
            >
              <Battery size={14} style={{ color: "#4f37ff" }} />
            </div>
            <div className="leading-snug">
              <p className="font-bold text-gray-900">
                {product.specs.battery}
              </p>
              {product.specs.batterySpecSub && (
                <p className="text-[11px] text-gray-500">
                  {product.specs.batterySpecSub}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Price & Add to Cart CTA */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <span className="text-2xl font-extrabold text-[#1a0a2e]">
            ${product.basePrice}
          </span>
        </div>

        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product, selectedVariant);
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-1.5 font-bold text-white text-xs px-4 py-2.5 rounded-full transition-all duration-200 shadow-md cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #3521dc 0%, #4f37ff 100%)",
            boxShadow: "0 4px 14px -2px rgba(79, 55, 255, 0.4)",
          }}
        >
          Add to cart
          <ShoppingCart size={13} />
        </motion.button>
      </div>
    </motion.div>
  );
}

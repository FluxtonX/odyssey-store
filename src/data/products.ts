export interface GlassesVariant {
  id: string;
  name: string;
  colorHex: string;
  colorName: string;
  badge?: string;
}

export interface GlassesStorage {
  id: string;
  size: string;
  priceAdd: number;
  description: string;
  name?: string;
}

export interface GlassesLens {
  id: string;
  name: string;
  priceAdd: number;
  type: string;
}

export interface RecordingGlassesProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  badge: string;
  rating: number;
  reviewsCount: number;
  basePrice: number;
  originalPrice: number;
  description: string;
  popular?: boolean;
  features: string[];
  specs: {
    videoResolution: string;
    audio: string;
    battery: string;
    weight: string;
    connectivity: string;
    waterResistance: string;
    cameraSpecSub?: string;
    batterySpecSub?: string;
  };
  variants: GlassesVariant[];
  storageOptions: GlassesStorage[];
  lensOptions: GlassesLens[];
  images: {
    hero: string;
    front: string;
    side: string;
    lifestyle: string;
    angle3D: string;
  };
  hardwareHotspots: {
    id: string;
    title: string;
    description: string;
    x: number;
    y: number;
  }[];
}

export const RECORDING_GLASSES_PRODUCTS: RecordingGlassesProduct[] = [
  {
    id: "odyssey-one",
    slug: "odyssey-one",
    name: "Odyssey One",
    tagline: "Everyday AI Glasses",
    badge: "Most Popular",
    popular: true,
    rating: 4.9,
    reviewsCount: 1420,
    basePrice: 299,
    originalPrice: 349,
    description:
      "Everyday Smart AI Glasses with 1080p camera, 8MP photo capture, and all-day battery life for capturing daily moments.",
    features: [
      "1080p Camera with 8MP Photo Sensor",
      "8 Hours Active Battery Life with Charging Case",
      "Open-Ear Acoustic Micro Drivers",
      "Dual Microphone ENC Array",
      "Featherweight TR Frame",
    ],
    specs: {
      videoResolution: "1080p Camera",
      cameraSpecSub: "8MP Photo",
      battery: "8H Battery",
      batterySpecSub: "All-day power",
      audio: "Dual ENC Mics",
      weight: "42g",
      connectivity: "Bluetooth 5.3",
      waterResistance: "IPX4 Weather Resistant",
    },
    variants: [
      { id: "classic-black", name: "Classic Black", colorHex: "#111827", colorName: "Classic Black", badge: "Most Popular" },
      { id: "slate-gray", name: "Slate Gray", colorHex: "#6B7280", colorName: "Slate Gray" },
    ],
    storageOptions: [
      { id: "64gb", size: "64 GB", priceAdd: 0, description: "Standard Storage" },
      { id: "128gb", size: "128 GB", priceAdd: 49, description: "Extended Storage" },
    ],
    lensOptions: [
      { id: "blue-light", name: "Blue-Light Filter", priceAdd: 0, type: "Standard Lens" },
      { id: "polarized", name: "Polarized Sun UV400", priceAdd: 29, type: "Sun Protection" },
    ],
    images: {
      hero: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
      front: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
      side: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
      lifestyle: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      angle3D: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
    },
    hardwareHotspots: [],
  },
  {
    id: "odyssey-pro",
    slug: "odyssey-pro",
    name: "Odyssey Pro",
    tagline: "Creator Edition",
    badge: "Creator Edition",
    popular: false,
    rating: 4.9,
    reviewsCount: 980,
    basePrice: 399,
    originalPrice: 449,
    description:
      "4K Ultra-HD optics and 12-hour extended battery life designed for content creators and high-end video recording.",
    features: [
      "4K Ultra HD Camera with EIS Optical Stabilization",
      "12 Hours Extended Battery Life",
      "Spatial Audio Recording with 4-Mic Array",
      "AI Highlighting & Instant Transfer",
    ],
    specs: {
      videoResolution: "4K Camera",
      cameraSpecSub: "Ultra HD",
      battery: "12H Battery",
      batterySpecSub: "Extended power",
      audio: "Spatial Audio 4 Mics",
      weight: "48g",
      connectivity: "Wi-Fi 6 + Bluetooth 5.3",
      waterResistance: "IP65 Weather Resistant",
    },
    variants: [
      { id: "midnight-black", name: "Midnight Black", colorHex: "#0F172A", colorName: "Midnight Black" },
      { id: "iridescent-purple", name: "Iridescent Lens Black", colorHex: "#6B21A8", colorName: "Iridescent Purple" },
    ],
    storageOptions: [
      { id: "128gb", size: "128 GB", priceAdd: 0, description: "Standard Creator Storage" },
      { id: "256gb", size: "256 GB", priceAdd: 79, description: "Maximum Storage" },
    ],
    lensOptions: [
      { id: "polarized", name: "Polarized Creator Sun", priceAdd: 0, type: "Creator Sun Lens" },
      { id: "clear", name: "Clear Blue-Light Filter", priceAdd: 0, type: "Indoor Screen Lens" },
    ],
    images: {
      hero: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      front: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      side: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
      lifestyle: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      angle3D: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    },
    hardwareHotspots: [],
  },
  {
    id: "odyssey-explore",
    slug: "odyssey-explore",
    name: "Odyssey Explore",
    tagline: "Adventure Edition",
    badge: "Adventure Edition",
    popular: false,
    rating: 4.8,
    reviewsCount: 750,
    basePrice: 349,
    originalPrice: 399,
    description:
      "Water-resistant IPX5 build with 10-hour battery power for intense outdoor adventures, hiking, and travel.",
    features: [
      "IPX5 Water & Sweat Resistance",
      "10 Hours Battery Power Built for Adventure",
      "Action Stabilization Camera",
      "High-Contrast Blue Mirror Lenses",
    ],
    specs: {
      videoResolution: "Water Resistant",
      cameraSpecSub: "IPX5",
      battery: "10H Battery",
      batterySpecSub: "Built for adventure",
      audio: "Dual Noise-Shield Mics",
      weight: "46g",
      connectivity: "Bluetooth 5.3",
      waterResistance: "IPX5 Waterproof",
    },
    variants: [
      { id: "ocean-blue", name: "Ocean Blue Shield", colorHex: "#2563EB", colorName: "Ocean Blue" },
      { id: "stealth-black", name: "Stealth Black", colorHex: "#111827", colorName: "Stealth Black" },
    ],
    storageOptions: [
      { id: "64gb", size: "64 GB", priceAdd: 0, description: "Adventure Storage" },
      { id: "128gb", size: "128 GB", priceAdd: 49, description: "Pro Storage" },
    ],
    lensOptions: [
      { id: "blue-mirror", name: "Blue Iridium Mirror", priceAdd: 0, type: "Anti-Glare Lens" },
    ],
    images: {
      hero: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
      front: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
      side: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      lifestyle: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      angle3D: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
    },
    hardwareHotspots: [],
  },
  {
    id: "odyssey-light",
    slug: "odyssey-light",
    name: "Odyssey Light",
    tagline: "Ultra Lightweight",
    badge: "Ultra Lightweight",
    popular: false,
    rating: 4.9,
    reviewsCount: 520,
    basePrice: 249,
    originalPrice: 289,
    description:
      "Ultra-lightweight feather frame weighing only 28g for all-day invisible comfort and effortless recording.",
    features: [
      "Ultra Lightweight (Only 28g)",
      "8 Hours Battery Life for All-Day Comfort",
      "Transparent Crystal Acetate Frame",
      "Smart Touch Control Temples",
    ],
    specs: {
      videoResolution: "Ultra Light",
      cameraSpecSub: "Only 28g",
      battery: "8H Battery",
      batterySpecSub: "All-day comfort",
      audio: "Stereo Micro-Drivers",
      weight: "28g",
      connectivity: "Bluetooth 5.3",
      waterResistance: "IPX4 Weather Resistant",
    },
    variants: [
      { id: "crystal-clear", name: "Crystal Clear", colorHex: "#E5E7EB", colorName: "Crystal Clear" },
      { id: "warm-bronze", name: "Warm Bronze", colorHex: "#B45309", colorName: "Warm Bronze" },
      { id: "onyx", name: "Onyx Black", colorHex: "#111827", colorName: "Onyx Black" },
    ],
    storageOptions: [
      { id: "64gb", size: "64 GB", priceAdd: 0, description: "Standard Storage" },
      { id: "128gb", size: "128 GB", priceAdd: 39, description: "Expanded Storage" },
    ],
    lensOptions: [
      { id: "bronze-tint", name: "Bronze Sun Tint", priceAdd: 0, type: "Sun Protection" },
      { id: "clear", name: "Clear Blue-Light Filter", priceAdd: 0, type: "Screen Lens" },
    ],
    images: {
      hero: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      front: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      side: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
      lifestyle: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
      angle3D: "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80",
    },
    hardwareHotspots: [],
  },
];

export { W660_FLAGSHIP_SPECS } from "./w660Specs";

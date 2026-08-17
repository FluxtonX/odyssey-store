export interface TechnicalSpecItem {
  label: string;
  value: string;
  highlight?: boolean;
  subtext?: string;
}

export interface SpecCategory {
  id: string;
  categoryName: string;
  iconName: string;
  description: string;
  specs: TechnicalSpecItem[];
}

export interface InTheBoxItem {
  name: string;
  description: string;
  quantity: string;
  icon: string;
}

export const W660_FLAGSHIP_SPECS = {
  modelNumber: "W660",
  modelName: "SpokenOdyssey W660 Flagship Smart Glasses",
  tagline: "AI-Powered Photo & Video Translation Smart Glasses",
  companionApp: "HeyCyan",
  heroMetrics: [
    {
      label: "Camera Optics",
      value: "20 MP",
      sub: "Sony IMX388D 4K Lens",
      iconName: "Aperture",
      badgeColor: "bg-blue-50 text-[#2563EB] border-blue-100",
    },
    {
      label: "Dual Chipset",
      value: "JL7018F+V881",
      sub: "Low-Power & Low-Latency",
      iconName: "Cpu",
      badgeColor: "bg-indigo-50 text-[#4F46E5] border-indigo-100",
    },
    {
      label: "AI Translation",
      value: "139 Langs",
      sub: "Live Voice & Text Sync",
      iconName: "Languages",
      badgeColor: "bg-emerald-50 text-[#059669] border-emerald-100",
    },
    {
      label: "Battery Stamina",
      value: "10h / 7d+",
      sub: "290 mAh High Density",
      iconName: "BatteryCharging",
      badgeColor: "bg-amber-50 text-[#D97706] border-amber-100",
    },
    {
      label: "Frame Weight",
      value: "49 g",
      sub: "TR Tough Ultra-Light",
      iconName: "Feather",
      badgeColor: "bg-sky-50 text-[#0284C7] border-sky-100",
    },
    {
      label: "Protection",
      value: "IP66",
      sub: "Dust Tight & Waterproof",
      iconName: "ShieldCheck",
      badgeColor: "bg-teal-50 text-[#0D9488] border-teal-100",
    },
  ],
  keyFunctionPoints: [
    {
      id: 1,
      title: "20MP Sony IMX388D 4K Camera",
      description: "20-megapixel ultra-high-definition lens with 4K video capture, low-light optimization, and instant photo capture.",
    },
    {
      id: 2,
      title: "EIS + 6-Axis Dual Image Stabilization",
      description: "Equipped with electronic image stabilization (EIS) combined with 6-axis hardware stabilization for shake-free action video.",
    },
    {
      id: 3,
      title: "JieLi+ QuanZhi Dual Core Processing",
      description: "JL7018F main control chip paired with V881 coprocessor for low-power, low-latency AI processing and high-speed Wi-Fi.",
    },
    {
      id: 4,
      title: "AI Voice Assistant & Live Q&A",
      description: "Voice-activated AI assistant capable of object recognition via photos, real-time intelligent Q&A, and hands-free control.",
    },
    {
      id: 5,
      title: "139-Language AI Translation",
      description: "Bidirectional voice and text translation across 139 international languages and dialects with HeyCyan companion app.",
    },
    {
      id: 6,
      title: "High-Speed Wi-Fi Media Transfer",
      description: "Instant Wi-Fi-based image and video transmission directly to mobile devices without compressing quality.",
    },
    {
      id: 7,
      title: "0820 Subwoofer & Bone Conduction Audio",
      description: "0820 ultra-linear subwoofer with bone conduction technology for precise sound localization and private listening.",
    },
    {
      id: 8,
      title: "ENC Dual-Microphone Noise Cancellation",
      description: "Dual beamforming microphones with ENC ambient noise reduction and anti-interference for crystal-clear calls.",
    },
    {
      id: 9,
      title: "Slide-Touch & Dual Physical Controls",
      description: "Slide to adjust volume, single-touch playback control, and dual tactile buttons for intuitive operation.",
    },
    {
      id: 10,
      title: "Proximity Sensor & Wear Detection",
      description: "Intelligent infrared proximity sensor automatically detects when glasses are worn or removed to pause/resume playback.",
    },
    {
      id: 11,
      title: "Anti-Camera-Sniffing Privacy Protection",
      description: "Hardware-level privacy architecture prevents unauthorized camera access and sneak photography.",
    },
    {
      id: 12,
      title: "IP66 Rugged Weatherproof & 49g Featherweight",
      description: "TR tough impact-resistant body with IP66 dust, water, and sweat resistance, weighing only 49 grams.",
    },
  ],
  categories: [
    {
      id: "basic",
      categoryName: "Core System & Architecture",
      iconName: "Cpu",
      description: "Next-gen dual processing chips, RAM, and wireless high-speed transmission architecture.",
      specs: [
        { label: "Product Model", value: "W660", highlight: true },
        { label: "Master Processing Chip", value: "JL7018F (JieLi+ QuanZhi)", highlight: true },
        { label: "Coprocessor Chip", value: "V881 (Low-power, low-latency)" },
        { label: "RAM / Internal Storage", value: "4GB (Bit: 32G)", highlight: true },
        { label: "Wi-Fi Protocol", value: "High-Speed Wi-Fi Media Transfer (Photos, 4K Videos, Audio Notes)" },
        { label: "Companion Mobile App", value: "HeyCyan (iOS & Android)", highlight: true },
        { label: "Bluetooth Protocol", value: "Bluetooth 5.3 Low Energy + High-Def Audio Calling" },
        { label: "Wear Detection", value: "Optical Proximity Sensor (Auto Play/Pause)" },
      ],
    },
    {
      id: "optics",
      categoryName: "Camera, Optics & Imaging",
      iconName: "Camera",
      description: "Sony 20MP sensor, 4K video recording, dual stabilization, and hardware privacy shield.",
      specs: [
        { label: "Camera Sensor", value: "Sony IMX388D Ultra-HD Optical Sensor", highlight: true },
        { label: "Photo Resolution", value: "20-Megapixel (Ultra-High Definition)", highlight: true },
        { label: "Video Recording", value: "4K Ultra-HD Video Capture (3840×2160)" },
        { label: "Stabilization (Debounce)", value: "EIS + 6-Axis Dual Image Stabilization (Optical + Electronic)", highlight: true },
        { label: "AI Vision Capabilities", value: "AI Photo-Based Object Recognition & Visual Q&A" },
        { label: "Privacy Protection", value: "Hardware-Level Anti-Camera-Sniffing & On-Air Capture Indicator" },
        { label: "Media Modes", value: "Photo Capture, 4K Video Recording, High-Fidelity Audio Notes" },
      ],
    },
    {
      id: "acoustics",
      categoryName: "Audio, Mics & Controls",
      iconName: "Volume2",
      description: "0820 subwoofer, bone conduction sound localization, and ENC dual-mic noise reduction.",
      specs: [
        { label: "Speaker Driver", value: "0820 Ultra-Linear Subwoofer Chamber", highlight: true },
        { label: "Acoustic Technology", value: "Bone Conduction Sound Localization (Private Directional Audio)" },
        { label: "Microphone Array", value: "ENC Dual Microphones with Active Noise Cancellation", highlight: true },
        { label: "Noise Reduction", value: "Anti-Interference Environmental Wind & Ambient Filter" },
        { label: "Manipulation Mode", value: "Material Physical Button + Sliding Touch Control + App Sync", highlight: true },
        { label: "Touch Gestures", value: "Slide on temple to adjust volume; tap to play, pause, or switch modes" },
        { label: "Voice Activation", value: "Hands-free AI voice wake-up and continuous voice command recognition" },
      ],
    },
    {
      id: "ai_translation",
      categoryName: "AI Intelligence & Languages",
      iconName: "Globe",
      description: "Intelligent Q&A assistant with real-time translation across 139 international languages.",
      specs: [
        { label: "AI Real-Time Translation", value: "Supports 139 International Languages & Regional Dialects", highlight: true },
        { label: "AI Assistant Engine", value: "Intelligent Q&A Interaction, Instant Knowledge Search, Object ID" },
        { label: "App UI Languages (30+)", value: "English, Spanish, French, German, Italian, Urdu, Hindi, Arabic, Chinese, Japanese, Russian, Portuguese, Turkish, etc.", highlight: true },
        { label: "Translation Modes", value: "Bidirectional Real-Time Voice Translation & Photo OCR Translation" },
        { label: "Companion Platform", value: "HeyCyan AI Engine with Generational Memory Vault Sync" },
      ],
    },
    {
      id: "power_materials",
      categoryName: "Battery, Materials & Durability",
      iconName: "BatteryCharging",
      description: "High-density 290mAh polymer battery, IP66 waterproof rating, and TR tough build.",
      specs: [
        { label: "Battery Type", value: "High-Density Polymer Lithium-Ion Battery", highlight: true },
        { label: "Battery Capacity", value: "290 mAh", highlight: true },
        { label: "Charging Interface", value: "Type-C Fast Charging Port" },
        { label: "Music Playback Endurance", value: "Approx. 10 Hours Continuous Playback", highlight: true },
        { label: "Standby Time", value: "7+ Days Ultra-Low Power Standby" },
        { label: "Frame Material", value: "TR Tough Impact-Resistant Polymer + Sprayed Matte Black" },
        { label: "Hinge Construction", value: "Dual-Metal Elastic Hinge (High Fatigue Resistance)" },
        { label: "Waterproof / Ingress", value: "IP66 Dust Tight, Water Resistant, and Sweatproof", highlight: true },
        { label: "Total Frame Weight", value: "49 g (Ultra-Lightweight Ergonomic Balance)", highlight: true },
      ],
    },
    {
      id: "lenses_packaging",
      categoryName: "Lenses, Dimensions & Packaging",
      iconName: "Box",
      description: "Detachable 3-in-1 lens configurations, precise dimensions, and complete box contents.",
      specs: [
        { label: "Body Color & Finish", value: "Matte Black with Sprayed Satin Texture" },
        { label: "Lens Configurations", value: "3 Detachable Types: Blue Light Protection, UV Sunglasses, Tintable/Photochromic", highlight: true },
        { label: "Prescription Compatibility", value: "Supports custom myopia lenses, bifocals, and reading glasses" },
        { label: "Glasses Dimensions", value: "155 mm × 55 mm (Frame Length × Height)", highlight: true },
        { label: "Color Gift Box Size", value: "164 mm × 70 mm × 56 mm" },
        { label: "Outer Shipping Carton", value: "365 mm × 345 mm × 328 mm" },
      ],
    },
  ],
  appLanguages: [
    "English", "Spanish", "French", "German", "Italian", "Portuguese", "Urdu", "Hindi",
    "Arabic", "Russian", "Simplified Chinese", "Traditional Chinese", "Japanese", "Korean",
    "Turkish", "Dutch", "Indonesian", "Thai", "Vietnamese", "Bengali", "Hebrew", "Greek",
    "Czech", "Slovak", "Slovenian", "Romanian", "Finnish", "Danish", "Hungarian", "Croatian",
    "Malay", "Swedish", "Polish", "Ukrainian"
  ],
  inTheBox: [
    {
      name: "SpokenOdyssey W660 Smart Glasses",
      description: "Flagship 20MP 4K smart glasses with TR tough matte black frame and dual-metal elastic hinges.",
      quantity: "1 Pair",
      icon: "Glasses",
    },
    {
      name: "Fast Type-C Charging Cable",
      description: "Reinforced high-speed charging and data sync cable.",
      quantity: "1 Unit",
      icon: "Zap",
    },
    {
      name: "Luxury Protective Storage Bag",
      description: "Soft velvet interior with shockproof hard-shell exterior.",
      quantity: "1 Case",
      icon: "Shield",
    },
    {
      name: "Microfiber Cleaning Cloth",
      description: "High-density optical fabric for scratch-free lens care.",
      quantity: "1 Cloth",
      icon: "Sparkles",
    },
    {
      name: "Ergonomic Silicone Ear Pads",
      description: "Hypoallergenic replacement pads for personalized comfort during extended wear.",
      quantity: "2 Pads",
      icon: "Heart",
    },
    {
      name: "User Manual (8 Languages)",
      description: "Comprehensive quick-start guide and safety documentation printed in 8 languages.",
      quantity: "1 Booklet",
      icon: "BookOpen",
    },
    {
      name: "Premium Gift Packaging Box",
      description: "Custom-fitted embossed presentation box with precision foam cutouts.",
      quantity: "1 Box",
      icon: "Package",
    },
  ],
};

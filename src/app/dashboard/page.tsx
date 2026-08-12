"use client";

import { useState, useEffect } from "react";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import { Package, ShieldCheck, MapPin, Clock, ChevronRight, Truck, CheckCircle2, Box } from "lucide-react";
import Link from "next/link";
import { ordersApi, StoreOrder } from "@/lib/api";
import { getStoreAuthUrl } from "@/lib/authUrl";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING_PAYMENT: { label: "Awaiting Payment", color: "text-amber-600 bg-amber-50 border-amber-200" },
  PAID: { label: "Payment Confirmed", color: "text-[#2563EB] bg-[#2563EB]/10 border-[#2563EB]/20" },
  PROCESSING: { label: "Processing & Optical Preparation", color: "text-amber-600 bg-amber-50 border-amber-200" },
  PACKED: { label: "Packed & Ready", color: "text-purple-600 bg-purple-50 border-purple-200" },
  SHIPPED: { label: "Shipped", color: "text-blue-600 bg-blue-50 border-blue-200" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "text-orange-600 bg-orange-50 border-orange-200" },
  DELIVERED: { label: "Delivered", color: "text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20" },
  PAYMENT_FAILED: { label: "Payment Failed", color: "text-red-600 bg-red-50 border-red-200" },
  CANCELLED: { label: "Cancelled", color: "text-gray-600 bg-gray-50 border-gray-200" },
  REFUNDED: { label: "Refunded", color: "text-gray-600 bg-gray-50 border-gray-200" },
};

const STATIC_ORDERS = [
  {
    id: "ODYSSEY-84920",
    date: "August 5, 2026",
    status: "PROCESSING",
    item: "Odyssey Pro Titanium 4K (Onyx Black, 128GB)",
    total: 398.0,
    tracking: "TRK-948201849",
  },
  {
    id: "ODYSSEY-62910",
    date: "June 14, 2026",
    status: "DELIVERED",
    item: "Odyssey Sport Polarized Edition (Stealth Black, 64GB)",
    total: 279.0,
    tracking: "TRK-102938472",
  },
];

export default function UserDashboardPage() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("Guest User");
  const [userEmail, setUserEmail] = useState("");
  const [userInitials, setUserInitials] = useState("GU");

  const checkDashboardAuth = () => {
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
        setUserEmail(user.email || "");
        const parts = name.trim().split(" ");
        setUserInitials(
          parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : name.substring(0, 2).toUpperCase()
        );
      }
    } catch (_) {}

    if (isAuthed) {
      setIsLoading(true);
      ordersApi
        .getMyOrders(1, 10)
        .then((res) => {
          if (res.success && res.data) setOrders(res.data);
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkDashboardAuth();
    window.addEventListener("spoken_auth_changed", checkDashboardAuth);
    window.addEventListener("storage", checkDashboardAuth);
    return () => {
      window.removeEventListener("spoken_auth_changed", checkDashboardAuth);
      window.removeEventListener("storage", checkDashboardAuth);
    };
  }, []);

  const displayOrders = orders.length > 0 ? orders : [];

  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <GlassNavbar />
      <CartDrawer />

      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        {/* User Profile Header */}
        <div className="bg-[#F8F9FB] p-8 rounded-3xl border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] flex items-center justify-center font-bold text-2xl text-white shadow-md shadow-[#2563EB]/25">
              {userInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{userName}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-semibold uppercase border border-[#2563EB]/20">
                  {isAuthenticated ? "Odyssey Member" : "Guest"}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                {userEmail || "Sign in to your Spoken Odyssey account to manage orders"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/product" className="glass-button-primary px-5 py-2.5 rounded-xl text-xs font-semibold uppercase">
              Configure New Glasses
            </Link>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Recent Orders List */}
          <div className="lg:col-span-8 bg-white p-8 rounded-3xl border border-gray-200 space-y-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package size={20} className="text-[#2563EB]" /> Your Smart Glasses Orders
              </h2>
              <span className="text-xs font-semibold text-gray-500">
                {isLoading ? "Loading..." : `${displayOrders.length} Order${displayOrders.length !== 1 ? "s" : ""}`}
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : !isAuthenticated ? (
              <div className="p-8 text-center space-y-4 bg-[#F8F9FB] rounded-2xl border border-gray-200">
                <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto">
                  <Package size={24} className="text-[#2563EB]" />
                </div>
                <p className="text-sm font-semibold text-gray-900">Sign in to view your orders</p>
                <p className="text-xs text-gray-500">Connect your Spoken Odyssey account to see real-time order tracking.</p>
                <a
                  href={getStoreAuthUrl()}
                  className="inline-flex items-center gap-2 glass-button-primary px-5 py-2.5 rounded-xl text-xs font-semibold"
                >
                  Sign in to Spoken Odyssey <ChevronRight size={14} />
                </a>
              </div>
            ) : displayOrders.length === 0 ? (
              <div className="p-8 text-center space-y-4 bg-[#F8F9FB] rounded-2xl border border-gray-200">
                <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto">
                  <Box size={24} className="text-[#2563EB]" />
                </div>
                <p className="text-sm font-semibold text-gray-900">No orders yet</p>
                <p className="text-xs text-gray-500">Your orders will appear here once you make a purchase.</p>
                <Link href="/product" className="inline-flex items-center gap-2 glass-button-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
                  Shop Smart Glasses <ChevronRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {displayOrders.map((ord) => {
                  const statusInfo = STATUS_LABELS[ord.status] || { label: ord.status, color: "text-gray-600 bg-gray-50 border-gray-200" };
                  const firstItem = ord.items?.[0];
                  const trackingNumber = ord.shipments?.[0]?.trackingNumber;
                  return (
                    <div key={ord.id} className="p-6 rounded-2xl bg-[#F8F9FB] border border-gray-200 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
                        <div>
                          <span className="font-bold text-sm text-gray-900">{ord.orderNumber}</span>
                          <span className="text-xs text-gray-500 ml-3 font-normal">
                            {new Date(ord.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                          </span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="flex items-start sm:items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-sm text-gray-900">
                            {firstItem
                              ? `${firstItem.productName}${firstItem.variantName ? ` (${firstItem.variantName}${firstItem.storageName ? ", " + firstItem.storageName : ""})` : ""}`
                              : "Order Items"}
                          </p>
                          {trackingNumber && (
                            <p className="text-xs text-gray-500 font-normal mt-0.5 flex items-center gap-1.5">
                              <Truck size={12} />
                              Tracking: {trackingNumber}
                            </p>
                          )}
                        </div>
                        <span className="text-lg font-bold text-[#2563EB] whitespace-nowrap">
                          ${ord.total.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <Link
                          href={`/dashboard/orders/${ord.id}`}
                          className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
                        >
                          View Details <ChevronRight size={12} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Info Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <MapPin size={18} className="text-[#2563EB]" /> Default Shipping Address
              </h3>
              {isAuthenticated ? (
                <div className="p-4 rounded-2xl bg-[#F8F9FB] border border-gray-200 text-xs text-gray-700 space-y-1">
                  <p className="font-bold text-gray-900">{userName}</p>
                  <p className="text-gray-500">Shipping address will be set during checkout</p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F8F9FB] border border-gray-200 text-xs text-gray-500">
                  Sign in to manage shipping addresses
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#10B981]" /> Warranty Coverage
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-normal">
                All Odyssey Smart Glasses include a 2-Year Accidental Loss Protection & Unlimited Battery Replacement coverage.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Clock size={18} className="text-amber-500" /> Order Status Guide
              </h3>
              <div className="space-y-2">
                {Object.entries(STATUS_LABELS).slice(0, 5).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${val.color}`}>{val.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <GlassFooter />
    </div>
  );
}

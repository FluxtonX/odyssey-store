"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import { Package, ShieldCheck, MapPin, Clock, ChevronRight, Truck, CheckCircle2, Box, Sparkles, UserCheck, ExternalLink } from "lucide-react";
import Link from "next/link";
import { ordersApi, StoreOrder } from "@/lib/api";
import { getStoreAuthUrl } from "@/lib/authUrl";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING_PAYMENT: { label: "Awaiting Payment", color: "text-amber-600 bg-amber-50 border-amber-200" },
  PAID: { label: "Payment Confirmed", color: "text-[#2563EB] bg-[#2563EB]/10 border-[#2563EB]/20" },
  PROCESSING: { label: "Processing & Optical Vault", color: "text-amber-600 bg-amber-50 border-amber-200" },
  PACKED: { label: "Packed & Inspected", color: "text-purple-600 bg-purple-50 border-purple-200" },
  SHIPPED: { label: "In Transit", color: "text-blue-600 bg-blue-50 border-blue-200" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "text-orange-600 bg-orange-50 border-orange-200" },
  DELIVERED: { label: "Delivered", color: "text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20" },
  PAYMENT_FAILED: { label: "Payment Failed", color: "text-red-600 bg-red-50 border-red-200" },
  CANCELLED: { label: "Cancelled", color: "text-gray-600 bg-gray-50 border-gray-200" },
  REFUNDED: { label: "Refunded", color: "text-gray-600 bg-gray-50 border-gray-200" },
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("Member");
  const [userEmail, setUserEmail] = useState("");
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [userRole, setUserRole] = useState("Odyssey Member");
  const [userInitials, setUserInitials] = useState("ME");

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
        const photo = user.photoURL || user.photoUrl || user.avatar || user.picture || user.image || null;
        setUserPhoto(photo);
        setUserRole(user.profession || (user.role === "ADMIN" ? "Admin" : "Odyssey Member"));

        const parts = name.trim().split(" ");
        setUserInitials(
          parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : name.substring(0, 2).toUpperCase()
        );
      }
    } catch (_) {}

    if (isAuthed && token) {
      setIsLoading(true);

      // 1. Fetch live user profile from backend to get verified photoURL & details
      fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            const u = data.data;
            if (u.photoURL) setUserPhoto(u.photoURL);
            const name = u.displayName || u.fullName || u.name || "Member";
            setUserName(name);
            setUserEmail(u.email || "");
            setUserRole(u.profession || (u.role === "ADMIN" ? "Admin" : "Odyssey Member"));

            const parts = name.trim().split(" ");
            setUserInitials(
              parts.length >= 2
                ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                : name.substring(0, 2).toUpperCase()
            );

            localStorage.setItem("spoken_odyssey_user", JSON.stringify(u));
          }
        })
        .catch((err) => console.warn("Failed to fetch fresh user profile:", err));

      // 2. Fetch user's orders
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

  const latestShippingAddress = (() => {
    // If a specific order is highlighted in URL, check its address first
    if (highlightId) {
      const highlighted = displayOrders.find(
        (o) => o.id === highlightId || o.orderNumber === highlightId
      );
      if (highlighted?.shippingAddress) {
        let addr: any = highlighted.shippingAddress;
        if (typeof addr === "string") {
          try {
            addr = JSON.parse(addr);
          } catch (_) {}
        }
        if (addr && (addr.address || addr.line1 || addr.city || addr.street || addr.postalCode || addr.postal_code)) {
          return {
            firstName: addr.firstName || addr.name?.split(" ")[0] || userName.split(" ")[0],
            lastName: addr.lastName || addr.name?.split(" ").slice(1).join(" ") || userName.split(" ").slice(1).join(" "),
            address: addr.address || addr.line1 || addr.street || "",
            city: addr.city || "",
            state: addr.state || "",
            postalCode: addr.postalCode || addr.postal_code || "",
            country: addr.country || "United States",
            phone: addr.phone || "",
          };
        }
      }
    }

    for (const ord of displayOrders) {
      if (ord.shippingAddress) {
        let addr: any = ord.shippingAddress;
        if (typeof addr === "string") {
          try {
            addr = JSON.parse(addr);
          } catch (_) {}
        }
        if (addr && (addr.address || addr.line1 || addr.city || addr.street || addr.postalCode || addr.postal_code)) {
          return {
            firstName: addr.firstName || addr.name?.split(" ")[0] || userName.split(" ")[0],
            lastName: addr.lastName || addr.name?.split(" ").slice(1).join(" ") || userName.split(" ").slice(1).join(" "),
            address: addr.address || addr.line1 || addr.street || "",
            city: addr.city || "",
            state: addr.state || "",
            postalCode: addr.postalCode || addr.postal_code || "",
            country: addr.country || "United States",
            phone: addr.phone || "",
          };
        }
      }
    }
    return null;
  })();

  return (
    <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* User Profile Header Card */}
      <div className="bg-[#F8F9FB] p-8 rounded-3xl border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs relative overflow-hidden">
        <div className="flex items-center gap-5">
          {/* Real Avatar Photo with fallback initials */}
          <div className="w-18 h-18 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] flex items-center justify-center font-bold text-2xl text-white shadow-lg shadow-[#2563EB]/25 overflow-hidden border-2 border-white ring-2 ring-[#2563EB]/20 relative shrink-0">
            {userPhoto ? (
              <img
                src={userPhoto}
                alt={userName}
                className="w-full h-full object-cover"
                onError={() => setUserPhoto(null)}
              />
            ) : (
              <span>{userInitials}</span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">{userName}</h1>
              <span className="px-3 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[11px] font-bold uppercase border border-[#2563EB]/20 flex items-center gap-1">
                <Sparkles size={11} />
                <span>{userRole}</span>
              </span>
              {isAuthenticated && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/10 text-[#10B981] text-[10px] font-semibold flex items-center gap-1 border border-[#10B981]/20">
                  <UserCheck size={10} />
                  <span>Verified</span>
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {userEmail || "Sign in to your Spoken Odyssey account to manage orders"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/product"
            className="glass-button-primary px-6 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer"
          >
            <span>Configure New Glasses</span>
            <ChevronRight size={15} />
          </Link>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders List */}
        <div className="lg:col-span-8 bg-white p-8 rounded-3xl border border-gray-200 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Package size={20} className="text-[#2563EB]" /> Your Smart Glasses Orders
            </h2>
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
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
            <div className="p-10 text-center space-y-4 bg-[#F8F9FB] rounded-2xl border border-gray-200">
              <div className="w-14 h-14 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto text-[#2563EB]">
                <Package size={28} />
              </div>
              <p className="text-base font-bold text-gray-900">Sign in to view your orders</p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">Connect your Spoken Odyssey account to see real-time order tracking and shipment updates.</p>
              <a
                href={getStoreAuthUrl()}
                className="inline-flex items-center gap-2 glass-button-primary px-6 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider"
              >
                <span>Sign in to Spoken Odyssey</span>
                <ChevronRight size={14} />
              </a>
            </div>
          ) : displayOrders.length === 0 ? (
            <div className="p-10 text-center space-y-4 bg-[#F8F9FB] rounded-2xl border border-gray-200">
              <div className="w-14 h-14 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto text-[#2563EB]">
                <Box size={28} />
              </div>
              <p className="text-base font-bold text-gray-900">No Orders Yet</p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">Your orders and tracking numbers will appear here immediately after making a purchase.</p>
              <Link
                href="/product"
                className="inline-flex items-center gap-2 glass-button-primary px-6 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider mt-2"
              >
                <span>Explore Smart Glasses</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {displayOrders.map((ord) => {
                const statusInfo = STATUS_LABELS[ord.status] || { label: ord.status, color: "text-gray-600 bg-gray-50 border-gray-200" };
                const firstItem = ord.items?.[0];
                const trackingNumber = ord.shipments?.[0]?.trackingNumber;
                const isHighlighted = highlightId && (ord.id === highlightId || ord.orderNumber === highlightId);

                return (
                  <div
                    key={ord.id}
                    className={`p-6 rounded-2xl bg-[#F8F9FB] border space-y-4 transition ${
                      isHighlighted
                        ? "border-[#2563EB] ring-2 ring-[#2563EB]/30 bg-blue-50/20"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-gray-900">{ord.orderNumber}</span>
                        {isHighlighted && (
                          <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold">
                            Selected
                          </span>
                        )}
                        <span className="text-xs text-gray-500 font-normal">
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
                            <Truck size={12} className="text-[#2563EB]" />
                            Tracking: <span className="font-semibold text-gray-700">{trackingNumber}</span>
                          </p>
                        )}
                      </div>
                      <span className="text-lg font-bold text-[#2563EB] whitespace-nowrap">
                        ${ord.total.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/checkout/success?orderId=${ord.id}&orderNumber=${ord.orderNumber}`}
                          className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
                        >
                          View Live Timeline <ChevronRight size={12} />
                        </Link>

                        {trackingNumber && (
                          <a
                            href={
                              (ord.shipments?.[0]?.carrier || "").toLowerCase().includes("fedex")
                                ? `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`
                                : `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-gray-700 hover:text-[#2563EB] flex items-center gap-1"
                          >
                            <span>Track on {ord.shipments?.[0]?.carrier || "DHL Express"}</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-gray-400">
                        {ord.items?.length || 1} Item(s)
                      </span>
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
              <MapPin size={18} className="text-[#2563EB]" /> Shipping Address
            </h3>
            {isAuthenticated ? (
              latestShippingAddress ? (
                <div className="p-4 rounded-2xl bg-[#F8F9FB] border border-gray-200 text-xs text-gray-700 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-gray-900">
                      {[latestShippingAddress.firstName, latestShippingAddress.lastName].filter(Boolean).join(" ") || userName}
                    </p>
                    <span className="text-[10px] font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-full">
                      Latest Verified
                    </span>
                  </div>
                  {latestShippingAddress.address && (
                    <p className="text-gray-700 font-medium">{latestShippingAddress.address}</p>
                  )}
                  <p className="text-gray-500">
                    {[latestShippingAddress.city, latestShippingAddress.state, latestShippingAddress.postalCode]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {latestShippingAddress.country && (
                    <p className="text-gray-500">{latestShippingAddress.country}</p>
                  )}
                  {latestShippingAddress.phone && (
                    <p className="text-gray-400 text-[11px] pt-1.5 border-t border-gray-200">
                      Phone: {latestShippingAddress.phone}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F8F9FB] border border-gray-200 text-xs text-gray-700 space-y-1">
                  <p className="font-bold text-gray-900">{userName}</p>
                  <p className="text-gray-500">No previous order address recorded yet. Your shipping address entered during checkout will appear here.</p>
                </div>
              )
            ) : (
              <div className="p-4 rounded-2xl bg-[#F8F9FB] border border-gray-200 text-xs text-gray-500">
                Sign in to view saved shipping addresses
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#10B981]" /> Warranty Coverage
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed font-normal">
              All Odyssey Smart Glasses orders are covered by the SpokenOdyssey 2-Year Full Hardware Warranty and 30-Day Money-Back Guarantee.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
              <Clock size={18} className="text-amber-500" /> Order Status Stages
            </h3>
            <div className="space-y-2">
              {Object.entries(STATUS_LABELS).slice(0, 5).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${val.color}`}>{val.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function UserDashboardPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <GlassNavbar />
      <CartDrawer />
      <Suspense
        fallback={
          <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
            <div className="h-28 rounded-3xl bg-gray-100 animate-pulse" />
            <div className="h-64 rounded-3xl bg-gray-100 animate-pulse" />
          </main>
        }
      >
        <DashboardContent />
      </Suspense>
      <GlassFooter />
    </div>
  );
}

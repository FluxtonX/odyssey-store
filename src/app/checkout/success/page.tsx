"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import Link from "next/link";
import { CheckCircle2, PackageCheck, ArrowRight, Printer, Clock, Truck, Box } from "lucide-react";
import { ordersApi, paymentsApi, OrderTracking } from "@/lib/api";

import { useCartStore } from "@/store/useCartStore";

const TIMELINE_STEPS = [
  { status: "PENDING_PAYMENT", label: "Order Placed", bg: "bg-[#10B981]" },
  { status: "PAID", label: "Payment Confirmed", bg: "bg-[#2563EB]" },
  { status: "PROCESSING", label: "Processing in Optical Vault", bg: "bg-amber-500" },
  { status: "SHIPPED", label: "Handed to Courier", bg: "bg-purple-500" },
  { status: "DELIVERED", label: "Delivered", bg: "bg-[#10B981]" },
];

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const orderNumber = searchParams.get("orderNumber");
  const sessionId = searchParams.get("session_id");

  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const { clearCart } = useCartStore();

  useEffect(() => {
    // Clear cart once order is confirmed and user lands on success page
    clearCart();

    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#2563EB", "#06B6D4", "#10B981", "#1E293B"],
    });
  }, [clearCart]);

  useEffect(() => {
    if (!orderId && !sessionId) return;
    setLoading(true);

    // 1. Immediately verify Stripe checkout session with backend
    paymentsApi
      .verifySession({
        sessionId: sessionId || undefined,
        orderId: orderId || undefined,
      })
      .then((res) => {
        if (res.success && res.data) {
          const verified: any = res.data;
          setTracking((prev: any) => ({
            ...prev,
            orderNumber: verified.orderNumber,
            status: verified.status,
            estimatedDelivery: verified.estimatedDelivery || verified.shipments?.[0]?.estimatedDelivery,
            items: verified.items,
            subtotal: verified.subtotal,
            discount: verified.discount,
            shippingCost: verified.shippingCost,
            total: verified.total,
          }));
        }
      })
      .catch(() => {})
      .finally(() => {
        // 2. Fetch updated tracking details
        const targetId = orderId || sessionId || "";
        if (targetId) {
          ordersApi
            .getTracking(targetId)
            .then((res) => {
              if (res.success && res.data) {
                setTracking(res.data);
              }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
        } else {
          setLoading(false);
        }
      });
  }, [orderId, sessionId]);

  const displayOrderNumber = tracking?.orderNumber || orderNumber || "#ODYSSEY-XXXXX";

  const getTimelineStatusIndex = (status?: string) => {
    if (!status) return 1;
    const s = status.toUpperCase();
    if (s === "PENDING_PAYMENT") return 0;
    if (s === "PAID") return 1;
    if (s === "PROCESSING") return 2;
    if (s === "PACKED" || s === "SHIPPED" || s === "IN_TRANSIT") return 3;
    if (s === "OUT_FOR_DELIVERY" || s === "DELIVERED") return 4;
    return 1;
  };

  const getCarrierTrackingUrl = (carrier?: string, trackingNumber?: string) => {
    if (!trackingNumber) return null;
    const c = (carrier || "").toLowerCase();
    if (c.includes("dhl")) return `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`;
    if (c.includes("fedex")) return `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`;
    if (c.includes("ups")) return `https://www.ups.com/track?tracknum=${trackingNumber}`;
    if (c.includes("usps")) return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`;
    return `https://track.easypost.com/${trackingNumber}`;
  };

  const currentStatusIndex = getTimelineStatusIndex(tracking?.status);
  const trackingUrl = getCarrierTrackingUrl(tracking?.tracking?.carrier, tracking?.tracking?.trackingNumber);

  return (
    <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center space-y-8">
      <div className="w-20 h-20 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] flex items-center justify-center mx-auto shadow-lg shadow-[#10B981]/20 animate-bounce">
        <CheckCircle2 size={44} />
      </div>

      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#10B981]">Order Confirmed</span>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">Welcome to the Future</h1>
        <p className="text-gray-600 font-normal text-base sm:text-lg max-w-lg mx-auto">
          Thank you for your order! Your SpokenOdyssey Smart Recording Glasses are being prepared for express shipping.
        </p>
      </div>

      {/* Order Details Glass Box */}
      <div className="bg-white p-8 rounded-3xl border border-gray-200 text-left space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-gray-200">
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase">Order Reference</span>
            <p className="text-xl font-bold text-gray-900">{displayOrderNumber}</p>
          </div>
          <div className="sm:text-right">
            <span className="text-xs text-gray-500 font-semibold uppercase">Estimated Delivery</span>
            {tracking?.estimatedDelivery ? (
              <p className="text-sm font-bold text-[#10B981]">
                {new Date(tracking.estimatedDelivery).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            ) : (
              <p className="text-sm font-bold text-[#10B981]">3-5 Business Days (Express Insured)</p>
            )}
          </div>
        </div>

        {/* Tracking Number with Live Courier Tracking Link */}
        {tracking?.tracking?.trackingNumber && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8F9FB] rounded-2xl p-4 border border-gray-200">
            <div>
              <span className="text-xs text-gray-500 font-semibold uppercase">Courier Tracking Number</span>
              <p className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <span>{tracking.tracking.trackingNumber}</span>
                <span className="text-[10px] font-semibold text-[#2563EB] bg-[#2563EB]/10 px-2.5 py-0.5 rounded-full border border-[#2563EB]/20">
                  {tracking.tracking.carrier}
                </span>
              </p>
            </div>
            {trackingUrl && (
              <a
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition shadow-xs self-start sm:self-center"
              >
                <span>Track on {tracking.tracking.carrier}</span>
                <ArrowRight size={13} />
              </a>
            )}
          </div>
        )}

        {/* Live Order Status Timeline */}
        <div className="space-y-4">
          <h4 className="font-bold text-sm text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <PackageCheck size={18} className="text-[#2563EB]" /> Live Order Status Timeline
          </h4>

          {loading ? (
            <div className="flex items-center gap-2 text-gray-500 text-xs pl-4">
              <Clock size={14} className="animate-spin" /> Loading tracking...
            </div>
          ) : (
            <div className="space-y-3 pl-4 border-l-2 border-[#2563EB]">
              {TIMELINE_STEPS.map((step, index) => {
                const completed = index <= currentStatusIndex;
                const active = index === currentStatusIndex;
                return (
                  <div key={step.status} className={`flex items-center gap-3 transition-opacity ${completed ? "opacity-100" : "opacity-40"}`}>
                    <span
                      className={`w-3 h-3 rounded-full flex-shrink-0 ${completed ? step.bg : "bg-gray-300"} ${active ? "ring-2 ring-offset-1 ring-[#2563EB]" : ""}`}
                    />
                    <span className={`text-xs ${completed ? "font-semibold text-gray-900" : "font-normal text-gray-500"}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Items Summary */}
        {tracking?.items && tracking.items.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <h4 className="font-bold text-sm text-gray-900">Order Items</h4>
            {tracking.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-200"
                    />
                  )}
                  <div>
                    <p className="font-bold text-gray-900">{item.productName} (×{item.quantity})</p>
                    <p className="text-gray-500 mt-0.5">
                      {[item.variantName, item.storageName, item.lensName].filter(Boolean).join(" • ")}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-gray-900 whitespace-nowrap">${item.total.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2 border-t border-gray-100 font-bold text-sm">
              <span>Total Paid</span>
              <span className="text-[#2563EB]">${tracking.total.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
          <button onClick={() => window.print()} className="glass-button-secondary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Printer size={14} /> Print Receipt
          </button>
          <span className="text-xs text-gray-500 font-medium">Confirmation sent to email</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          href={orderId ? `/dashboard?highlight=${orderId}` : "/dashboard"}
          className="glass-button-primary px-8 py-4 rounded-2xl font-semibold text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <span>View Order Dashboard</span>
          <ArrowRight size={16} />
        </Link>
        <Link href="/" className="glass-button-secondary px-8 py-4 rounded-2xl font-semibold text-xs uppercase">
          Return to Store
        </Link>
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <GlassNavbar />
      <Suspense
        fallback={
          <main className="pt-32 pb-24 px-4 max-w-3xl mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-gray-100 animate-pulse mx-auto mb-8" />
            <div className="h-8 bg-gray-100 rounded-2xl animate-pulse max-w-xs mx-auto" />
          </main>
        }
      >
        <SuccessContent />
      </Suspense>
      <GlassFooter />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import { useCartStore } from "@/store/useCartStore";
import { paymentsApi, couponsApi } from "@/lib/api";
import { getStoreAuthUrl } from "@/lib/authUrl";
import {
  CreditCard, Truck, ArrowRight, ArrowLeft,
  ShieldCheck, Lock, AlertCircle, CheckCircle2, LogIn, ExternalLink
} from "lucide-react";

const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("spoken_odyssey_token") ||
    localStorage.getItem("spokenOdysseyToken") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("token") ||
    null
  );
};

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items, backendCart,
    getSubtotal, getDiscountAmount, getShippingFee, getGrandTotal,
    clearCart, appliedCoupon, syncWithBackend, applyCoupon,
  } = useCartStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Stripe Checkout Session state
  const [isRedirectingToStripe, setIsRedirectingToStripe] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Coupon
  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "",
    address: "", city: "", country: "United States", postalCode: "", phone: "",
  });

  const checkAuth = (shouldSync = true) => {
    const token = getAuthToken();
    const isAuthed = !!token;
    setIsAuthenticated(isAuthed);
    setIsAuthChecked(true);
    if (isAuthed) {
      if (shouldSync) {
        syncWithBackend();
      }
      try {
        const raw = localStorage.getItem("spoken_odyssey_user") || localStorage.getItem("user");
        if (raw) {
          const u = JSON.parse(raw);
          const parts = (u.displayName || u.fullName || u.name || "").split(" ");
          setFormData((p) => ({
            ...p,
            firstName: parts[0] || p.firstName,
            lastName: parts.slice(1).join(" ") || p.lastName,
            email: u.email || p.email,
          }));
        }
      } catch (_) {}
    }
  };

  useEffect(() => {
    checkAuth(true);

    const handleAuthChange = () => checkAuth(true);
    const handleStorageChange = () => checkAuth(false);

    window.addEventListener("spoken_auth_changed", handleAuthChange);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("spoken_auth_changed", handleAuthChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim());
    if (ok) {
      setCouponMsg({ type: "success", text: `✓ Coupon "${couponInput.toUpperCase()}" applied!` });
      setCouponInput("");
    } else {
      try {
        await couponsApi.validate(couponInput.trim(), getSubtotal());
      } catch (err: any) {
        setCouponMsg({ type: "error", text: err.message || "Invalid coupon code." });
        return;
      }
      setCouponMsg({ type: "error", text: "Coupon could not be applied. Try ODYSSEY10 or SPOKEN10." });
    }
  };

  // Trigger Official Hosted Stripe Checkout Session
  const handleProceedToStripePayment = async () => {
    if (!isAuthenticated) {
      setPaymentError("You must be signed in to your Spoken Odyssey account to complete payment.");
      return;
    }

    const payloadItems = items.length > 0 ? items : (backendCart?.items || []);
    if (payloadItems.length === 0) {
      setPaymentError("Your bag is empty. Please add Smart Glasses to your bag before checking out.");
      return;
    }

    setIsRedirectingToStripe(true);
    setPaymentError(null);

    try {
      // Do NOT build successUrl here — the backend builds it with the real DB orderId.
      // Sending a custom successUrl from the frontend would override the backend's correct URL
      // and replace orderId with {CHECKOUT_SESSION_ID} (a Stripe session ID, not a DB CUID).
      const origin = typeof window !== "undefined" ? window.location.origin : "https://odyssey-store-ten.vercel.app";
      const cancelUrl = `${origin}/checkout?cancelled=1`;

      const result = await paymentsApi.createCheckoutSession({
        couponCode: appliedCoupon || undefined,
        items: payloadItems.map((i: any) => ({
          productId: i.product?.slug || i.product?.id || i.productId || "pro-titanium-4k",
          variantId: i.variant?.id || i.variantId,
          storageOptionId: i.storage?.id || i.storageOptionId,
          lensOptionId: i.lens?.id || i.lensOptionId,
          quantity: i.quantity || 1,
        })),
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          postalCode: formData.postalCode,
          phone: formData.phone,
        },
        customerEmail: formData.email,
        customerName: `${formData.firstName} ${formData.lastName}`.trim(),
        customerPhone: formData.phone || undefined,
        cancelUrl,
      });

      if (result.success && result.data?.checkoutUrl) {
        // Do NOT clear cart here. The cart is only cleared on /checkout/success after payment is confirmed.
        window.location.href = result.data.checkoutUrl;
      } else {
        throw new Error(result.message || "Could not generate Stripe Checkout session.");
      }
    } catch (err: any) {
      setPaymentError(err.message || "Failed to initialize Stripe Checkout. Please try again.");
      setIsRedirectingToStripe(false);
    }
  };

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shipping = getShippingFee();
  const total = getGrandTotal();

  const displayItems = backendCart?.items?.length
    ? backendCart.items
    : items.map((i) => ({
        cartItemId: i.cartItemId,
        product: i.product,
        variant: i.variant,
        storage: i.storage,
        lens: i.lens,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.unitPrice * i.quantity,
        productName: i.product.name,
        variantName: i.variant.colorName,
        storageName: i.storage.size,
      }));

  if (!isAuthChecked) return null;

  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <GlassNavbar />

      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            256-Bit Encrypted Checkout
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mt-1">
            Complete Your Order
          </h1>

          {/* Stepper */}
          <div className="flex items-center justify-center gap-2 mt-8 max-w-sm mx-auto">
            {[{ num: 1, label: "Shipping" }, { num: 2, label: "Delivery" }, { num: 3, label: "Payment" }].map(
              (s, i) => (
                <div key={s.num} className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step >= s.num
                        ? "bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/30"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {step > s.num ? <CheckCircle2 size={16} /> : s.num}
                  </div>
                  <span className={`text-xs font-semibold ${step >= s.num ? "text-gray-900" : "text-gray-400"}`}>
                    {s.label}
                  </span>
                  {i < 2 && <div className="w-6 h-0.5 bg-gray-200 mx-1" />}
                </div>
              )
            )}
          </div>
        </div>

        {/* Auth Warning */}
        {!isAuthenticated && (
          <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-[#2563EB]/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-gray-900">Spoken Odyssey Account Required</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  Sign in or create an account to proceed. You will automatically return here to complete your order.
                </p>
              </div>
            </div>
            <a
              href={getStoreAuthUrl()}
              className="inline-flex items-center justify-center gap-2 glass-button-primary px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider whitespace-nowrap shadow-md"
            >
              <LogIn size={14} />
              <span>Sign In to Continue</span>
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* ─── Main Form ─── */}
          <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-gray-200 shadow-xs">

            {/* ── STEP 1: Shipping Info ── */}
            {step === 1 && (
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-5">
                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2 mb-4">
                  <Truck size={18} className="text-[#2563EB]" /> Shipping Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: "firstName", label: "First Name", type: "text" },
                    { key: "lastName", label: "Last Name", type: "text" },
                  ].map(({ key, label, type }) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
                      <input
                        type={type} required
                        value={(formData as any)[key]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email" required value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone (optional)</label>
                  <input
                    type="tel" value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text" required value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                    <input
                      type="text" required value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Postal Code</label>
                    <input
                      type="text" required value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <button type="submit" className="glass-button-primary px-8 py-3.5 rounded-2xl font-semibold text-xs uppercase flex items-center gap-2">
                    Continue <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* ── STEP 2: Delivery & Coupon ── */}
            {step === 2 && (
              <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} className="space-y-5">
                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2 mb-4">
                  <Truck size={18} className="text-[#2563EB]" /> Delivery & Coupon
                </h3>
                <div className="p-4 rounded-2xl border flex items-center justify-between border-[#2563EB] bg-[#2563EB]/5">
                  <div>
                    <span className="font-bold text-sm text-gray-900 block">Express Air Shipping (3-5 Days)</span>
                    <span className="text-xs text-gray-500">Insured tracking · DHL Express / FedEx</span>
                  </div>
                  <span className="text-xs font-bold text-[#10B981]">
                    {subtotal >= 200 ? "FREE" : "$15.00"}
                  </span>
                </div>

                {/* Coupon input */}
                <div className="space-y-2 pt-3">
                  <label className="block text-xs font-semibold text-gray-700">Have a coupon?</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. ODYSSEY10"
                      value={couponInput}
                      onChange={(e) => { setCouponInput(e.target.value); setCouponMsg(null); }}
                      className="flex-1 px-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none uppercase"
                    />
                    <button type="button" onClick={handleApplyCoupon}
                      className="px-5 py-2.5 bg-[#2563EB] text-white rounded-xl text-xs font-semibold cursor-pointer">
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <p className={`text-xs font-semibold ${couponMsg.type === "success" ? "text-[#10B981]" : "text-red-500"}`}>
                      {couponMsg.text}
                    </p>
                  )}
                  {appliedCoupon && !couponMsg && (
                    <p className="text-xs font-semibold text-[#10B981]">✓ Coupon {appliedCoupon} applied</p>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button type="button" onClick={() => setStep(1)}
                    className="glass-button-secondary px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer">
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button type="submit"
                    className="glass-button-primary px-8 py-3.5 rounded-2xl font-semibold text-xs uppercase flex items-center gap-2 cursor-pointer">
                    Continue to Payment <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* ── STEP 3: Official Stripe Hosted Checkout ── */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                    <CreditCard size={18} className="text-[#2563EB]" /> Official Stripe Checkout
                  </h3>
                  <button onClick={() => setStep(2)}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-900 flex items-center gap-1">
                    <ArrowLeft size={14} /> Back
                  </button>
                </div>

                {!isAuthenticated ? (
                  <div className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-[#2563EB]/20 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2.5 text-xs font-bold text-gray-900">
                      <AlertCircle size={18} className="text-[#2563EB]" />
                      <span>Sign In Required Before Payment</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      Please sign in to your Spoken Odyssey account to ensure your order is securely tied to your profile and warranty.
                    </p>
                    <a
                      href={getStoreAuthUrl()}
                      className="inline-flex items-center gap-2 glass-button-primary px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-sm"
                    >
                      <LogIn size={14} />
                      <span>Sign In with Spoken Odyssey</span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Official Stripe Card Description */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-[#F8F9FB] to-[#EEF2FF] border border-gray-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#635BFF]/15 text-[#635BFF] flex items-center justify-center font-bold text-lg">
                            S
                          </div>
                          <div>
                            <p className="font-bold text-sm text-gray-900">Stripe Official Hosted Payment</p>
                            <p className="text-xs text-gray-500">Securely processed by Stripe Payments</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                          SSL Verified
                        </span>
                      </div>

                      <div className="space-y-2 pt-2 text-xs text-gray-600 border-t border-gray-200/80">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#10B981]" />
                          <span>Supports Visa, Mastercard, American Express, Discover</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#10B981]" />
                          <span>Apple Pay & Google Pay supported natively</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#10B981]" />
                          <span>Bank-grade 256-bit encryption. Zero card details stored on servers.</span>
                        </div>
                      </div>
                    </div>

                    {paymentError && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
                        <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                        <p className="text-xs font-semibold text-red-700">{paymentError}</p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleProceedToStripePayment}
                      disabled={isRedirectingToStripe}
                      className="glass-button-primary w-full py-4 rounded-2xl font-bold text-sm uppercase flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer disabled:opacity-60"
                    >
                      {isRedirectingToStripe ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          <span>Redirecting to Official Stripe Page...</span>
                        </>
                      ) : (
                        <>
                          <span>Pay with Stripe (${total.toFixed(2)})</span>
                          <ExternalLink size={16} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ─── Order Summary ─── */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-gray-200 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-gray-900">Order Summary</h3>

            <div className="space-y-3">
              {(displayItems as any[]).map((item: any, i: number) => {
                const name = item.productName || item.product?.name || "Product";
                const qty = item.quantity || 1;
                const unitPrice = item.unitPrice || (typeof item.total === "number" ? item.total / qty : 0);
                const variantName = item.variantName || item.variant?.colorName || "";
                const storageName = item.storageName || item.storage?.size || "";
                const price = typeof item.total === "number" ? item.total : (unitPrice * qty);
                const image = item.image || item.product?.images?.hero;
                return (
                  <div key={item.id || item.cartItemId || i} className="flex items-center gap-3 text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                    {image && (
                      <img src={image} alt={name}
                        className="w-12 h-12 rounded-lg object-cover bg-white border border-gray-200 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-gray-900 block truncate">{name}</span>
                      <span className="text-[11px] text-gray-500 block truncate">
                        {[variantName, storageName].filter(Boolean).join(" · ")}
                      </span>
                      <span className="text-[11px] text-blue-600 font-medium">
                        ${unitPrice.toFixed(2)} each × {qty} {qty > 1 ? "units" : "unit"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900 whitespace-nowrap block">${price.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-gray-200 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#10B981] font-semibold">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Express Shipping</span>
                <span className={shipping === 0 ? "text-[#10B981] font-bold" : ""}>
                  {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span className="text-[#2563EB]">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Trust signals */}
            <div className="pt-3 space-y-2 border-t border-gray-200">
              {[
                { icon: ShieldCheck, color: "text-[#10B981]", text: "2-Year Warranty Coverage" },
                { icon: Truck, color: "text-[#2563EB]", text: "Free returns within 30 days" },
                { icon: Lock, color: "text-gray-400", text: "256-bit SSL Stripe encryption" },
              ].map(({ icon: Icon, color, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-gray-500">
                  <Icon size={13} className={color} />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <GlassFooter />
    </div>
  );
}

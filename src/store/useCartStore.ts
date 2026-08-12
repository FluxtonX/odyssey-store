"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RecordingGlassesProduct, GlassesVariant, GlassesStorage, GlassesLens } from "@/data/products";
import { cartApi, couponsApi, StoreCart } from "@/lib/api";

export interface CartItem {
  cartItemId: string;
  id?: string; // backend cart item id for updates
  product: RecordingGlassesProduct;
  variant: GlassesVariant;
  storage: GlassesStorage;
  lens: GlassesLens;
  quantity: number;
  unitPrice: number;
}

interface CartStore {
  items: CartItem[];
  isCartDrawerOpen: boolean;
  appliedCoupon: string | null;
  discountPercentage: number;
  discountAmount: number;
  backendCart: StoreCart | null;
  isSyncing: boolean;

  // Local (instant) operations
  addItem: (product: RecordingGlassesProduct, variant: GlassesVariant, storage: GlassesStorage, lens: GlassesLens, quantity?: number) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;

  // Coupon
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;

  // Backend sync (called after auth)
  syncWithBackend: () => Promise<void>;
  addItemToBackend: (productId: string, variantId: string | undefined, storageOptionId: string | undefined, lensOptionId: string | undefined, quantity: number) => Promise<void>;

  // Drawer
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  // Computed totals
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getShippingFee: () => number;
  getGrandTotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isCartDrawerOpen: false,
      appliedCoupon: null,
      discountPercentage: 0,
      discountAmount: 0,
      backendCart: null,
      isSyncing: false,

      addItem: (product, variant, storage, lens, quantity = 1) => {
        const unitPrice = product.basePrice + storage.priceAdd + lens.priceAdd;
        const cartItemId = `${product.id}-${variant.id}-${storage.id}-${lens.id}`;

        set((state) => {
          const existingIndex = state.items.findIndex((i) => i.cartItemId === cartItemId);
          if (existingIndex > -1) {
            const updated = [...state.items];
            updated[existingIndex] = { ...updated[existingIndex], quantity: updated[existingIndex].quantity + quantity };
            return { items: updated, isCartDrawerOpen: true };
          }
          return {
            items: [...state.items, { cartItemId, product, variant, storage, lens, quantity, unitPrice }],
            isCartDrawerOpen: true,
          };
        });
      },

      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }));
      },

      updateQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity } : i)),
        }));
      },

      clearCart: () => set({ items: [], appliedCoupon: null, discountPercentage: 0, discountAmount: 0, backendCart: null }),

      applyCoupon: async (code) => {
        const subtotal = get().getSubtotal();
        try {
          const result = await couponsApi.validate(code, subtotal);
          if (result.data?.coupon) {
            const discountPct = result.data.coupon.type === "PERCENTAGE" ? result.data.coupon.discountValue : 0;
            const discountAmt = result.data.coupon.discountAmount || 0;
            set({
              appliedCoupon: result.data.coupon.code,
              discountPercentage: discountPct,
              discountAmount: discountAmt,
            });
            return true;
          }
        } catch (_) {
          // Fall through to local validation
        }
        // Fallback local validation (offline)
        const clean = code.trim().toUpperCase();
        if (clean === "ODYSSEY10" || clean === "SPOKEN10") {
          const localDiscount = (subtotal * 10) / 100;
          set({ appliedCoupon: clean, discountPercentage: 10, discountAmount: localDiscount });
          return true;
        } else if (clean === "ODYSSEY20" || clean === "VIP20") {
          const localDiscount = (subtotal * 20) / 100;
          set({ appliedCoupon: clean, discountPercentage: 20, discountAmount: localDiscount });
          return true;
        }
        return false;
      },

      removeCoupon: () => set({ appliedCoupon: null, discountPercentage: 0, discountAmount: 0 }),

      syncWithBackend: async () => {
        set({ isSyncing: true });
        try {
          const couponCode = get().appliedCoupon || undefined;
          let result = await cartApi.get(couponCode);

          // If backend cart is empty, but local items exist, sync them to the server DB
          if (result.success && (!result.data?.items || result.data.items.length === 0) && get().items.length > 0) {
            for (const item of get().items) {
              try {
                await cartApi.addItem({
                  productId: item.product.id,
                  variantId: item.variant.id,
                  storageOptionId: item.storage.id,
                  lensOptionId: item.lens.id,
                  quantity: item.quantity,
                });
              } catch (_) {}
            }
            result = await cartApi.get(couponCode);
          }

          if (result.success && result.data) {
            set({ backendCart: result.data, isSyncing: false });
            if (result.data.appliedCoupon) {
              set({
                discountAmount: result.data.discount,
                appliedCoupon: result.data.appliedCoupon.code,
              });
            }
          } else {
            set({ isSyncing: false });
          }
        } catch (_) {
          set({ isSyncing: false });
        }
      },

      addItemToBackend: async (productId, variantId, storageOptionId, lensOptionId, quantity) => {
        try {
          const result = await cartApi.addItem({ productId, variantId, storageOptionId, lensOptionId, quantity });
          if (result.success && result.data) {
            set({ backendCart: result.data, isCartDrawerOpen: true });
          }
        } catch (_) {}
      },

      openCartDrawer: () => set({ isCartDrawerOpen: true }),
      closeCartDrawer: () => set({ isCartDrawerOpen: false }),
      toggleCartDrawer: () => set((state) => ({ isCartDrawerOpen: !state.isCartDrawerOpen })),

      getSubtotal: () => {
        // Use backend cart if available and synced
        const bc = get().backendCart;
        if (bc && bc.items.length > 0) return bc.subtotal;
        return get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      },

      getDiscountAmount: () => {
        const bc = get().backendCart;
        if (bc) return bc.discount;
        const subtotal = get().getSubtotal();
        const pct = get().discountPercentage;
        return get().discountAmount || (subtotal * pct) / 100;
      },

      getShippingFee: () => {
        const bc = get().backendCart;
        if (bc) return bc.shipping;
        const subtotal = get().getSubtotal();
        return subtotal > 200 || subtotal === 0 ? 0 : 15;
      },

      getGrandTotal: () => {
        const bc = get().backendCart;
        if (bc) return bc.total;
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        const shipping = get().getShippingFee();
        return Math.max(0, subtotal - discount + shipping);
      },
    }),
    {
      name: "odyssey_cart_storage",
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
        discountPercentage: state.discountPercentage,
        discountAmount: state.discountAmount,
      }),
    }
  )
);

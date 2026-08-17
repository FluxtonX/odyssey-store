"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RecordingGlassesProduct, GlassesVariant, GlassesStorage, GlassesLens, RECORDING_GLASSES_PRODUCTS } from "@/data/products";
import { cartApi, couponsApi, StoreCart, getAuthToken } from "@/lib/api";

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
  userId: string | null;
  items: CartItem[];
  isCartDrawerOpen: boolean;
  appliedCoupon: string | null;
  discountPercentage: number;
  discountAmount: number;
  backendCart: StoreCart | null;
  isSyncing: boolean;

  // Local & backend operations
  addItem: (product: RecordingGlassesProduct, variant: GlassesVariant, storage: GlassesStorage, lens: GlassesLens, quantity?: number, mode?: "add" | "set") => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;

  // Coupon
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;

  // Backend sync
  syncWithBackend: () => Promise<void>;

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

const getCurrentUserId = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("spoken_odyssey_user") || localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.id || parsed?._id || null;
  } catch (_) {
    return null;
  }
};

const mapBackendToCartItems = (backendItems: any[]): CartItem[] => {
  return (backendItems || []).map((bi) => {
    const matchedProd = RECORDING_GLASSES_PRODUCTS.find(
      (p) => p.id === bi.product?.id || p.slug === bi.product?.slug
    ) || RECORDING_GLASSES_PRODUCTS[0];

    const matchedVariant =
      matchedProd.variants.find((v) => v.id === bi.variant?.id || v.name === bi.variant?.name) ||
      matchedProd.variants[0];

    const matchedStorage =
      matchedProd.storageOptions.find(
        (s) => s.id === bi.storage?.id || s.size === bi.storage?.size || s.size === bi.storage?.name
      ) || matchedProd.storageOptions[0];

    const matchedLens =
      matchedProd.lensOptions.find((l) => l.id === bi.lens?.id || l.name === bi.lens?.name) ||
      matchedProd.lensOptions[0];

    return {
      id: bi.id,
      cartItemId: bi.cartItemId || `${matchedProd.id}-${matchedVariant.id}-${matchedStorage.id}-${matchedLens.id}`,
      product: matchedProd,
      variant: matchedVariant,
      storage: matchedStorage,
      lens: matchedLens,
      quantity: bi.quantity,
      unitPrice: bi.unitPrice,
    };
  });
};

const isSameCartItem = (bi: any, localItem: CartItem): boolean => {
  const biProdId = bi.product?.id || bi.product?.slug;
  const localProdSlug = localItem.product?.slug;
  const localProdId = localItem.product?.id;
  const isProdMatch =
    biProdId === localProdSlug ||
    biProdId === localProdId ||
    bi.product?.slug === localProdSlug ||
    bi.product?.id === localProdId;
  if (!isProdMatch) return false;

  const biVar = bi.variant;
  const localVar = localItem.variant;
  if (biVar && localVar) {
    const varMatch =
      biVar.id === localVar.id ||
      biVar.name === localVar.name ||
      biVar.name === localVar.colorName ||
      biVar.colorName === localVar.name ||
      biVar.colorName === localVar.colorName;
    if (!varMatch) return false;
  }

  const biStor = bi.storage;
  const localStor = localItem.storage;
  if (biStor && localStor) {
    const storMatch =
      biStor.id === localStor.id ||
      biStor.size === localStor.size ||
      biStor.name === localStor.size ||
      biStor.name === localStor.name;
    if (!storMatch) return false;
  }

  const biLens = bi.lens;
  const localLens = localItem.lens;
  if (biLens && localLens) {
    const lensMatch =
      biLens.id === localLens.id ||
      biLens.name === localLens.name ||
      biLens.name === localLens.type;
    if (!lensMatch) return false;
  }

  return true;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      userId: null,
      items: [],
      isCartDrawerOpen: false,
      appliedCoupon: null,
      discountPercentage: 0,
      discountAmount: 0,
      backendCart: null,
      isSyncing: false,

      addItem: async (product, variant, storage, lens, quantity = 1, mode: "add" | "set" = "add") => {
        const unitPrice = product.basePrice + storage.priceAdd + lens.priceAdd;
        const cartItemId = `${product.id}-${variant.id}-${storage.id}-${lens.id}`;

        // 1. Instant local state update
        set((state) => {
          const existingIndex = state.items.findIndex((i) => i.cartItemId === cartItemId);
          if (existingIndex > -1) {
            const updated = [...state.items];
            const newQty = mode === "set" ? quantity : updated[existingIndex].quantity + quantity;
            updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
            return { items: updated, isCartDrawerOpen: true };
          }
          return {
            items: [...state.items, { cartItemId, product, variant, storage, lens, quantity, unitPrice }],
            isCartDrawerOpen: true,
          };
        });

        // 2. Persist to backend DB if logged in
        if (getAuthToken()) {
          try {
            const existingInBackend = get().backendCart?.items?.find((bi: any) => bi.cartItemId === cartItemId);
            let result;
            if (mode === "set" && existingInBackend?.id) {
              result = await cartApi.updateQuantity(existingInBackend.id, quantity);
            } else {
              result = await cartApi.addItem({
                productId: product.slug || product.id,
                variantId: variant.id,
                storageOptionId: storage.id,
                lensOptionId: lens.id,
                quantity,
                mode,
              });
            }
            if (result.success && result.data) {
              const mapped = mapBackendToCartItems(result.data.items);
              set({ backendCart: result.data, items: mapped });
            }
          } catch (e) {
            console.warn("Background cart save:", e);
          }
        }
      },

      removeItem: async (cartItemId) => {
        const itemToRemove = get().items.find((i) => i.cartItemId === cartItemId);
        const backendItem = get().backendCart?.items?.find((bi: any) => bi.cartItemId === cartItemId || bi.id === itemToRemove?.id);
        const targetId = itemToRemove?.id || backendItem?.id;

        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }));

        if (getAuthToken() && targetId) {
          try {
            const result = await cartApi.removeItem(targetId);
            if (result.success && result.data) {
              const mapped = mapBackendToCartItems(result.data.items);
              set({ backendCart: result.data, items: mapped });
            }
          } catch (_) {}
        }
      },

      updateQuantity: async (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId);
          return;
        }

        const currentItem = get().items.find((i) => i.cartItemId === cartItemId);
        const backendItem = get().backendCart?.items?.find((bi: any) => bi.cartItemId === cartItemId || bi.id === currentItem?.id);
        const targetId = currentItem?.id || backendItem?.id;

        set((state) => ({
          items: state.items.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity } : i)),
        }));

        if (getAuthToken() && targetId) {
          try {
            const result = await cartApi.updateQuantity(targetId, quantity);
            if (result.success && result.data) {
              const mapped = mapBackendToCartItems(result.data.items);
              set({ backendCart: result.data, items: mapped });
            }
          } catch (_) {}
        }
      },

      clearCart: async () => {
        set({ items: [], appliedCoupon: null, discountPercentage: 0, discountAmount: 0, backendCart: null });
        if (getAuthToken()) {
          try {
            await cartApi.clear();
          } catch (_) {}
        }
      },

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
        } catch (_) {}

        // Fallback local validation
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
        if (get().isSyncing) return;
        set({ isSyncing: true });
        try {
          const token = getAuthToken();
          const currentUid = getCurrentUserId();
          const prevUid = get().userId;

          // ONLY clear if switching between two DIFFERENT logged-in accounts
          if (prevUid && currentUid && prevUid !== currentUid) {
            set({ userId: currentUid, items: [], backendCart: null });
          } else if (currentUid) {
            set({ userId: currentUid });
          }

          if (!token) {
            set({ isSyncing: false });
            return;
          }

          const couponCode = get().appliedCoupon || undefined;
          let result = await cartApi.get(couponCode);

          if (result.success && result.data) {
            const backendItems = result.data.items || [];
            const currentLocalItems = get().items;

            // Check if there are any guest items in local state that are NOT in backend DB cart
            const unsyncedItems = currentLocalItems.filter((localItem) => {
              return !backendItems.some((bi: any) => isSameCartItem(bi, localItem));
            });

            // Only push guest items that aren't in the backend DB yet
            if (unsyncedItems.length > 0) {
              for (const item of unsyncedItems) {
                try {
                  await cartApi.addItem({
                    productId: item.product.slug || item.product.id,
                    variantId: item.variant.id,
                    storageOptionId: item.storage.id,
                    lensOptionId: item.lens.id,
                    quantity: item.quantity,
                  });
                } catch (_) {}
              }
              result = await cartApi.get(couponCode);
            }
          }

          if (result.success && result.data) {
            const backendItems = result.data.items || [];
            const mappedItems: CartItem[] = mapBackendToCartItems(backendItems);

            set({
              backendCart: result.data,
              items: mappedItems,
              isSyncing: false,
            });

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

      openCartDrawer: () => set({ isCartDrawerOpen: true }),
      closeCartDrawer: () => set({ isCartDrawerOpen: false }),
      toggleCartDrawer: () => set((state) => ({ isCartDrawerOpen: !state.isCartDrawerOpen })),

      getSubtotal: () => {
        const bc = get().backendCart;
        if (bc && bc.items && bc.items.length > 0) return bc.subtotal;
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
        userId: state.userId,
        items: state.items,
        appliedCoupon: state.appliedCoupon,
        discountPercentage: state.discountPercentage,
        discountAmount: state.discountAmount,
      }),
    }
  )
);

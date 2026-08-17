/**
 * Odyssey Store API Client
 * All requests go to the backend /api/v1/store/* with the Spoken Odyssey user JWT.
 */

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";
const STORE_BASE = `${BASE_URL}/api/v1/store`;

export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("spoken_odyssey_token") ||
    localStorage.getItem("spokenOdysseyToken") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("token") ||
    null
  );
};

const buildHeaders = (extra: Record<string, string> = {}): Record<string, string> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extra,
  };
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  pagination?: { total: number; page: number; totalPages: number };
  message?: string;
};

const request = async <T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const url = `${STORE_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...buildHeaders(),
      ...(options.headers as Record<string, string> || {}),
    },
  });

  const text = await response.text();
  let json: any = null;

  try {
    json = text ? JSON.parse(text) : {};
  } catch (_) {
    if (!response.ok) {
      const error = new Error(`Server error (${response.status}): Please restart the backend server so new routes take effect.`);
      (error as any).statusCode = response.status;
      throw error;
    }
    throw new Error("Invalid response format received from server.");
  }

  if (!response.ok) {
    const error = new Error(json.message || `Request failed with status ${response.status}`);
    (error as any).statusCode = response.status;
    throw error;
  }

  return json;
};

// ===========================
// PRODUCTS
// ===========================

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  badge: string;
  rating: number;
  reviewsCount: number;
  basePrice: number;
  originalPrice: number | null;
  description: string;
  features: string[];
  specs: Record<string, string>;
  images: {
    hero?: string;
    front?: string;
    side?: string;
    lifestyle?: string;
    angle3D?: string;
  };
  hardwareHotspots: Array<{ id: string; title: string; description: string; x: number; y: number }>;
  variants: StoreVariant[];
  options: StoreOption[];
};

export type StoreVariant = {
  id: string;
  productId: string;
  name: string;
  colorHex: string;
  colorName: string;
  badge: string;
  sku: string;
  stock: number;
};

export type StoreOption = {
  id: string;
  productId: string;
  type: "storage" | "lens";
  name: string;
  size?: string;
  description?: string;
  priceAdd: number;
  sku: string;
};

export const productsApi = {
  getAll: (params?: Record<string, string | number | undefined>) => {
    const qs = params
      ? "?" + Object.entries(params)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
          .join("&")
      : "";
    return request<StoreProduct[]>(`/products${qs}`);
  },
  getBySlug: (slugOrId: string) => request<StoreProduct>(`/products/${slugOrId}`),
};

export const categoriesApi = {
  getAll: () => request<StoreCategory[]>("/categories"),
  getBySlug: (slug: string) => request<StoreCategory>(`/categories/${slug}`),
};

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  _count?: { products: number };
};

// ===========================
// CART
// ===========================

export type StoreCartItem = {
  id: string;
  cartItemId: string;
  product: Partial<StoreProduct>;
  variant: Partial<StoreVariant> | null;
  storage: Partial<StoreOption> | null;
  lens: Partial<StoreOption> | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type StoreCart = {
  id: string;
  userId: string;
  items: StoreCartItem[];
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  appliedCoupon: { id: string; code: string; discountAmount: number } | null;
};

export const cartApi = {
  get: (couponCode?: string) => {
    const qs = couponCode ? `?couponCode=${encodeURIComponent(couponCode)}` : "";
    return request<StoreCart>(`/cart${qs}`);
  },
  addItem: (body: {
    productId: string;
    variantId?: string;
    storageOptionId?: string;
    lensOptionId?: string;
    quantity?: number;
    mode?: "add" | "set";
  }) =>
    request<StoreCart>("/cart/items", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateQuantity: (itemId: string, quantity: number) =>
    request<StoreCart>(`/cart/items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),
  removeItem: (itemId: string) =>
    request<StoreCart>(`/cart/items/${itemId}`, { method: "DELETE" }),
  clear: () =>
    request<StoreCart>("/cart/clear", { method: "DELETE" }),
};

// ===========================
// COUPONS
// ===========================

export const couponsApi = {
  validate: (code: string, subtotal?: number) =>
    request<{ valid: boolean; coupon: { id: string; code: string; type: string; discountValue: number; discountAmount: number } }>(
      "/coupons/validate",
      {
        method: "POST",
        body: JSON.stringify({ code, subtotal }),
      }
    ),
};

// ===========================
// PAYMENTS
// ===========================

export type CheckoutIntent = {
  clientSecret: string;
  paymentIntentId: string;
  orderNumber: string;
  orderId: string;
  total: number;
};

export type CheckoutSessionResponse = {
  checkoutUrl: string;
  sessionId: string;
  orderNumber: string;
  orderId: string;
  total: number;
};

export const paymentsApi = {
  createCheckoutSession: (body: {
    couponCode?: string;
    items?: Array<{
      productId: string;
      variantId?: string;
      storageOptionId?: string;
      lensOptionId?: string;
      quantity: number;
    }>;
    shippingAddress: Record<string, string>;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
    successUrl?: string;
    cancelUrl?: string;
  }) =>
    request<CheckoutSessionResponse>("/payments/create-checkout-session", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  createIntent: (body: {
    couponCode?: string;
    shippingAddress: Record<string, string>;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
  }) =>
    request<CheckoutIntent>("/payments/create-intent", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  verifySession: (body: { sessionId?: string; orderId?: string }) =>
    request<StoreOrder>("/payments/verify-session", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// ===========================
// ORDERS
// ===========================

export type StoreOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  customerEmail: string;
  customerName: string;
  shippingAddress: Record<string, string>;
  items: Array<{
    id: string;
    productName: string;
    variantName?: string;
    storageName?: string;
    lensName?: string;
    quantity: number;
    unitPrice: number;
    total: number;
    image?: string;
    product?: Partial<StoreProduct>;
  }>;
  shipments: Array<{
    trackingNumber: string;
    carrier: string;
    status: string;
    estimatedDelivery?: string;
  }>;
  statusHistory?: Array<{
    status: string;
    notes?: string;
    createdAt: string;
    changedBy?: string;
  }>;
  coupon?: { code: string; discountValue: number } | null;
  createdAt: string;
};

export type OrderTracking = {
  orderId: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  estimatedDelivery?: string;
  tracking: { trackingNumber?: string; carrier: string; status: string };
  timeline: Array<{ status: string; label: string; description: string; timestamp: string; completed: boolean }>;
  items: StoreOrder["items"];
  total: number;
};

export const ordersApi = {
  getMyOrders: (page = 1, limit = 10) =>
    request<StoreOrder[]>(`/orders?page=${page}&limit=${limit}`),
  getById: (id: string) => request<StoreOrder>(`/orders/${id}`),
  getTracking: (id: string) => request<OrderTracking>(`/orders/${id}/tracking`),
  dispatch: (id: string, body?: { carrier?: string; trackingNumber?: string; labelUrl?: string; notes?: string }) =>
    request<{ success: boolean; status: string; shipment: any }>(`/orders/${id}/dispatch`, {
      method: "POST",
      body: JSON.stringify(body || {}),
    }),
};

// ===========================
// REVIEWS
// ===========================

export const reviewsApi = {
  getProductReviews: (productId: string, page = 1) =>
    request<{
      reviews: Array<{ id: string; rating: number; title?: string; comment: string; verifiedPurchase: boolean; createdAt: string; user: { displayName: string; photoURL?: string } }>;
      averageRating: number;
      reviewCount: number;
    }>(`/reviews/product/${productId}?page=${page}`),
  submit: (productId: string, body: { rating: number; title?: string; comment: string }) =>
    request(`/reviews/product/${productId}`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  delete: (reviewId: string) =>
    request(`/reviews/${reviewId}`, { method: "DELETE" }),
};

// ===========================
// SHIPPING
// ===========================

export const shippingApi = {
  calculate: (subtotal: number) =>
    request<{ methods: Array<{ id: string; name: string; cost: number; isFree: boolean; estimatedDays: string }> }>(
      "/shipping/calculate",
      {
        method: "POST",
        body: JSON.stringify({ subtotal }),
      }
    ),
};

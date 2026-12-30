"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import toast, { Toaster } from "react-hot-toast";
import { apiFetch, ApiError } from "@/lib/api";
import { getFirebaseAuthInstance, isFirebaseConfigured } from "@/lib/firebase";
import type { Product, UserProfile } from "@/types";

export interface CartItem {
  productId: string;
  title: string;
  slug: string;
  thumbnailUrl: string;
  categoryName: string;
  fileType: string;
  sellerName: string;
  price: number;
  discountPrice: number | null;
}

interface RefreshUserOptions {
  throwOnError?: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isBlocked: boolean;
  authError: string | null;
  setManualAuthFlow: (active: boolean) => void;
  refreshUser: (
    overrideToken?: string,
    profileHints?: { name?: string; image?: string },
    options?: RefreshUserOptions
  ) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product | CartItem) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  hasItem: (productId: string) => boolean;
  count: number;
}

interface CompareContextValue {
  items: Product[];
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isCompared: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const CartContext = createContext<CartContextValue | null>(null);
const CompareContext = createContext<CompareContextValue | null>(null);

const CART_KEY = "pixelmart_cart_v2";
const COMPARE_KEY = "pixelmart_compare_v2";

export function AppProviders({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const manualAuthInFlightRef = useRef(false);
  const inFlightSyncRef = useRef<{
    key: string;
    promise: Promise<{ user: UserProfile | null; error: unknown }>;
  } | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [compareItems, setCompareItems] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const setManualAuthFlow = useCallback((active: boolean) => {
    manualAuthInFlightRef.current = active;
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        if (savedCart) setCartItems(JSON.parse(savedCart));
        const savedCompare = localStorage.getItem(COMPARE_KEY);
        if (savedCompare) setCompareItems(JSON.parse(savedCompare));
      } catch {
        // ignore corrupted storage
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore quota errors
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore quota errors
    }
  }, [compareItems, hydrated]);

  const refreshUser = useCallback(
    async (
      overrideToken?: string,
      profileHints?: { name?: string; image?: string },
      options?: RefreshUserOptions
    ): Promise<UserProfile | null> => {
      const syncKey = overrideToken ? `tok:${overrideToken.slice(-24)}` : "session";
      let outcome: { user: UserProfile | null; error: unknown };

      if (inFlightSyncRef.current?.key === syncKey) {
        outcome = await inFlightSyncRef.current.promise;
      } else {
        const promise = (async () => {
          try {
            setAuthError(null);
            const res = await apiFetch<UserProfile>("/api/users/sync", {
              method: "POST",
              auth: !overrideToken,
              bearerToken: overrideToken,
              body: profileHints || {},
            });
            setUser(res.data);
            setIsBlocked(false);
            return { user: res.data, error: null };
          } catch (err) {
            const msg = err instanceof Error ? err.message : "Authentication verification failed.";
            setIsBlocked(err instanceof ApiError && err.code === "ACCOUNT_BLOCKED");
            setUser(null);
            setAuthError(msg);
            return { user: null, error: err };
          }
        })().finally(() => {
          if (inFlightSyncRef.current?.key === syncKey) inFlightSyncRef.current = null;
        });

        inFlightSyncRef.current = { key: syncKey, promise };
        outcome = await promise;
      }

      if (outcome.error && options?.throwOnError) throw outcome.error;
      return outcome.user;
    },
    []
  );

  // Wait strictly for Firebase auth resolution before protected route redirects (prevents reload bounces)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      const id = requestAnimationFrame(() => setIsLoading(false));
      return () => cancelAnimationFrame(id);
    }
    const auth = getFirebaseAuthInstance();
    if (!auth) {
      const id = requestAnimationFrame(() => setIsLoading(false));
      return () => cancelAnimationFrame(id);
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (manualAuthInFlightRef.current) return;
      if (fbUser) {
        setIsLoading(true);
        const token = await fbUser.getIdToken();
        await refreshUser(token, {
          name: fbUser.displayName || undefined,
          image: fbUser.photoURL || undefined,
        });
        setIsLoading(false);
      } else {
        setUser(null);
        setIsBlocked(false);
        setAuthError(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        await firebaseSignOut(auth);
      } catch {
        // ignore network errors on logout
      }
    }
    setUser(null);
    setIsBlocked(false);
    setAuthError(null);
    setCartItems([]);
    toast.success("Signed out safely.");
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        toast.error("Please log in to save products to your wishlist.");
        return false;
      }
      const res = await apiFetch<{ productId: string; wishlisted: boolean }>(
        `/api/users/me/wishlist/${encodeURIComponent(productId)}`,
        { method: "POST", auth: true }
      );
      setUser((prev) => {
        if (!prev) return prev;
        const set = new Set(prev.wishlist || []);
        if (res.data.wishlisted) set.add(productId);
        else set.delete(productId);
        return { ...prev, wishlist: Array.from(set) };
      });
      toast.success(res.data.wishlisted ? "Saved to wishlist" : "Removed from wishlist");
      return res.data.wishlisted;
    },
    [user]
  );

  const isWishlisted = useCallback(
    (productId: string) => Boolean(user?.wishlist?.includes(productId)),
    [user]
  );

  const addItem = useCallback((product: Product | CartItem) => {
    const productId = "productId" in product ? product.productId : product.id;
    const item: CartItem = {
      productId,
      title: product.title,
      slug: product.slug,
      thumbnailUrl: product.thumbnailUrl,
      categoryName: product.categoryName,
      fileType: product.fileType,
      sellerName: product.sellerName,
      price: product.price,
      discountPrice: product.discountPrice,
    };
    setCartItems((prev) => {
      if (prev.some((i) => i.productId === productId)) {
        toast("Already in your cart.");
        return prev;
      }
      toast.success("Added to cart");
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);
  const hasItem = useCallback((productId: string) => cartItems.some((i) => i.productId === productId), [cartItems]);

  const addToCompare = useCallback((product: Product) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === product.id)) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 3) {
        toast.error("You can compare up to 3 products at a time.");
        return prev;
      }
      toast.success("Added to comparison");
      return [...prev, product];
    });
  }, []);

  const removeFromCompare = useCallback((productId: string) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const clearCompare = useCallback(() => setCompareItems([]), []);
  const isCompared = useCallback((productId: string) => compareItems.some((p) => p.id === productId), [compareItems]);

  const authValue = useMemo<AuthContextValue>(
    () => ({ user, isLoading, isBlocked, authError, setManualAuthFlow, refreshUser, logout, toggleWishlist, isWishlisted }),
    [user, isLoading, isBlocked, authError, setManualAuthFlow, refreshUser, logout, toggleWishlist, isWishlisted]
  );

  const cartValue = useMemo<CartContextValue>(
    () => ({ items: cartItems, addItem, removeItem, clearCart, hasItem, count: cartItems.length }),
    [cartItems, addItem, removeItem, clearCart, hasItem]
  );

  const compareValue = useMemo<CompareContextValue>(
    () => ({ items: compareItems, addToCompare, removeFromCompare, clearCompare, isCompared }),
    [compareItems, addToCompare, removeFromCompare, clearCompare, isCompared]
  );

  return (
    <AuthContext.Provider value={authValue}>
      <CartContext.Provider value={cartValue}>
        <CompareContext.Provider value={compareValue}>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "#0f172a",
                color: "#ffffff",
                fontSize: "0.875rem",
                borderRadius: "0.75rem",
                padding: "10px 14px",
              },
              success: { iconTheme: { primary: "#10b981", secondary: "#ffffff" } },
              error: { iconTheme: { primary: "#e11d48", secondary: "#ffffff" } },
            }}
          />
        </CompareContext.Provider>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AppProviders");
  return ctx;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within AppProviders");
  return ctx;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within AppProviders");
  return ctx;
}

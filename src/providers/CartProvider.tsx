
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { useSession } from "@/lib/auth-client";

export interface CartProduct {
    _id: string;
    name: string;
    image: string;
    storeName: string;
    category: string;
    unit: string;
    price: number;
    discount: number;
    stock: number;
}

export interface CartItem extends CartProduct {
    quantity: number;
}

interface CartContextType {
    cartItems: CartItem[];
    totalItems: number;
    subtotal: number;
    addToCart: (product: CartProduct) => boolean;
    increaseQuantity: (productId: string) => void;
    decreaseQuantity: (productId: string) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "greenbasket-cart";

const EMPTY_CART: CartItem[] = [];

let cartSnapshot: CartItem[] = EMPTY_CART;
let isInitialized = false;

const listeners = new Set<() => void>();

function initializeCart() {
    if (isInitialized || typeof window === "undefined") return;

    isInitialized = true;

    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (savedCart) {
            const parsedCart: unknown = JSON.parse(savedCart);

            if (Array.isArray(parsedCart)) {
                cartSnapshot = parsedCart as CartItem[];
            }
        }
    } catch (error) {
        console.error("Failed to load cart:", error);
        cartSnapshot = EMPTY_CART;
    }
}

function getSnapshot(): CartItem[] {
    initializeCart();
    return cartSnapshot;
}

function getServerSnapshot(): CartItem[] {
    return EMPTY_CART;
}

function subscribe(listener: () => void) {
    listeners.add(listener);

    const handleStorageChange = (event: StorageEvent) => {
        if (event.key !== CART_STORAGE_KEY && event.key !== null) return;

        isInitialized = false;
        initializeCart();
        notifyListeners();
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", handleStorageChange);
    };
}

function notifyListeners() {
    listeners.forEach((listener) => listener());
}

function updateCart(updater: (items: CartItem[]) => CartItem[]) {
    initializeCart();

    const updatedCart = updater(cartSnapshot);

    if (updatedCart === cartSnapshot) return;

    cartSnapshot = updatedCart;

    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cartSnapshot)
        );
    } catch (error) {
        console.error("Failed to save cart:", error);
    }

    notifyListeners();
}

export function CartProvider({ children }: { children: ReactNode }) {
    const { data: session } = useSession();

    const cartItems = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );

    const addToCart = useCallback(
        (product: CartProduct): boolean => {
            // Only authenticated customers can add products to cart.
            if (session?.user.accountRole !== "USER") return false;

            if (product.stock <= 0) return false;

            initializeCart();

            const existingItem = cartSnapshot.find(
                (item) => item._id === product._id
            );

            if (existingItem && existingItem.quantity >= product.stock) {
                return false;
            }

            updateCart((previousItems) => {
                if (existingItem) {
                    return previousItems.map((item) =>
                        item._id === product._id
                            ? {
                                  ...item,
                                  ...product,
                                  quantity: item.quantity + 1,
                              }
                            : item
                    );
                }

                return [...previousItems, { ...product, quantity: 1 }];
            });

            return true;
        },
        [session]
    );

    const increaseQuantity = useCallback((productId: string) => {
        updateCart((previousItems) =>
            previousItems.map((item) =>
                item._id === productId && item.quantity < item.stock
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    }, []);

    const decreaseQuantity = useCallback((productId: string) => {
        updateCart((previousItems) =>
            previousItems
                .map((item) =>
                    item._id === productId
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }, []);

    const removeFromCart = useCallback((productId: string) => {
        updateCart((previousItems) =>
            previousItems.filter((item) => item._id !== productId)
        );
    }, []);

    const clearCart = useCallback(() => {
        updateCart(() => EMPTY_CART);
    }, []);

    const totalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = cartItems.reduce((total, item) => {
        const discountedPrice =
            item.price - (item.price * item.discount) / 100;

        return total + discountedPrice * item.quantity;
    }, 0);

    const value = useMemo(
        () => ({
            cartItems,
            totalItems,
            subtotal,
            addToCart,
            increaseQuantity,
            decreaseQuantity,
            removeFromCart,
            clearCart,
        }),
        [
            cartItems,
            totalItems,
            subtotal,
            addToCart,
            increaseQuantity,
            decreaseQuantity,
            removeFromCart,
            clearCart,
        ]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart must be used within CartProvider");
    }

    return context;
}

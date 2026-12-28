"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShoppingCart,
    Trash2,
    ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/providers/CartProvider";

const formatPrice = (amount: number) => `৳${amount.toFixed(2)}`;

export default function CartPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const {
        cartItems,
        totalItems,
        subtotal,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
    } = useCart();

    const isNonCustomer =
        !!session && session.user.accountRole !== "USER";

    // Prevent Admin and Store Manager from accessing Customer Cart.
    useEffect(() => {
        if (!isPending && isNonCustomer) {
            router.replace("/dashboard");
        }
    }, [isPending, isNonCustomer, router]);

    const handleCheckout = () => {
        if (isPending) return;

        if (session && session.user.accountRole !== "USER") {
            router.replace("/dashboard");
            return;
        }

        if (!session) {
            toast.error("Please login to proceed with checkout.");
            router.push("/login?callbackUrl=%2Fcheckout");
            return;
        }

        router.push("/checkout");
    };

    if (isPending || isNonCustomer) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#faf9e9]">
                <p className="text-sm font-medium text-[#0B4A20]">
                    Loading...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#faf9e9] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#087B2B] hover:text-[#065F22]"
                    >
                        <ArrowLeft size={17} />
                        Continue Shopping
                    </Link>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-[#16451f] sm:text-4xl">
                                My Shopping Cart
                            </h1>

                            <p className="mt-2 text-sm text-gray-500">
                                {totalItems}{" "}
                                {totalItems === 1 ? "item" : "items"} in your
                                cart
                            </p>
                        </div>

                        {cartItems.length > 0 && (
                            <button
                                type="button"
                                onClick={clearCart}
                                className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50"
                            >
                                <Trash2 size={16} />
                                Clear Cart
                            </button>
                        )}
                    </div>
                </div>

                {cartItems.length === 0 ? (
                    <div className="rounded-2xl border border-[#e5e8d8] bg-white px-5 py-16 text-center shadow-sm">
                        <ShoppingBag
                            size={48}
                            className="mx-auto text-[#087B2B]"
                        />

                        <h2 className="mt-6 text-2xl font-bold text-[#16451f]">
                            Your Cart is Empty
                        </h2>

                        <p className="mt-3 text-sm text-gray-500">
                            You have not added any groceries to your cart yet.
                        </p>

                        <Link
                            href="/shop"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#087B2B] px-6 py-3 font-semibold text-white hover:bg-[#065F22]"
                        >
                            <ShoppingCart size={18} />
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
                        <div className="space-y-4 lg:col-span-2">
                            {cartItems.map((item, index) => {
                                const discountedPrice =
                                    item.price -
                                    (item.price * item.discount) / 100;

                                return (
                                    <motion.div
                                        key={item._id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: 0.3,
                                            delay: index * 0.05,
                                        }}
                                        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#e5e8d8] bg-white p-4 shadow-sm sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-5 sm:p-5"
                                    >
                                        <div className="relative h-28 w-full overflow-hidden rounded-xl bg-[#f3f5e9] sm:w-28">
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                unoptimized
                                                sizes="112px"
                                                className="object-contain p-3"
                                            />
                                        </div>

                                        <div className="flex min-w-0 flex-col">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h2 className="text-lg font-bold text-[#16451f]">
                                                        {item.name}
                                                    </h2>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        {item.storeName}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {item.category} ·{" "}
                                                        {item.unit}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeFromCart(item._id)
                                                    }
                                                    aria-label={`Remove ${item.name}`}
                                                    className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>

                                            <div className="mt-auto grid grid-cols-1 items-center gap-4 pt-5 sm:grid-cols-[1fr_auto_1fr]">
                                                <div>
                                                    <span className="font-bold text-[#087B2B]">
                                                        {formatPrice(
                                                            discountedPrice
                                                        )}
                                                    </span>

                                                    {item.discount > 0 && (
                                                        <span className="ml-2 text-sm text-gray-400 line-through">
                                                            {formatPrice(
                                                                item.price
                                                            )}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex w-fit items-center gap-3 rounded-lg border border-[#e5e8d8] p-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            decreaseQuantity(
                                                                item._id
                                                            )
                                                        }
                                                        aria-label={`Decrease ${item.name} quantity`}
                                                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#087B2B] hover:bg-[#e8f2cf]"
                                                    >
                                                        <Minus size={16} />
                                                    </button>

                                                    <span className="min-w-6 text-center text-sm font-bold tabular-nums text-[#16451f]">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            increaseQuantity(
                                                                item._id
                                                            )
                                                        }
                                                        disabled={
                                                            item.quantity >=
                                                            item.stock
                                                        }
                                                        aria-label={`Increase ${item.name} quantity`}
                                                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#087B2B] hover:bg-[#e8f2cf] disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                </div>

                                                <p className="text-left font-bold text-[#16451f] sm:text-right">
                                                    {formatPrice(
                                                        discountedPrice *
                                                            item.quantity
                                                    )}
                                                </p>
                                            </div>

                                            {item.quantity >= item.stock && (
                                                <p className="mt-2 text-xs text-amber-600">
                                                    Maximum available stock
                                                    reached.
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        <aside className="rounded-2xl border border-[#e5e8d8] bg-white p-6 shadow-sm lg:sticky lg:top-24">
                            <h2 className="text-xl font-bold text-[#16451f]">
                                Order Summary
                            </h2>

                            <div className="mt-6 space-y-4 border-b border-gray-100 pb-5">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Total Items</span>

                                    <span className="font-semibold text-[#16451f]">
                                        {totalItems}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Subtotal</span>

                                    <span className="font-semibold text-[#16451f]">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between py-5">
                                <span className="font-bold text-[#16451f]">
                                    Estimated Total
                                </span>

                                <span className="text-2xl font-bold text-[#087B2B]">
                                    {formatPrice(subtotal)}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckout}
                                disabled={isPending}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087B2B] px-5 py-4 font-bold text-white hover:bg-[#065F22] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Proceed to Checkout
                                <ArrowRight size={19} />
                            </button>
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
}
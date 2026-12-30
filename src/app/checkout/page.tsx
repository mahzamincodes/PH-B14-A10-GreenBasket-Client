
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/providers/CartProvider";
import {
    ArrowLeft,
    ArrowRight,
    MapPin,
    Phone,
    UserRound,
    LockKeyhole,
    ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const DELIVERY_CHARGE = 60;

const formatPrice = (amount: number) => `৳${amount.toFixed(2)}`;

export default function CheckoutPage() {
    const { cartItems, totalItems, subtotal } = useCart();

    const [deliveryInfo, setDeliveryInfo] = useState({
        name: "",
        phone: "",
        address: "",
    });

    const [loading, setLoading] = useState(false);

    // Original subtotal before product discounts
    const originalSubtotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // CartProvider subtotal already includes product discounts
    const discountAmount = originalSubtotal - subtotal;

    const deliveryCharge =
        cartItems.length > 0 ? DELIVERY_CHARGE : 0;

    const finalTotal = subtotal + deliveryCharge;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (cartItems.length === 0) {
            toast.error("Your cart is empty.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/orders/checkout/session`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        items: cartItems.map((item) => ({
                            productId: item._id,
                            quantity: item.quantity,
                        })),
                        deliveryInfo,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Checkout failed.");
            }

            if (!data.checkoutUrl) {
                throw new Error("Stripe checkout URL was not generated.");
            }

            window.location.assign(data.checkoutUrl);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#faf9e9] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <Link
                    href="/cart"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#087B2B] hover:text-[#065F22]"
                >
                    <ArrowLeft size={17} />
                    Back to Cart
                </Link>

                <div className="mb-8 mt-6">
                    <h1 className="text-3xl font-bold text-[#16451f] sm:text-4xl">
                        Checkout
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Complete your delivery information and place your order.
                    </p>
                </div>

                {cartItems.length === 0 ? (
                    <div className="rounded-2xl border border-[#e5e8d8] bg-white px-5 py-16 text-center shadow-sm">
                        <ShoppingBag
                            size={48}
                            className="mx-auto text-[#087B2B]"
                        />
                        <h2 className="mt-5 text-2xl font-bold text-[#16451f]">
                            Your Cart is Empty
                        </h2>
                        <Link
                            href="/shop"
                            className="mt-6 inline-flex rounded-xl bg-[#087B2B] px-6 py-3 font-semibold text-white hover:bg-[#065F22]"
                        >
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3"
                    >
                        <motion.section
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-2xl border border-[#e5e8d8] bg-white p-6 shadow-sm lg:col-span-2 sm:p-8"
                        >
                            <h2 className="text-xl font-bold text-[#16451f]">
                                Delivery Information
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Where should we deliver your groceries?
                            </p>

                            <div className="mt-7 space-y-5">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-2 block text-sm font-semibold text-[#16451f]"
                                    >
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <UserRound
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            id="name"
                                            type="text"
                                            required
                                            minLength={2}
                                            maxLength={100}
                                            value={deliveryInfo.name}
                                            onChange={(e) =>
                                                setDeliveryInfo({
                                                    ...deliveryInfo,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="Enter your full name"
                                            className="w-full rounded-xl border border-[#e5e8d8] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#087B2B] focus:ring-2 focus:ring-[#087B2B]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="mb-2 block text-sm font-semibold text-[#16451f]"
                                    >
                                        Phone Number
                                    </label>
                                    <div className="relative">
                                        <Phone
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            id="phone"
                                            type="tel"
                                            required
                                            minLength={7}
                                            maxLength={20}
                                            value={deliveryInfo.phone}
                                            onChange={(e) =>
                                                setDeliveryInfo({
                                                    ...deliveryInfo,
                                                    phone: e.target.value,
                                                })
                                            }
                                            placeholder="Enter your phone number"
                                            className="w-full rounded-xl border border-[#e5e8d8] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#087B2B] focus:ring-2 focus:ring-[#087B2B]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="address"
                                        className="mb-2 block text-sm font-semibold text-[#16451f]"
                                    >
                                        Delivery Address
                                    </label>
                                    <div className="relative">
                                        <MapPin
                                            size={18}
                                            className="absolute left-4 top-4 text-gray-400"
                                        />
                                        <textarea
                                            id="address"
                                            required
                                            minLength={5}
                                            maxLength={500}
                                            rows={4}
                                            value={deliveryInfo.address}
                                            onChange={(e) =>
                                                setDeliveryInfo({
                                                    ...deliveryInfo,
                                                    address: e.target.value,
                                                })
                                            }
                                            placeholder="House, road, area, city..."
                                            className="w-full resize-none rounded-xl border border-[#e5e8d8] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#087B2B] focus:ring-2 focus:ring-[#087B2B]/10"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-7 flex items-center gap-3 rounded-xl bg-[#f2f7e9] p-4">
                                <LockKeyhole
                                    size={20}
                                    className="shrink-0 text-[#087B2B]"
                                />
                                <p className="text-xs leading-5 text-gray-600">
                                    Your payment will be securely processed through Stripe Checkout.
                                </p>
                            </div>
                        </motion.section>

                        <aside className="rounded-2xl border border-[#e5e8d8] bg-white p-6 shadow-sm lg:sticky lg:top-24">
                            <h2 className="text-xl font-bold text-[#16451f]">
                                Order Summary
                            </h2>

                            <div className="mt-6 max-h-72 space-y-4 overflow-y-auto border-b border-gray-100 pb-5">
                                {cartItems.map((item) => {
                                    const discountedPrice =
                                        item.price -
                                        (item.price * item.discount) / 100;

                                    return (
                                        <div
                                            key={item._id}
                                            className="flex justify-between gap-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-semibold text-[#16451f]">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {item.quantity} × {formatPrice(discountedPrice)}
                                                </p>
                                            </div>
                                            <span className="shrink-0 font-semibold text-[#087B2B]">
                                                {formatPrice(discountedPrice * item.quantity)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-5 space-y-4">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Total Items</span>
                                    <span className="font-semibold text-[#16451f]">
                                        {totalItems}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-[#16451f]">
                                        {formatPrice(originalSubtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Discount</span>
                                    <span className="font-semibold text-[#087B2B]">
                                        -{formatPrice(discountAmount)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Delivery Charge</span>
                                    <span className="font-semibold text-[#16451f]">
                                        {formatPrice(deliveryCharge)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                                <span className="font-bold text-[#16451f]">
                                    Final Payable
                                </span>
                                <span className="text-2xl font-bold text-[#087B2B]">
                                    {formatPrice(finalTotal)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087B2B] px-5 py-4 font-bold text-white transition hover:bg-[#065F22] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Redirecting to Stripe..."
                                    : "Proceed to Payment"}
                                {!loading && <ArrowRight size={19} />}
                            </button>

                            <p className="mt-4 text-center text-xs text-gray-400">
                                Secure payment powered by Stripe
                            </p>
                        </aside>
                    </form>
                )}
            </div>
        </main>
    );
}

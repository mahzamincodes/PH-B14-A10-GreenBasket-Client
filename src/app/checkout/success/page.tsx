"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
    CheckCircle2,
    Clock3,
    Package,
    ShoppingBag,
    RefreshCw,
    XCircle,
    ShoppingCart,
} from "lucide-react";
import { useCart } from "@/providers/CartProvider";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface PaymentVerification {
    paymentStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED";
    orderStatus: string;
    orderNumber: string;
    totalAmount: number;
    createdAt: string;
}

export default function CheckoutSuccessPage() {
    const { clearCart } = useCart();

    const [sessionId, setSessionId] = useState("");
    const [order, setOrder] = useState<PaymentVerification | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const verifyPayment = useCallback(async (id: string) => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/api/orders/checkout/session/${encodeURIComponent(id)}`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to verify your payment."
                );
            }

            setOrder(data);

            if (data.paymentStatus === "PAID") {
                clearCart();
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Payment verification failed."
            );
        } finally {
            setLoading(false);
        }
    }, [clearCart]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const id = params.get("session_id");

        queueMicrotask(() => {
            if (!id) {
                setError("Checkout session ID was not found.");
                setLoading(false);
                return;
            }

            setSessionId(id);
            void verifyPayment(id);
        });
    }, [verifyPayment]);

    const formatPrice = (amount: number) =>
        `৳${amount.toFixed(2)}`;

    return (
        <main className="min-h-screen bg-[#FAF9E9] px-4 py-16">
            <div className="mx-auto flex max-w-2xl items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full rounded-3xl border border-[#e8f2cf] bg-white p-7 text-center shadow-sm sm:p-12"
                >
                    {loading ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2cf]">
                                <RefreshCw className="h-10 w-10 animate-spin text-[#087B2B]" />
                            </div>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Verifying Payment
                            </h1>

                            <p className="mt-3 text-gray-600">
                                Please wait while we confirm your payment.
                            </p>
                        </>
                    ) : error ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                                <XCircle className="h-10 w-10 text-red-500" />
                            </div>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Verification Failed
                            </h1>

                            <p className="mt-3 text-gray-600">
                                {error}
                            </p>

                            {sessionId && (
                                <button
                                    onClick={() => void verifyPayment(sessionId)}
                                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#087B2B] px-6 py-3 font-semibold text-white transition hover:bg-[#0B4A20]"
                                >
                                    <RefreshCw size={18} />
                                    Try Again
                                </button>
                            )}

                            <div className="mt-5">
                                <Link
                                    href="/shop"
                                    className="font-semibold text-[#087B2B] hover:underline"
                                >
                                    Continue Shopping
                                </Link>
                            </div>
                        </>
                    ) : order?.paymentStatus === "PAID" ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2cf]">
                                <CheckCircle2 className="h-12 w-12 text-[#087B2B]" />
                            </div>

                            <p className="mb-2 font-semibold uppercase tracking-widest text-[#087B2B]">
                                Payment Confirmed
                            </p>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                                Order Successful!
                            </h1>

                            <p className="mt-4 text-gray-600">
                                Thank you for shopping with GreenBasket.
                                Your payment has been successfully received.
                            </p>

                            <div className="mt-8 rounded-2xl bg-[#FAF9E9] p-6 text-left">
                                <div className="flex items-center justify-between border-b border-[#e1e8d6] pb-4">
                                    <span className="text-gray-600">
                                        Order Number
                                    </span>

                                    <span className="font-bold text-[#0B4A20]">
                                        {order.orderNumber}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-gray-600">
                                        Payment Status
                                    </span>

                                    <span className="font-bold text-[#087B2B]">
                                        Paid
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-gray-600">
                                        Total Amount
                                    </span>

                                    <span className="text-xl font-bold text-[#0B4A20]">
                                        {formatPrice(order.totalAmount)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#087B2B] px-7 py-3 font-semibold text-white transition hover:bg-[#0B4A20]"
                                >
                                    <Package size={18} />
                                    View Dashboard
                                </Link>

                                <Link
                                    href="/shop"
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#087B2B] px-7 py-3 font-semibold text-[#087B2B] transition hover:bg-[#e8f2cf]"
                                >
                                    <ShoppingBag size={18} />
                                    Continue Shopping
                                </Link>
                            </div>
                        </>
                    ) : order?.paymentStatus === "FAILED" ||
                      order?.paymentStatus === "EXPIRED" ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                                <XCircle className="h-12 w-12 text-red-500" />
                            </div>

                            <p className="mb-2 font-semibold uppercase tracking-widest text-red-500">
                                {order.paymentStatus === "FAILED"
                                    ? "Payment Failed"
                                    : "Payment Expired"}
                            </p>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                                {order.paymentStatus === "FAILED"
                                    ? "Payment Not Successful"
                                    : "Checkout Session Expired"}
                            </h1>

                            <p className="mt-4 text-gray-600">
                                {order.paymentStatus === "FAILED"
                                    ? "Your payment could not be completed. No successful payment has been recorded for this order."
                                    : "Your checkout session has expired before payment confirmation."}
                            </p>

                            <div className="mt-8 rounded-2xl bg-[#FAF9E9] p-6 text-left">
                                <div className="flex items-center justify-between border-b border-[#e1e8d6] pb-4">
                                    <span className="text-gray-600">
                                        Order Number
                                    </span>

                                    <span className="font-bold text-[#0B4A20]">
                                        {order.orderNumber}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-gray-600">
                                        Payment Status
                                    </span>

                                    <span className="font-bold text-red-500">
                                        {order.paymentStatus}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-gray-600">
                                        Order Status
                                    </span>

                                    <span className="font-bold text-[#0B4A20]">
                                        {order.orderStatus}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-gray-600">
                                        Total Amount
                                    </span>

                                    <span className="text-xl font-bold text-[#0B4A20]">
                                        {formatPrice(order.totalAmount)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-7 rounded-2xl bg-[#FAF9E9] p-5">
                                <div className="flex items-center justify-center gap-2 text-[#087B2B]">
                                    <ShoppingCart size={20} />
                                    <span className="font-semibold">
                                        Your Cart Is Safe
                                    </span>
                                </div>

                                <p className="mt-2 text-sm text-gray-600">
                                    You can return to your cart and try
                                    checkout again.
                                </p>
                            </div>

                            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                                <Link
                                    href="/cart"
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#087B2B] px-7 py-3 font-semibold text-white transition hover:bg-[#0B4A20]"
                                >
                                    <ShoppingCart size={18} />
                                    Return to Cart
                                </Link>

                                <Link
                                    href="/shop"
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#087B2B] px-7 py-3 font-semibold text-[#087B2B] transition hover:bg-[#e8f2cf]"
                                >
                                    <ShoppingBag size={18} />
                                    Continue Shopping
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
                                <Clock3 className="h-11 w-11 text-amber-500" />
                            </div>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Payment Processing
                            </h1>

                            <p className="mt-4 text-gray-600">
                                Your payment has not been confirmed yet.
                                Please wait and try verification again.
                            </p>

                            {order?.orderNumber && (
                                <p className="mt-4 font-semibold text-[#0B4A20]">
                                    Order: {order.orderNumber}
                                </p>
                            )}

                            <button
                                onClick={() => void verifyPayment(sessionId)}
                                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#087B2B] px-6 py-3 font-semibold text-white transition hover:bg-[#0B4A20]"
                            >
                                <RefreshCw size={18} />
                                Verify Again
                            </button>

                            <div className="mt-5">
                                <Link
                                    href="/dashboard"
                                    className="font-semibold text-[#087B2B] hover:underline"
                                >
                                    Go to Dashboard
                                </Link>
                            </div>
                        </>
                    )}
                </motion.div>
            </div>
        </main>
    );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
    XCircle,
    ShoppingCart,
    RefreshCw,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface PaymentVerification {
    paymentStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED";
    orderStatus: string;
    orderNumber: string;
    totalAmount: number;
    createdAt: string;
}

export default function CheckoutFailPage() {
    const router = useRouter();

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
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Payment verification failed."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const id = params.get("session_id") || "";

        queueMicrotask(() => {
            setSessionId(id);

            if (id) {
                void verifyPayment(id);
            } else {
                setLoading(false);
            }
        });
    }, [verifyPayment]);

    useEffect(() => {
        if (order?.paymentStatus === "PAID" && sessionId) {
            router.replace(
                `/checkout/success?session_id=${encodeURIComponent(sessionId)}`
            );
        }
    }, [order, router, sessionId]);

    const formatPrice = (amount: number) =>
        `৳${amount.toFixed(2)}`;

    const isExpired = order?.paymentStatus === "EXPIRED";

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
                                Please wait while we check your payment status.
                            </p>
                        </>
                    ) : order?.paymentStatus === "PAID" ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2cf]">
                                <RefreshCw className="h-10 w-10 animate-spin text-[#087B2B]" />
                            </div>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Payment Confirmed
                            </h1>

                            <p className="mt-3 text-gray-600">
                                Redirecting you to your order confirmation...
                            </p>
                        </>
                    ) : order?.paymentStatus === "PENDING" ? (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2cf]">
                                <RefreshCw className="h-10 w-10 animate-spin text-[#087B2B]" />
                            </div>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Payment Processing
                            </h1>

                            <p className="mt-4 text-gray-600">
                                Your payment is still being verified. Please check again.
                            </p>

                            <button
                                onClick={() => {
                                    if (sessionId) {
                                        void verifyPayment(sessionId);
                                    }
                                }}
                                disabled={!sessionId || loading}
                                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#087B2B] px-7 py-3 font-semibold text-white transition hover:bg-[#0B4A20] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RefreshCw size={18} />
                                Check Payment Again
                            </button>
                        </>
                    ) : error ? (
                        <>
                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                                Unable to Verify Payment
                            </h1>

                            <p className="mt-4 text-gray-600">
                                {error}
                            </p>

                            <button
                                onClick={() => {
                                    if (sessionId) {
                                        void verifyPayment(sessionId);
                                    }
                                }}
                                disabled={!sessionId || loading}
                                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#087B2B] px-7 py-3 font-semibold text-white transition hover:bg-[#0B4A20] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RefreshCw size={18} />
                                Try Again
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                                <XCircle className="h-12 w-12 text-red-500" />
                            </div>

                            <p className="mb-2 font-semibold uppercase tracking-widest text-red-500">
                                {isExpired ? "Payment Expired" : "Payment Failed"}
                            </p>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                                {isExpired
                                    ? "Checkout Session Expired"
                                    : "Payment Not Successful"}
                            </h1>

                            <p className="mt-4 text-gray-600">
                                {isExpired
                                    ? "Your checkout session expired before payment confirmation."
                                    : "Your payment could not be completed. No successful payment has been recorded for this order."}
                            </p>

                            {order && (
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

                                        <span className="font-bold text-red-500 capitalize">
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
                            )}

                            <div className="mt-8 rounded-2xl bg-[#FAF9E9] p-5">
                                <div className="flex items-center justify-center gap-2 text-[#087B2B]">
                                    <ShoppingCart size={20} />
                                    <span className="font-semibold">
                                        Your Cart Is Safe
                                    </span>
                                </div>

                                <p className="mt-2 text-sm text-gray-600">
                                    Your cart items have been preserved. You can return to your cart
                                    and try checkout again whenever you are ready.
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
                                    href="/checkout"
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#087B2B] px-7 py-3 font-semibold text-[#087B2B] transition hover:bg-[#e8f2cf]"
                                >
                                    <RefreshCw size={18} />
                                    Retry Checkout
                                </Link>
                            </div>
                        </>
                    )}
                </motion.div>
            </div>
        </main>
    );
}


"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import Link from "next/link";
import {
    XCircle,
    ShoppingCart,
    ArrowLeft,
    ShieldCheck,
    RefreshCw,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type CancelStatus = "loading" | "success" | "error";

export default function CheckoutCancelPage() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("order_id");

    const [status, setStatus] = useState<CancelStatus>("loading");
    const [error, setError] = useState("");

    const requestStarted = useRef(false);

    const cancelOrder = useCallback(async () => {
        if (!orderId) {
            setStatus("error");
            setError("Order ID was not found. Please check your orders.");
            return;
        }

        if (!API_URL) {
            setStatus("error");
            setError("Server configuration is missing.");
            return;
        }

        try {
            setStatus("loading");
            setError("");

            const response = await fetch(
                `${API_URL}/api/orders/customer/orders/${encodeURIComponent(orderId)}/cancel`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to cancel this order."
                );
            }

            setStatus("success");
        } catch (err) {
            setStatus("error");

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        }
    }, [orderId]);

    useEffect(() => {
        if (requestStarted.current) return;

        requestStarted.current = true;
        void cancelOrder();
    }, [cancelOrder]);

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAF9E9] px-4 py-16">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-xl rounded-3xl border border-[#e8f2cf] bg-white p-8 text-center shadow-sm sm:p-12"
            >
                {status === "loading" ? (
                    <>
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2cf]">
                            <RefreshCw className="h-10 w-10 animate-spin text-[#087B2B]" />
                        </div>

                        <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                            Cancelling Checkout
                        </h1>

                        <p className="mt-4 leading-relaxed text-gray-600">
                            Please wait while we update your order status.
                        </p>
                    </>
                ) : status === "error" ? (
                    <>
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
                            <XCircle className="h-12 w-12 text-amber-500" />
                        </div>

                        <h1 className="font-serif text-3xl font-bold text-[#0B4A20]">
                            Unable to Cancel Checkout
                        </h1>

                        <p className="mt-4 leading-relaxed text-gray-600">
                            {error}
                        </p>

                        <p className="mt-3 text-sm text-gray-500">
                            Your payment status may have changed. Please check
                            your orders before trying checkout again.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                requestStarted.current = false;
                                void cancelOrder();
                            }}
                            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#087B2B] px-7 py-3 font-semibold text-white transition hover:bg-[#0B4A20]"
                        >
                            <RefreshCw size={18} />
                            Try Again
                        </button>
                    </>
                ) : (
                    <>
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
                            <XCircle className="h-12 w-12 text-amber-500" />
                        </div>

                        <p className="mb-2 font-semibold uppercase tracking-widest text-amber-600">
                            Checkout Cancelled
                        </p>

                        <h1 className="font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                            Payment Not Completed
                        </h1>

                        <p className="mt-5 leading-relaxed text-gray-600">
                            Your checkout was cancelled successfully.
                            No successful payment has been recorded.
                        </p>

                        <div className="mt-7 rounded-2xl bg-[#FAF9E9] p-5">
                            <div className="flex items-center justify-center gap-2 text-[#087B2B]">
                                <ShieldCheck size={21} />
                                <span className="font-semibold">
                                    Your Cart Is Safe
                                </span>
                            </div>

                            <p className="mt-2 text-sm text-gray-600">
                                Your cart items have been preserved. You can
                                return and try checkout again whenever you
                                are ready.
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
                                <ArrowLeft size={18} />
                                Continue Shopping
                            </Link>
                        </div>
                    </>
                )}
            </motion.div>
        </main>
    );
}

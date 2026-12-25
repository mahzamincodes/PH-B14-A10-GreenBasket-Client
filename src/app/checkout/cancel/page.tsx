
"use client";

import { motion } from "motion/react";
import Link from "next/link";
import {
    XCircle,
    ShoppingCart,
    ArrowLeft,
    ShieldCheck,
} from "lucide-react";

export default function CheckoutCancelPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAF9E9] px-4 py-16">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-xl rounded-3xl border border-[#e8f2cf] bg-white p-8 text-center shadow-sm sm:p-12"
            >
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
                    Your checkout process was cancelled before payment
                    confirmation. No successful payment has been recorded.
                </p>

                <div className="mt-7 rounded-2xl bg-[#FAF9E9] p-5">
                    <div className="flex items-center justify-center gap-2 text-[#087B2B]">
                        <ShieldCheck size={21} />
                        <span className="font-semibold">
                            Your Cart Is Safe
                        </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-600">
                        Your cart items have been preserved. You can return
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
                        href="/shop"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#087B2B] px-7 py-3 font-semibold text-[#087B2B] transition hover:bg-[#e8f2cf]"
                    >
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </Link>
                </div>
            </motion.div>
        </main>
    );
}

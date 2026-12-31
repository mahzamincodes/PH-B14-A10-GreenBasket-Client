"use client";

import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";

export default function LoadingPage() {
    return (
        <div
            role="status"
            aria-label="Loading GreenBasket"
            className="min-h-screen flex items-center justify-center bg-[#FAF9E9] px-6"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center gap-4 text-center"
            >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f2cf] text-[#087B2B]">
                    <ShoppingBag size={32} />
                </div>

                <h2 className="font-serif text-2xl font-bold text-[#0B4A20] sm:text-3xl">
                    GreenBasket
                </h2>

                <p className="text-sm text-gray-600">
                    Loading your grocery marketplace...
                </p>

                <div className="w-full max-w-xs h-1.5 rounded-full bg-[#e8f2cf] overflow-hidden">
                    <div className="h-full bg-[#087B2B] animate-pulse" />
                </div>
            </motion.div>
        </div>
    );
}

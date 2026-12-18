
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Leaf, RefreshCw, ArrowRight } from "lucide-react";

interface Category {
    name: string;
    image: string;
    productCount: number;
}

interface CategoriesResponse {
    success: boolean;
    message: string;
    data: Category[];
}

const GRAINS_IMAGE =
    "https://www.enterprisesg.gov.sg/-/media/esg/images/js-sez/03-company-profile-agrocorp-opt1.png";

export default function Categories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        const controller = new AbortController();

        async function fetchCategories() {
            try {
                setError("");

                const apiUrl = process.env.NEXT_PUBLIC_API_URL;

                if (!apiUrl) {
                    throw new Error("API URL is not configured.");
                }

                const response = await fetch(
                    `${apiUrl}/api/products/categories`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to load product categories.");
                }

                const result: CategoriesResponse = await response.json();

                if (!result.success || !Array.isArray(result.data)) {
                    throw new Error("Invalid category data received.");
                }

                setCategories(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchCategories();

        return () => controller.abort();
    }, [retryCount]);

    return (
        <section className="bg-[#faf9e9] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">

                {/* Section Heading */}
                <motion.div
                    initial={shouldReduceMotion ? false : {
                        opacity: 0,
                        y: 25,
                    }}
                    whileInView={{
                        opacity: 1,
                        y: 0,
                    }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6 }}
                    className="mb-10 sm:mb-12"
                >
                    <div className="text-center">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#087d2c]">
                            <Leaf size={16} />
                            Explore Freshness
                        </div>

                        <h2 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl lg:text-5xl">
                            Shop by Categories
                        </h2>

                        <p className="mt-3 text-sm leading-7 text-[#626b5e] sm:text-base">
                            Browse Our Fresh Categories
                        </p>
                    </div>
                </motion.div>

                {/* Category Header + View All */}
                <motion.div
                    initial={shouldReduceMotion ? false : {
                        opacity: 0,
                        y: 15,
                    }}
                    whileInView={{
                        opacity: 1,
                        y: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
                >
                    <div>
                        <h3 className="text-xl font-bold text-[#123c25] sm:text-2xl">
                            Product Categories
                        </h3>

                        <p className="mt-1 text-sm text-[#626b5e]">
                            Explore our grocery collection
                        </p>
                    </div>

                    <Link
                        href="/shop"
                        className="group inline-flex items-center gap-2 rounded-full bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#123c25] hover:shadow-md"
                    >
                        View All
                        <ArrowRight
                            size={17}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-2xl bg-white p-3 shadow-sm"
                            >
                                <div className="aspect-square rounded-xl bg-[#e8f2cf]" />
                                <div className="mx-auto mt-4 h-4 w-3/4 rounded bg-[#e8f2cf]" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
                        <p className="text-base font-semibold text-[#123c25]">
                            Unable to load categories
                        </p>

                        <p className="mt-2 text-sm text-gray-500">
                            {error}
                        </p>

                        <button
                            onClick={() => {
                                setLoading(true);
                                setRetryCount((previous) => previous + 1);
                            }}
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#123c25]"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && categories.length === 0 && (
                    <div className="rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
                        <Leaf
                            className="mx-auto text-[#087d2c]"
                            size={36}
                        />

                        <h3 className="mt-4 text-lg font-semibold text-[#123c25]">
                            No Categories Available
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Please check back later.
                        </p>
                    </div>
                )}

                {/* Category Grid */}
                {!loading && !error && categories.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">
                        {categories.map((category, index) => {
                            const categoryImage =
                                category.name.toLowerCase() === "grains"
                                    ? GRAINS_IMAGE
                                    : category.image;

                            return (
                                <motion.div
                                    key={category.name}
                                    initial={shouldReduceMotion ? false : {
                                        opacity: 0,
                                        y: 25,
                                    }}
                                    whileInView={{
                                        opacity: 1,
                                        y: 0,
                                    }}
                                    viewport={{
                                        once: true,
                                        amount: 0.15,
                                    }}
                                    transition={{
                                        duration: 0.45,
                                        delay: shouldReduceMotion
                                            ? 0
                                            : index * 0.06,
                                    }}
                                    whileHover={
                                        shouldReduceMotion
                                            ? undefined
                                            : { y: -6 }
                                    }
                                >
                                    <Link
                                        href={`/shop?category=${encodeURIComponent(category.name)}`}
                                        className="group block overflow-hidden rounded-2xl border border-[#e8ebd9] bg-white p-3 text-center shadow-sm transition-all duration-300 hover:border-[#087d2c]/30 hover:shadow-lg sm:p-4"
                                    >
                                        <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f1f4e5]">
                                            <Image
                                                src={categoryImage}
                                                alt={category.name}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </div>

                                        <h3 className="mt-4 text-sm font-bold text-[#123c25] transition-colors duration-300 group-hover:text-[#087d2c] sm:text-base">
                                            {category.name}
                                        </h3>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}


"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowLeft,
    CheckCircle2,
    ShoppingCart,
    Store,
    Truck,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import { useCart, type CartProduct } from "@/providers/CartProvider";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Product {
    _id: string;
    name: string;
    image: string;
    storeName: string;
    category: string;
    unit: string;
    price: number;
    discount: number;
    stock: number;
    description?: string;
}

function ProductDetailsContent() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const productId = params.id;

    const { data: session, isPending } = useSession();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Redirect unauthenticated users to login.
    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace(
                `/login?callbackUrl=${encodeURIComponent(`/shop/${productId}`)}`
            );
        }
    }, [isPending, session, router, productId]);

    // Fetch product details.
    useEffect(() => {
        if (isPending || !session || !productId) return;

        const controller = new AbortController();

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                if (!API_URL) {
                    throw new Error("API URL is not configured.");
                }

                const response = await fetch(
                    `${API_URL}/api/products/${encodeURIComponent(productId)}`,
                    { signal: controller.signal }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load product details."
                    );
                }

                setProduct(result.data);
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
        };

        fetchProduct();

        return () => controller.abort();
    }, [isPending, session, productId]);

    const discountedPrice = product
        ? product.price - (product.price * product.discount) / 100
        : 0;

    const handleAddToCart = () => {
        if (!product) return;

        const cartProduct: CartProduct = {
            _id: product._id,
            name: product.name,
            image: product.image,
            storeName: product.storeName,
            category: product.category,
            unit: product.unit,
            price: product.price,
            discount: product.discount,
            stock: product.stock,
        };

        const added = addToCart(cartProduct);

        if (added) {
            toast.success(`${product.name} added to cart!`);
        } else {
            toast.error("Unable to add this product to your cart.");
        }
    };

    // Authentication loading state.
    if (isPending || !session) {
        return (
            <main className="flex min-h-96 items-center justify-center bg-[#faf9e9]">
                <LoaderCircle className="h-8 w-8 animate-spin text-[#087B2B]" />
            </main>
        );
    }

    // Product loading state.
    if (loading) {
        return (
            <main className="flex min-h-96 items-center justify-center bg-[#faf9e9]">
                <div className="flex flex-col items-center gap-3">
                    <LoaderCircle className="h-9 w-9 animate-spin text-[#087B2B]" />
                    <p className="text-sm font-medium text-gray-600">
                        Loading product details...
                    </p>
                </div>
            </main>
        );
    }

    // Error state.
    if (error || !product) {
        return (
            <main className="flex min-h-96 items-center justify-center bg-[#faf9e9] px-4">
                <div className="max-w-md text-center">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

                    <h2 className="text-2xl font-bold text-[#16451f]">
                        Product Not Found
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                        {error ||
                            "This product is unavailable or may have been removed."}
                    </p>

                    <Link
                        href="/shop"
                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#087B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#065F22]"
                    >
                        <ArrowLeft size={17} />
                        Back to Shop
                    </Link>
                </div>
            </main>
        );
    }

    const isAvailable = product.stock > 0;

    // Remove the leading "1" from units like "1 dozen".
    const displayUnit = product.unit.replace(/^1\s*/i, "");

    return (
        <main className="min-h-screen bg-[#faf9e9]">
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
                {/* Breadcrumb */}
                <Link
                    href="/shop"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#087B2B] transition hover:text-[#065F22]"
                >
                    <ArrowLeft size={17} />
                    Back to Shop
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="grid grid-cols-1 gap-8 rounded-2xl border border-[#e5e8d8] bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-2 lg:gap-12 lg:p-10"
                >
                    {/* Product Image */}
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f3f5e9]">
                        {product.discount > 0 && (
                            <span className="absolute left-4 top-4 z-10 rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">
                                {product.discount}% OFF
                            </span>
                        )}

                        <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            priority
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-contain p-6"
                        />
                    </div>

                    {/* Product Information */}
                    <div className="flex flex-col justify-center py-2">
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-[#e8f2cf] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#087B2B]">
                                {product.category}
                            </span>

                            <span
                                className={`flex items-center gap-1.5 text-sm font-semibold ${
                                    isAvailable
                                        ? "text-[#087B2B]"
                                        : "text-red-500"
                                }`}
                            >
                                <CheckCircle2 size={16} />
                                {isAvailable ? "In Stock" : "Out of Stock"}
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold leading-tight text-[#16451f] sm:text-4xl lg:text-5xl">
                            {product.name}
                        </h1>

                        <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                            <Store size={18} className="text-[#087B2B]" />
                            <span>Sold by</span>
                            <span className="font-semibold text-gray-800">
                                {product.storeName}
                            </span>
                        </div>

                        {/* Price */}
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <span className="text-3xl font-bold text-[#087B2B]">
                                ৳{discountedPrice.toFixed(2)}
                            </span>

                            {product.discount > 0 && (
                                <>
                                    <span className="text-lg text-gray-400 line-through">
                                        ৳{product.price.toFixed(2)}
                                    </span>

                                    <span className="rounded-md bg-red-50 px-3 py-1 text-sm font-bold text-red-500">
                                        Save {product.discount}%
                                    </span>
                                </>
                            )}
                        </div>

                        <p className="mt-2 text-sm text-gray-500">
                            Price per {product.unit}
                        </p>

                        {/* Description */}
                        <div className="mt-7 border-t border-gray-100 pt-6">
                            <h2 className="mb-3 text-lg font-bold text-[#16451f]">
                                Product Description
                            </h2>

                            <p className="text-sm leading-7 text-gray-600">
                                {product.description ||
                                    `Fresh ${product.name} available from ${product.storeName}. Check the product details and availability before adding it to your cart.`}
                            </p>
                        </div>

                        {/* Product Information */}
                        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#f6f8ee] p-5">
                            <div>
                                <p className="text-xs font-medium text-gray-500">
                                    Category
                                </p>
                                <p className="mt-1 font-semibold text-[#16451f]">
                                    {product.category}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-gray-500">
                                    Unit
                                </p>
                                <p className="mt-1 font-semibold text-[#16451f]">
                                    {product.unit}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-gray-500">
                                    Available Stock
                                </p>
                                <p className="mt-1 font-semibold text-[#16451f]">
                                    {product.stock} {displayUnit}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-gray-500">
                                    Availability
                                </p>
                                <p
                                    className={`mt-1 font-semibold ${
                                        isAvailable
                                            ? "text-[#087B2B]"
                                            : "text-red-500"
                                    }`}
                                >
                                    {isAvailable ? "Available" : "Unavailable"}
                                </p>
                            </div>
                        </div>

                        {/* Add to Cart */}
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={!isAvailable}
                            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#087B2B] px-6 py-4 font-bold text-white transition hover:bg-[#065F22] disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            <ShoppingCart size={20} />
                            {isAvailable ? "Add to Cart" : "Out of Stock"}
                        </button>

                        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                            <Truck size={16} className="text-[#087B2B]" />
                            Fresh groceries from trusted local stores
                        </div>
                    </div>
                </motion.div>
            </section>
        </main>
    );
}

export default function ProductDetailsPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-96 items-center justify-center bg-[#faf9e9]">
                    <LoaderCircle className="h-8 w-8 animate-spin text-[#087B2B]" />
                </main>
            }
        >
            <ProductDetailsContent />
        </Suspense>
    );
}


"use client";

import {
    useEffect,
    useState,
    type MouseEvent,
    type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ShoppingCart, RefreshCw, Leaf } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useCart, type CartProduct } from "@/providers/CartProvider";

interface Product extends CartProduct {
    isActive: boolean;
    isFeatured: boolean;
}

interface ProductsResponse {
    success: boolean;
    message: string;
    data: Product[];
}

export default function FeaturedProducts() {
    const router = useRouter();

    const { data: session } = useSession();
    const isCustomer = session?.user.accountRole === "USER";

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [addedProductId, setAddedProductId] = useState<string | null>(null);

    const { addToCart } = useCart();
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        const controller = new AbortController();

        async function fetchProducts() {
            try {
                setError("");

                const apiUrl = process.env.NEXT_PUBLIC_API_URL;

                if (!apiUrl) {
                    throw new Error("API URL is not configured.");
                }

                const response = await fetch(
                    `${apiUrl}/api/products/featured`,
                    { signal: controller.signal },
                );

                if (!response.ok) {
                    throw new Error("Failed to load featured products.");
                }

                const result: ProductsResponse = await response.json();

                if (!result.success || !Array.isArray(result.data)) {
                    throw new Error("Invalid product data received.");
                }

                setProducts(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again.",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchProducts();

        return () => controller.abort();
    }, [retryCount]);

    // Navigate to product details when clicking the card
    const handleCardClick = (
        event: MouseEvent<HTMLElement>,
        productId: string,
    ) => {
        const target = event.target as HTMLElement;

        if (target.closest("a, button")) {
            return;
        }

        router.push(`/shop/${productId}`);
    };

    // Keyboard accessibility for product cards
    const handleCardKeyDown = (
        event: KeyboardEvent<HTMLElement>,
        productId: string,
    ) => {
        if (event.target !== event.currentTarget) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            router.push(`/shop/${productId}`);
        }
    };

    const handleAddToCart = (product: Product) => {
        if (!isCustomer) return;

        const added = addToCart(product);

        if (added) {
            setAddedProductId(product._id);
        }
    };

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 0,
        }).format(price);

    const sectionVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6 },
        },
    };

    return (
        <section
            id="featured-products"
            className="bg-[#faf9e9] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
            <div className="mx-auto max-w-7xl">
                {/* Section Heading */}
                <motion.div
                    variants={sectionVariants}
                    initial={shouldReduceMotion ? false : "hidden"}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    className="mb-10 text-center sm:mb-12"
                >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#087d2c]">
                        <Leaf size={16} />
                        Fresh Picks for You
                    </div>

                    <h2 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl lg:text-5xl">
                        Featured Products
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#626b5e] sm:text-base">
                        Discover fresh, quality groceries selected for your
                        everyday needs. Good food, great prices, delivered with
                        care.
                    </p>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 lg:gap-6">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-2xl bg-white p-3 shadow-sm sm:p-4"
                            >
                                <div className="aspect-square rounded-xl bg-[#e8f2cf]" />
                                <div className="mt-4 h-4 w-3/4 rounded bg-[#e8f2cf]" />
                                <div className="mt-3 h-3 w-1/2 rounded bg-[#e8f2cf]" />
                                <div className="mt-5 h-9 rounded-full bg-[#e8f2cf]" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
                        <p className="text-base font-semibold text-[#123c25]">
                            Unable to load products
                        </p>

                        <p className="mt-2 text-sm text-gray-500">{error}</p>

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
                {!loading && !error && products.length === 0 && (
                    <div className="rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
                        <Leaf className="mx-auto text-[#087d2c]" size={36} />
                        <h3 className="mt-4 text-lg font-semibold text-[#123c25]">
                            No Featured Products Yet
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Check back soon for our fresh grocery picks.
                        </p>
                    </div>
                )}

                {/* Product Grid */}
                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 lg:gap-6">
                        {products.map((product, index) => {
                            const discountedPrice =
                                product.price -
                                (product.price * product.discount) / 100;

                            const isOutOfStock = product.stock <= 0;
                            const isAdded = addedProductId === product._id;

                            return (
                                <motion.article
                                    key={product._id}
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                  opacity: 0,
                                                  y: 25,
                                              }
                                    }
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
                                    onClick={(event) =>
                                        handleCardClick(event, product._id)
                                    }
                                    onKeyDown={(event) =>
                                        handleCardKeyDown(event, product._id)
                                    }
                                    role="link"
                                    tabIndex={0}
                                    aria-label={`View details of ${product.name}`}
                                    className="group cursor-pointer overflow-hidden rounded-2xl border border-[#e8ebd9] bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d2c]"
                                >
                                    {/* Product Image */}
                                    <div className="relative aspect-square overflow-hidden bg-[#f1f4e5]">
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        />

                                        {product.discount > 0 && (
                                            <span className="absolute left-2 top-2 rounded-full bg-[#ffc20e] px-3 py-1 text-xs font-bold text-[#123c25] sm:left-3 sm:top-3">
                                                {product.discount}% OFF
                                            </span>
                                        )}

                                        <span
                                            className={`absolute bottom-2 right-2 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:bottom-3 sm:right-3 sm:text-xs ${
                                                isOutOfStock
                                                    ? "bg-red-100 text-red-600"
                                                    : "bg-[#e8f2cf] text-[#087d2c]"
                                            }`}
                                        >
                                            {isOutOfStock
                                                ? "Out of Stock"
                                                : "Available"}
                                        </span>
                                    </div>

                                    {/* Product Information */}
                                    <div className="p-3 sm:p-4">
                                        <p className="truncate text-xs font-medium text-[#087d2c]">
                                            {product.category}
                                        </p>

                                        <h3 className="mt-1 line-clamp-2 min-h-11 text-sm font-bold text-[#123c25] sm:text-base">
                                            {product.name}
                                        </h3>

                                        <p className="mt-1 truncate text-xs text-gray-500">
                                            By {product.storeName}
                                        </p>

                                        <p className="mt-2 text-xs text-gray-500">
                                            Unit: {product.unit}
                                        </p>

                                        {/* Price */}
                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            <span className="text-base font-bold text-[#123c25] sm:text-lg">
                                                {formatPrice(discountedPrice)}
                                            </span>

                                            {product.discount > 0 && (
                                                <span className="text-xs text-gray-400 line-through">
                                                    {formatPrice(product.price)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Add to Cart - Customer Only */}
                                        {isCustomer && (
                                            <button
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleAddToCart(product);
                                                }}
                                                disabled={isOutOfStock}
                                                className={`mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                                                    isOutOfStock
                                                        ? "cursor-not-allowed bg-gray-200 text-gray-500"
                                                        : isAdded
                                                          ? "bg-[#e8f2cf] text-[#087d2c]"
                                                          : "bg-[#087d2c] text-white hover:bg-[#123c25]"
                                                }`}
                                            >
                                                <ShoppingCart size={16} />
                                                {isOutOfStock
                                                    ? "Unavailable"
                                                    : isAdded
                                                      ? "Added to Cart"
                                                      : "Add to Cart"}
                                            </button>
                                        )}
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}

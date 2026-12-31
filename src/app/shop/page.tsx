
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
    Search,
    SlidersHorizontal,
    ShoppingCart,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    PackageSearch,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useCart, type CartProduct } from "@/providers/CartProvider";
import { useSession } from "@/lib/auth-client";

interface Product extends CartProduct {
    isActive: boolean;
    isFeatured: boolean;
    createdAt?: string;
}

interface Category {
    name: string;
    image: string;
    productCount: number;
}

interface Pagination {
    currentPage: number;
    limit: number;
    totalProducts: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

interface ProductsResponse {
    success: boolean;
    message: string;
    data: Product[];
    pagination: Pagination;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 0,
    }).format(price);

function ShopContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { addToCart } = useCart();
    const { data: session } = useSession();

    const isCustomer = session?.user.accountRole === "USER";

    const lastSearchParamsRef = useRef(searchParams.toString());
    const skipUrlUpdateRef = useRef(false);

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);

    const [searchInput, setSearchInput] = useState(
        searchParams.get("search") || ""
    );
    const [search, setSearch] = useState(
        searchParams.get("search") || ""
    );
    const [category, setCategory] = useState(
        searchParams.get("category") || "all"
    );
    const [availability, setAvailability] = useState(
        searchParams.get("availability") || "all"
    );
    const [sortBy, setSortBy] = useState(
        searchParams.get("sortBy") || "newest"
    );
    const [discount, setDiscount] = useState(
        searchParams.get("discount") || ""
    );
    const [page, setPage] = useState(
        Math.max(1, Number(searchParams.get("page")) || 1)
    );

    const [error, setError] = useState("");
    const [loadedKey, setLoadedKey] = useState("");

    const [categoryError, setCategoryError] = useState("");
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [categoryRetry, setCategoryRetry] = useState(0);

    // Sync filters when browser URL changes
    useEffect(() => {
        const currentParams = searchParams.toString();

        if (lastSearchParamsRef.current === currentParams) {
            return;
        }

        lastSearchParamsRef.current = currentParams;
        skipUrlUpdateRef.current = true;

        const urlSearch = searchParams.get("search") || "";
        const urlCategory = searchParams.get("category") || "all";
        const urlAvailability =
            searchParams.get("availability") || "all";
        const urlSortBy = searchParams.get("sortBy") || "newest";
        const urlDiscount = searchParams.get("discount") || "";
        const urlPage = Math.max(
            1,
            Number(searchParams.get("page")) || 1
        );

        setSearchInput(urlSearch);
        setSearch(urlSearch);
        setCategory(urlCategory);
        setAvailability(urlAvailability);
        setSortBy(urlSortBy);
        setDiscount(urlDiscount);
        setPage(urlPage);
    }, [searchParams]);

    // Build API query directly from searchParams
    const params = new URLSearchParams({
        limit: "12",
    });

    const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);
    params.set("page", String(urlPage));

    const urlSearch = searchParams.get("search") || "";
    if (urlSearch) {
        params.set("search", urlSearch);
    }

    const urlCategory = searchParams.get("category");
    if (urlCategory && urlCategory !== "all") {
        params.set("category", urlCategory);
    }

    const urlAvailability = searchParams.get("availability");
    if (urlAvailability && urlAvailability !== "all") {
        params.set("availability", urlAvailability);
    }

    const urlSortBy = searchParams.get("sortBy");
    if (urlSortBy && urlSortBy !== "newest") {
        params.set("sortBy", urlSortBy);
    }

    const urlDiscount = searchParams.get("discount");
    if (urlDiscount) {
        params.set("discount", urlDiscount);
    }

    const requestKey = params.toString();
    const loading = loadedKey !== requestKey;

    // Fetch categories
    useEffect(() => {
        const controller = new AbortController();

        async function loadCategories() {
            setCategoryLoading(true);
            setCategoryError("");

            try {
                if (!API_URL) {
                    throw new Error("API URL is not configured.");
                }

                const response = await fetch(
                    `${API_URL}/api/products/categories`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to load categories.");
                }

                const result = await response.json();

                if (!controller.signal.aborted) {
                    setCategories(result.data || []);
                }
            } catch (err) {
                if (
                    err instanceof Error &&
                    err.name !== "AbortError"
                ) {
                    console.error("Category loading error:", err);

                    setCategoryError(
                        err.message || "Unable to load categories."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCategoryLoading(false);
                }
            }
        }

        loadCategories();

        return () => controller.abort();
    }, [categoryRetry]);

    // Fetch products
    useEffect(() => {
        const controller = new AbortController();

        async function loadProducts() {
            try {
                await Promise.resolve();

                if (!API_URL) {
                    throw new Error("API URL is not configured.");
                }

                const response = await fetch(
                    `${API_URL}/api/products?${requestKey}`,
                    { signal: controller.signal }
                );

                const result: ProductsResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load products."
                    );
                }

                if (controller.signal.aborted) return;

                setProducts(result.data || []);
                setPagination(result.pagination);
                setError("");
            } catch (err) {
                if (
                    controller.signal.aborted ||
                    (err instanceof Error && err.name === "AbortError")
                ) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );

                setProducts([]);
                setPagination(null);
            } finally {
                if (!controller.signal.aborted) {
                    setLoadedKey(requestKey);
                }
            }
        }

        loadProducts();

        return () => controller.abort();
    }, [requestKey]);

    // Keep filters reflected in URL
    useEffect(() => {
        if (skipUrlUpdateRef.current) {
            skipUrlUpdateRef.current = false;
            return;
        }

        const urlParams = new URLSearchParams();

        if (search) urlParams.set("search", search);

        if (category !== "all") {
            urlParams.set("category", category);
        }

        if (availability !== "all") {
            urlParams.set("availability", availability);
        }

        if (sortBy !== "newest") {
            urlParams.set("sortBy", sortBy);
        }

        if (discount !== "") {
            urlParams.set("discount", discount);
        }

        if (page > 1) {
            urlParams.set("page", String(page));
        }

        const query = urlParams.toString();

        if (query === searchParams.toString()) {
            return;
        }

        router.replace(query ? `/shop?${query}` : "/shop", {
            scroll: false,
        });
    }, [
        search,
        category,
        availability,
        sortBy,
        discount,
        page,
        router,
        searchParams,
    ]);

    const handleSearch = (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleFilterChange = (
        setter: (value: string) => void,
        value: string
    ) => {
        setter(value);
        setPage(1);
    };

    const handleAddToCart = (product: Product) => {
        const success = addToCart(product);

        if (success) {
            toast.success(`${product.name} added to cart.`);
        } else {
            toast.error(
                product.stock <= 0
                    ? "This product is out of stock."
                    : "You have reached the available stock limit."
            );
        }
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setCategory("all");
        setAvailability("all");
        setSortBy("newest");
        setDiscount("");
        setPage(1);
    };

    const retry = () => {
        setLoadedKey("");
    };

    const handleCardClick = (
        event: React.MouseEvent<HTMLElement>,
        productId: string
    ) => {
        const target = event.target as HTMLElement;

        if (target.closest("a, button")) {
            return;
        }

        router.push(`/shop/${productId}`);
    };

    const handleCardKeyDown = (
        event: React.KeyboardEvent<HTMLElement>,
        productId: string
    ) => {
        if (event.target !== event.currentTarget) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            router.push(`/shop/${productId}`);
        }
    };

    return (
        <main className="min-h-screen bg-[#faf9e9]">
            <section className="relative isolate flex min-h-80 items-center justify-center overflow-hidden px-4 py-20 text-center text-white sm:min-h-95">
                <Image
                    src="/images/shop-page2.jpg"
                    alt="Fresh vegetables and natural groceries"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />

                <div className="absolute inset-0 bg-[#082d17]/65" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10 mx-auto max-w-3xl"
                >
                    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#c5e3a5]">
                        Freshness Delivered
                    </p>

                    <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">
                        Shop Fresh Groceries
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
                        Discover fresh produce, everyday essentials and
                        quality groceries at affordable prices.
                    </p>
                </motion.div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <form
                    onSubmit={handleSearch}
                    className="mb-8 flex flex-col gap-3 sm:flex-row"
                >
                    <div className="relative flex-1">
                        <Search
                            size={20}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#53745a]"
                        />

                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search products, stores or categories..."
                            className="h-12 w-full rounded-xl border border-[#e7e9df] bg-white pl-12 pr-4 text-sm text-[#173d25] outline-none transition focus:border-[#087B2B] focus:ring-2 focus:ring-[#087B2B]/10"
                        />
                    </div>

                    <button
                        type="submit"
                        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#087B2B] px-7 text-sm font-semibold text-white transition hover:bg-[#065F22]"
                    >
                        <Search size={17} />
                        Search
                    </button>
                </form>

                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[245px_1fr]">
                    <aside className="rounded-2xl border border-[#e7e9df] bg-white p-5">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 font-bold text-[#0b4a20]">
                                <SlidersHorizontal size={18} />
                                Filters
                            </h2>

                            <button
                                onClick={clearFilters}
                                type="button"
                                className="text-xs font-semibold text-[#087B2B] hover:underline"
                            >
                                Clear all
                            </button>
                        </div>

                        <div className="mb-6">
                            <label
                                htmlFor="category"
                                className="mb-3 block text-sm font-semibold text-[#173d25]"
                            >
                                Category
                            </label>

                            <select
                                id="category"
                                value={category}
                                onChange={(event) =>
                                    handleFilterChange(
                                        setCategory,
                                        event.target.value
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-[#e7e9df] bg-[#faf9f2] px-3 text-sm text-[#173d25] outline-none focus:border-[#087B2B]"
                            >
                                <option value="all">All Categories</option>

                                {categories.map((item) => (
                                    <option
                                        key={item.name}
                                        value={item.name}
                                    >
                                        {item.name}
                                    </option>
                                ))}
                            </select>

                            {categoryLoading && (
                                <p className="mt-2 text-xs text-[#737b70]">
                                    Loading categories...
                                </p>
                            )}

                            {categoryError && (
                                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
                                    <p className="text-xs leading-5 text-red-600">
                                        {categoryError}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCategoryRetry(
                                                (current) => current + 1
                                            )
                                        }
                                        disabled={categoryLoading}
                                        className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#087B2B] hover:underline disabled:opacity-50"
                                    >
                                        <RefreshCw
                                            size={13}
                                            className={
                                                categoryLoading
                                                    ? "animate-spin"
                                                    : ""
                                            }
                                        />
                                        Try Again
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mb-6">
                            <label
                                htmlFor="availability"
                                className="mb-3 block text-sm font-semibold text-[#173d25]"
                            >
                                Availability
                            </label>

                            <select
                                id="availability"
                                value={availability}
                                onChange={(event) =>
                                    handleFilterChange(
                                        setAvailability,
                                        event.target.value
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-[#e7e9df] bg-[#faf9f2] px-3 text-sm text-[#173d25] outline-none focus:border-[#087B2B]"
                            >
                                <option value="all">All Products</option>
                                <option value="available">In Stock</option>
                                <option value="out-of-stock">
                                    Out of Stock
                                </option>
                            </select>
                        </div>

                        <div className="mb-6">
                            <label
                                htmlFor="discount"
                                className="mb-3 block text-sm font-semibold text-[#173d25]"
                            >
                                Minimum Discount
                            </label>

                            <select
                                id="discount"
                                value={discount}
                                onChange={(event) =>
                                    handleFilterChange(
                                        setDiscount,
                                        event.target.value
                                    )
                                }
                                className="h-11 w-full rounded-lg border border-[#e7e9df] bg-[#faf9f2] px-3 text-sm text-[#173d25] outline-none focus:border-[#087B2B]"
                            >
                                <option value="">Any Discount</option>
                                <option value="10">10% or more</option>
                                <option value="20">20% or more</option>
                                <option value="30">30% or more</option>
                                <option value="40">40% or more</option>
                                <option value="50">50% or more</option>
                            </select>
                        </div>

                        <div className="rounded-xl bg-[#e8f2cf] p-4">
                            <p className="text-sm font-semibold text-[#0b4a20]">
                                Fresh choices, better prices!
                            </p>

                            <p className="mt-1 text-xs leading-5 text-[#53745a]">
                                Explore quality groceries for your everyday
                                needs.
                            </p>
                        </div>
                    </aside>

                    <div>
                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-xl font-bold text-[#0b4a20]">
                                    {category === "all"
                                        ? "All Products"
                                        : `${category} Products`}
                                </h2>

                                <p className="mt-1 text-sm text-[#737b70]">
                                    {loading
                                        ? "Loading products..."
                                        : `${pagination?.totalProducts ?? 0} products found`}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <ArrowUpDown
                                    size={17}
                                    className="text-[#53745a]"
                                />

                                <label
                                    htmlFor="sort"
                                    className="text-sm text-[#53745a]"
                                >
                                    Sort by:
                                </label>

                                <select
                                    id="sort"
                                    value={sortBy}
                                    onChange={(event) =>
                                        handleFilterChange(
                                            setSortBy,
                                            event.target.value
                                        )
                                    }
                                    className="h-10 rounded-lg border border-[#e7e9df] bg-white px-3 text-sm text-[#173d25] outline-none focus:border-[#087B2B]"
                                >
                                    <option value="newest">Newest</option>
                                    <option value="priceLowToHigh">
                                        Price: Low to High
                                    </option>
                                    <option value="priceHighToLow">
                                        Price: High to Low
                                    </option>
                                </select>
                            </div>
                        </div>

                        {error && !loading && (
                            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
                                <p className="font-semibold text-red-600">
                                    {error}
                                </p>

                                <button
                                    onClick={retry}
                                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#087B2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#065F22]"
                                >
                                    <RefreshCw size={15} />
                                    Try Again
                                </button>
                            </div>
                        )}

                        {loading && (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="overflow-hidden rounded-2xl border border-[#e7e9df] bg-white"
                                    >
                                        <div className="aspect-4/3 animate-pulse bg-[#e8e8d5]" />

                                        <div className="space-y-3 p-4">
                                            <div className="h-3 w-1/3 animate-pulse rounded bg-[#e8e8d5]" />
                                            <div className="h-5 w-3/4 animate-pulse rounded bg-[#e8e8d5]" />
                                            <div className="h-4 w-1/2 animate-pulse rounded bg-[#e8e8d5]" />
                                            <div className="h-10 animate-pulse rounded-lg bg-[#e8e8d5]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!loading && !error && products.length > 0 && (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {products.map((product, index) => {
                                    const discountedPrice =
                                        product.price -
                                        (product.price * product.discount) / 100;

                                    return (
                                        <motion.article
                                            key={product._id}
                                            initial={{ opacity: 0, y: 15 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{
                                                once: true,
                                                amount: 0.1,
                                            }}
                                            transition={{
                                                duration: 0.35,
                                                delay: (index % 3) * 0.05,
                                            }}
                                            whileHover={{ y: -4 }}
                                            onClick={(event) =>
                                                handleCardClick(event, product._id)
                                            }
                                            onKeyDown={(event) =>
                                                handleCardKeyDown(
                                                    event,
                                                    product._id
                                                )
                                            }
                                            role="link"
                                            tabIndex={0}
                                            aria-label={`View details of ${product.name}`}
                                            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#e7e9df] bg-white shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087B2B]"
                                        >
                                            <Link
                                                href={`/shop/${product._id}`}
                                                className="relative block aspect-4/3 overflow-hidden bg-[#f3f3e7]"
                                            >
                                                <Image
                                                    src={product.image}
                                                    alt={product.name}
                                                    fill
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                    className="object-cover transition duration-500 group-hover:scale-105"
                                                />

                                                {product.discount > 0 && (
                                                    <span className="absolute left-3 top-3 rounded-full bg-[#087B2B] px-3 py-1 text-xs font-bold text-white">
                                                        {product.discount}% OFF
                                                    </span>
                                                )}

                                                {product.stock <= 0 && (
                                                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                                                        Out of Stock
                                                    </span>
                                                )}
                                            </Link>

                                            <div className="flex flex-1 flex-col p-4">
                                                <div className="mb-2 flex items-center justify-between gap-2">
                                                    <span className="rounded-full bg-[#e8f2cf] px-3 py-1 text-xs font-semibold text-[#0b4a20]">
                                                        {product.category}
                                                    </span>

                                                    <span className="text-xs text-[#92998c]">
                                                        {product.unit}
                                                    </span>
                                                </div>

                                                <Link
                                                    href={`/shop/${product._id}`}
                                                    className="line-clamp-1 text-lg font-bold text-[#173d25] transition hover:text-[#087B2B]"
                                                >
                                                    {product.name}
                                                </Link>

                                                <p className="mt-1 text-sm text-[#737b70]">
                                                    {product.storeName}
                                                </p>

                                                <div className="mt-4 flex items-center gap-2">
                                                    <span className="text-lg font-bold text-[#0b4a20]">
                                                        {formatPrice(discountedPrice)}
                                                    </span>

                                                    {product.discount > 0 && (
                                                        <span className="text-sm text-[#92998c] line-through">
                                                            {formatPrice(product.price)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="mt-2 flex items-center justify-between">
                                                    <span
                                                        className={`text-xs font-semibold ${
                                                            product.stock > 0
                                                                ? "text-[#087B2B]"
                                                                : "text-red-500"
                                                        }`}
                                                    >
                                                        {product.stock > 0
                                                            ? "In Stock"
                                                            : "Unavailable"}
                                                    </span>

                                                    <Link
                                                        href={`/shop/${product._id}`}
                                                        className="text-xs font-semibold text-[#087B2B] hover:underline"
                                                    >
                                                        View Details
                                                    </Link>
                                                </div>

                                                {isCustomer && (
                                                    <button
                                                        type="button"
                                                        disabled={product.stock <= 0}
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            handleAddToCart(product);
                                                        }}
                                                        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#087B2B] text-sm font-semibold text-white transition hover:bg-[#065F22] disabled:cursor-not-allowed disabled:bg-[#92998c]"
                                                    >
                                                        <ShoppingCart size={17} />
                                                        {product.stock > 0
                                                            ? "Add to Cart"
                                                            : "Out of Stock"}
                                                    </button>
                                                )}
                                            </div>
                                        </motion.article>
                                    );
                                })}
                            </div>
                        )}

                        {!loading && !error && products.length === 0 && (
                            <div className="rounded-2xl border border-[#e7e9df] bg-white px-5 py-16 text-center">
                                <PackageSearch
                                    size={48}
                                    className="mx-auto text-[#83a66c]"
                                />

                                <h3 className="mt-4 text-xl font-bold text-[#0b4a20]">
                                    No Products Found
                                </h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#737b70]">
                                    We couldn&apos;t find products matching
                                    your search or filters. Try changing
                                    your filters.
                                </p>

                                <button
                                    onClick={clearFilters}
                                    className="mt-5 rounded-xl bg-[#087B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#065F22]"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            pagination &&
                            pagination.totalPages > 1 && (
                                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                                    <button
                                        type="button"
                                        disabled={!pagination.hasPreviousPage}
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.max(1, current - 1)
                                            )
                                        }
                                        className="flex h-10 items-center gap-1 rounded-lg border border-[#e7e9df] bg-white px-3 text-sm font-semibold text-[#087B2B] transition hover:border-[#087B2B] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <ChevronLeft size={17} />
                                        Previous
                                    </button>

                                    {Array.from(
                                        { length: pagination.totalPages },
                                        (_, index) => index + 1
                                    )
                                        .filter(
                                            (number) =>
                                                number === 1 ||
                                                number === pagination.totalPages ||
                                                Math.abs(number - page) <= 1
                                        )
                                        .map((number, index, array) => (
                                            <span
                                                key={number}
                                                className="contents"
                                            >
                                                {index > 0 &&
                                                    number - array[index - 1] > 1 && (
                                                        <span className="px-1 text-[#737b70]">
                                                            ...
                                                        </span>
                                                    )}

                                                <button
                                                    type="button"
                                                    onClick={() => setPage(number)}
                                                    className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
                                                        page === number
                                                            ? "bg-[#087B2B] text-white"
                                                            : "border border-[#e7e9df] bg-white text-[#087B2B] hover:border-[#087B2B]"
                                                    }`}
                                                >
                                                    {number}
                                                </button>
                                            </span>
                                        ))}

                                    <button
                                        type="button"
                                        disabled={!pagination.hasNextPage}
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.min(
                                                    pagination.totalPages,
                                                    current + 1
                                                )
                                            )
                                        }
                                        className="flex h-10 items-center gap-1 rounded-lg border border-[#e7e9df] bg-white px-3 text-sm font-semibold text-[#087B2B] transition hover:border-[#087B2B] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Next
                                        <ChevronRight size={17} />
                                    </button>
                                </div>
                            )}
                    </div>
                </div>
            </section>
        </main>
    );
}

export default function ShopPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-[60vh] items-center justify-center bg-[#faf9e9]">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e8f2cf] border-t-[#087B2B]" />

                        <p className="mt-4 text-sm text-[#53745a]">
                            Loading Shop...
                        </p>
                    </div>
                </div>
            }
        >
            <ShopContent />
        </Suspense>
    );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
    ArrowLeft,
    Boxes,
    Package,
    Search,
    Pencil,
    Trash2,
    X,
    Save,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Store,
    Plus,
    Upload,
} from "lucide-react";

interface Product {
    _id: string;
    name: string;
    image: string;
    description?: string;
    storeName: string;
    category: string;
    unit: string;
    price: number;
    discount: number;
    stock: number;
    isActive: boolean;
    isFeatured: boolean;
    createdAt?: string;
}

interface ProductForm {
    name: string;
    image: string;
    description: string;
    category: string;
    unit: string;
    price: string;
    discount: string;
    stock: string;
}

const initialForm: ProductForm = {
    name: "",
    image: "",
    description: "",
    category: "",
    unit: "",
    price: "",
    discount: "0",
    stock: "",
};

const categories = [
    "Bakery",
    "Dairy",
    "Fruits",
    "Grains",
    "Meat",
    "Vegetables",
];

const inputClass =
    "w-full rounded-xl border border-[#dce4d5] bg-white px-4 py-3 text-sm text-[#173d25] outline-none transition placeholder:text-[#a0a89b] focus:border-[#087b2b] focus:ring-2 focus:ring-[#087b2b]/10";

export default function MyStorePage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const [products, setProducts] = useState<Product[]>([]);
    const [storeName, setStoreName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalMode, setModalMode] = useState<"ADD" | "EDIT" | null>(null);
    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null);

    const [form, setForm] = useState<ProductForm>(initialForm);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isActive, setIsActive] = useState(true);

    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [removingProduct, setRemovingProduct] = useState<string | null>(
        null
    );

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    // Load assigned store products
    const loadProducts = useCallback(async (signal?: AbortSignal) => {
        try {
            const response = await fetch(
                `${apiUrl}/api/manager/my-store`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    signal,
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load store products"
                );
            }

            setProducts(result.data ?? []);
            setStoreName(
                result.storeName ||
                    result.data?.[0]?.storeName ||
                    ""
            );
            setError("");
        } catch (err) {
            if (err instanceof Error && err.name === "AbortError") {
                return;
            }

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [apiUrl]);

    // Authentication and initial data loading
    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login?callbackUrl=/dashboard/my-store");
            return;
        }

        if (session.user.accountRole !== "STORE_MANAGER") {
            router.replace("/dashboard");
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(() => {
            void loadProducts(controller.signal);
        }, 0);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [session, isPending, router, loadProducts]);

    const activeProducts = products.filter(
        (product) => product.isActive
    ).length;

    const inactiveProducts = products.length - activeProducts;

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                product.name.toLowerCase().includes(searchText) ||
                product.category.toLowerCase().includes(searchText);

            const matchesCategory =
                categoryFilter === "ALL" ||
                product.category === categoryFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && product.isActive) ||
                (statusFilter === "INACTIVE" && !product.isActive);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus
            );
        });
    }, [products, search, categoryFilter, statusFilter]);

    const resetModal = () => {
        if (saving || uploading) return;

        setModalMode(null);
        setSelectedProduct(null);
        setForm(initialForm);
        setSelectedFile(null);
        setIsActive(true);
    };

    const openAddModal = () => {
        setSelectedProduct(null);
        setForm(initialForm);
        setSelectedFile(null);
        setIsActive(true);
        setModalMode("ADD");
    };

    const openEditModal = (product: Product) => {
        setSelectedProduct(product);

        setForm({
            name: product.name,
            image: product.image,
            description: product.description ?? "",
            category: product.category,
            unit: product.unit,
            price: String(product.price),
            discount: String(product.discount),
            stock: String(product.stock),
        });

        setSelectedFile(null);
        setIsActive(product.isActive);
        setModalMode("EDIT");
    };

    const handleFormChange = (
        field: keyof ProductForm,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    // Upload image to Cloudinary through the server
    const uploadProductImage = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("image", file);

        setUploading(true);

        try {
            const response = await fetch(
                `${apiUrl}/api/manager/upload-image`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success || !result.image) {
                throw new Error(
                    result.message || "Image upload failed"
                );
            }

            return result.image;
        } finally {
            setUploading(false);
        }
    };

    // Add or Update Product
    const handleSaveProduct = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!modalMode || saving || uploading) return;

        const price = Number(form.price);
        const discount = Number(form.discount);
        const stock = Number(form.stock);

        if (
            !form.name.trim() ||
            !form.category.trim() ||
            !form.unit.trim()
        ) {
            toast.error("Please complete all required fields");
            return;
        }

        if (
            !Number.isFinite(price) ||
            price <= 0 ||
            !Number.isFinite(discount) ||
            discount < 0 ||
            discount > 100 ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            toast.error("Please enter valid price, discount and stock");
            return;
        }

        if (modalMode === "ADD" && !selectedFile) {
            toast.error("Please select a product image");
            return;
        }

        try {
            setSaving(true);

            let imageUrl = form.image;

            if (selectedFile) {
                imageUrl = await uploadProductImage(selectedFile);
            }

            if (!imageUrl) {
                throw new Error("Product image is required");
            }

            const payload = {
                name: form.name.trim(),
                image: imageUrl,
                description: form.description.trim(),
                category: form.category.trim(),
                unit: form.unit.trim(),
                price,
                discount,
                stock,
                ...(modalMode === "EDIT" ? { isActive } : {}),
            };

            const isEditing = modalMode === "EDIT";

            const endpoint = isEditing
                ? `${apiUrl}/api/manager/my-store/${selectedProduct?._id}`
                : `${apiUrl}/api/manager/my-store`;

            const response = await fetch(endpoint, {
                method: isEditing ? "PATCH" : "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                        (isEditing
                            ? "Failed to update product"
                            : "Failed to add product")
                );
            }

            if (isEditing) {
                setProducts((previous) =>
                    previous.map((product) =>
                        product._id === selectedProduct?._id
                            ? result.data
                            : product
                    )
                );

                toast.success(
                    isActive
                        ? "Product updated successfully"
                        : "Product updated and deactivated"
                );
            } else {
                setProducts((previous) => [
                    result.data,
                    ...previous,
                ]);

                toast.success("Product added successfully");
            }

            setModalMode(null);
            setSelectedProduct(null);
            setForm(initialForm);
            setSelectedFile(null);
            setIsActive(true);
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    // Soft Remove Product
    const handleRemoveProduct = async (product: Product) => {
        if (removingProduct) return;

        const confirmed = window.confirm(
            `Are you sure you want to remove "${product.name}" from your store?`
        );

        if (!confirmed) return;

        try {
            setRemovingProduct(product._id);

            const response = await fetch(
                `${apiUrl}/api/manager/my-store/${product._id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to remove product"
                );
            }

            setProducts((previous) =>
                previous.map((item) =>
                    item._id === product._id
                        ? { ...item, isActive: false }
                        : item
                )
            );

            toast.success("Product removed successfully");
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setRemovingProduct(null);
        }
    };

    if (isPending || !session) {
        return (
            <main className="flex min-h-[60vh] items-center justify-center bg-[#faf9e9]">
                <p className="text-sm font-medium text-[#53745a]">
                    Loading store...
                </p>
            </main>
        );
    }

    if (session.user.accountRole !== "STORE_MANAGER") {
        return null;
    }

    return (
        <main className="min-h-screen bg-[#faf9e9] px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto w-full max-w-screen-2xl">
                {/* Header */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#174F2B] via-[#0B4A20] to-[#063C19] px-6 py-10 text-white shadow-lg sm:px-9 sm:py-12"
                >
                    <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-5 -top-10 size-44 rounded-full border border-white/10" />

                    <div className="relative">
                        <button
                            onClick={() => router.push("/dashboard")}
                            className="mb-7 inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10"
                        >
                            <ArrowLeft size={17} />
                            Dashboard
                        </button>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold tracking-widest text-[#b9d2a8]">
                                    STORE MANAGEMENT
                                </p>

                                <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
                                    My Store
                                </h1>

                                <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
                                    View and manage products belonging to
                                    your assigned grocery store.
                                </p>
                            </div>

                            <div className="flex sm:justify-end">
                                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4">
                                    <Store
                                        size={25}
                                        className="text-[#d5e8c7]"
                                    />

                                    <div>
                                        <p className="text-xs text-white/60">
                                            Assigned Store
                                        </p>
                                        <p className="mt-1 font-semibold">
                                            {storeName || "Your Store"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* Summary */}
                <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    {[
                        {
                            label: "Total Products",
                            value: products.length,
                            icon: Package,
                            style: "bg-[#e9f0e5] text-[#285637]",
                        },
                        {
                            label: "Active Products",
                            value: activeProducts,
                            icon: CheckCircle2,
                            style: "bg-emerald-50 text-emerald-700",
                        },
                        {
                            label: "Inactive Products",
                            value: inactiveProducts,
                            icon: XCircle,
                            style: "bg-rose-50 text-rose-700",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-[#737b70]">
                                        {item.label}
                                    </p>

                                    <span
                                        className={`flex size-11 items-center justify-center rounded-xl ${item.style}`}
                                    >
                                        <Icon size={22} />
                                    </span>
                                </div>

                                <p className="mt-5 text-3xl font-bold text-[#173d25]">
                                    {item.value}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Product List */}
                <section className="mt-10">
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                    <Boxes size={21} />
                                </span>

                                <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                    Store Products
                                </h2>
                            </div>

                            <p className="mt-2 text-sm text-[#92998c]">
                                Manage products and inventory for your assigned store.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#53745a] shadow-sm">
                                {filteredProducts.length} Products
                            </span>

                            <button
                                type="button"
                                onClick={openAddModal}
                                className="flex items-center justify-center gap-2 rounded-xl bg-[#087d2c] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#075f25]"
                            >
                                <Plus size={18} />
                                Add Product
                            </button>
                        </div>
                    </div>

                    {/* Search and Category Filter */}
                    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e8e8d5] bg-white p-4 shadow-sm sm:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#92998c]"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search products..."
                                className={`${inputClass} pl-11`}
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value)
                            }
                            className={`${inputClass} sm:w-56`}
                        >
                            <option value="ALL">All Categories</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Active / Inactive Filter */}
                    <div className="mb-6 flex flex-wrap gap-2">
                        {[
                            { label: "All Products", value: "ALL" },
                            { label: "Active", value: "ACTIVE" },
                            { label: "Inactive", value: "INACTIVE" },
                        ].map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                onClick={() => setStatusFilter(filter.value)}
                                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                                    statusFilter === filter.value
                                        ? "bg-[#087b2b] text-white shadow-sm"
                                        : "border border-[#dce4d5] bg-white text-[#53745a] hover:bg-[#f0f5eb]"
                                }`}
                            >
                                {filter.label}
                                <span className="ml-2 opacity-75">
                                    {filter.value === "ALL"
                                        ? products.length
                                        : filter.value === "ACTIVE"
                                          ? activeProducts
                                          : inactiveProducts}
                                </span>
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-96 animate-pulse rounded-2xl border border-[#e8e8d5] bg-white"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="rounded-2xl border border-[#e8e8d5] bg-white px-6 py-12 text-center shadow-sm">
                            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                                <AlertTriangle size={25} />
                            </span>

                            <h3 className="mt-4 font-semibold text-[#173d25]">
                                Unable to Load Products
                            </h3>

                            <p className="mt-2 text-sm text-[#737b70]">
                                {error}
                            </p>

                            <button
                                onClick={() => {
                                    setLoading(true);
                                    setError("");
                                    void loadProducts();
                                }}
                                className="mt-5 rounded-xl bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25]"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="rounded-2xl border border-[#e8e8d5] bg-white px-6 py-16 text-center shadow-sm">
                            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e9f0e5] text-[#285637]">
                                <Package size={25} />
                            </span>

                            <h3 className="mt-4 font-semibold text-[#173d25]">
                                {products.length === 0
                                    ? "No Products Found"
                                    : "No Matching Products"}
                            </h3>

                            <p className="mt-2 text-sm text-[#92998c]">
                                {products.length === 0
                                    ? "Start managing your store by adding your first product."
                                    : "Try changing your search or filters."}
                            </p>

                            {products.length === 0 && (
                                <button
                                    onClick={openAddModal}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25]"
                                >
                                    <Plus size={17} />
                                    Add First Product
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredProducts.map((product, index) => (
                                <motion.article
                                    key={product._id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.35,
                                        delay: index * 0.04,
                                    }}
                                    className="overflow-hidden rounded-2xl border border-[#e8e8d5] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="relative h-52 overflow-hidden bg-[#f3f3e7]">
                                        {product.image ? (
                                            <Image
                                                src={product.image}
                                                alt={product.name}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                className={`object-cover transition duration-500 hover:scale-105 ${
                                                    !product.isActive
                                                        ? "grayscale"
                                                        : ""
                                                }`}
                                            />
                                        ) : (
                                            <div className="flex size-full items-center justify-center text-[#83A66C]">
                                                <Package size={42} />
                                            </div>
                                        )}

                                        <span
                                            className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                product.isActive
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-rose-50 text-rose-700"
                                            }`}
                                        >
                                            {product.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                        {product.discount > 0 && (
                                            <span className="absolute right-4 top-4 rounded-full bg-[#ffc20e] px-3 py-1.5 text-xs font-bold text-[#173d25]">
                                                {product.discount}% OFF
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-[#83A66C]">
                                                    {product.category}
                                                </p>

                                                <h3 className="mt-2 line-clamp-1 font-serif text-xl font-bold text-[#173d25]">
                                                    {product.name}
                                                </h3>
                                            </div>

                                            <span className="shrink-0 rounded-lg bg-[#f3f3e7] px-3 py-1.5 text-xs font-medium text-[#53745a]">
                                                {product.unit}
                                            </span>
                                        </div>

                                        {product.description && (
                                            <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#92998c]">
                                                {product.description}
                                            </p>
                                        )}

                                        <div className="mt-5 flex items-end justify-between border-t border-[#eeeeDF] pt-4">
                                            <div>
                                                <p className="text-xs text-[#92998c]">
                                                    Price
                                                </p>

                                                <div className="mt-1 flex items-center gap-2">
                                                    <p className="text-xl font-bold text-[#173d25]">
                                                        ৳
                                                        {(
                                                            product.price *
                                                            (1 -
                                                                product.discount /
                                                                    100)
                                                        ).toLocaleString()}
                                                    </p>

                                                    {product.discount > 0 && (
                                                        <p className="text-xs text-[#92998c] line-through">
                                                            ৳
                                                            {product.price.toLocaleString()}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs text-[#92998c]">
                                                    Stock
                                                </p>

                                                <p
                                                    className={`mt-1 text-lg font-bold ${
                                                        product.stock <= 0
                                                            ? "text-rose-600"
                                                            : product.stock <= 5
                                                              ? "text-amber-600"
                                                              : "text-emerald-700"
                                                    }`}
                                                >
                                                    {product.stock}
                                                </p>

                                                <span
                                                    className={`mt-1 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                                        product.stock <= 0
                                                            ? "bg-rose-50 text-rose-700"
                                                            : product.stock <= 5
                                                              ? "bg-amber-50 text-amber-700"
                                                              : "bg-emerald-50 text-emerald-700"
                                                    }`}
                                                >
                                                    {product.stock <= 0
                                                        ? "Out of Stock"
                                                        : product.stock <= 5
                                                          ? "Low Stock"
                                                          : "In Stock"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(product)
                                                }
                                                className="flex items-center justify-center gap-2 rounded-xl border border-[#dce4d5] px-3 py-3 text-sm font-semibold text-[#285637] transition hover:border-[#087b2b] hover:bg-[#f3f7ef]"
                                            >
                                                <Pencil size={16} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveProduct(product)
                                                }
                                                disabled={
                                                    !product.isActive ||
                                                    removingProduct !== null
                                                }
                                                className="flex items-center justify-center gap-2 rounded-xl border border-rose-100 px-3 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Trash2 size={16} />
                                                {removingProduct === product._id
                                                    ? "Removing..."
                                                    : "Remove"}
                                            </button>
                                        </div>
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Add / Edit Product Modal */}
            {modalMode && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102a19]/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            resetModal();
                        }
                    }}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#faf9e9] shadow-2xl"
                    >
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8e8d5] bg-white px-6 py-5">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#173d25]">
                                    {modalMode === "ADD"
                                        ? "Add New Product"
                                        : "Edit Product"}
                                </h2>

                                <p className="mt-1 text-xs text-[#92998c]">
                                    {modalMode === "ADD"
                                        ? `Add a product to ${storeName || "your store"}.`
                                        : "Update your store product information."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={resetModal}
                                disabled={saving || uploading}
                                className="flex size-9 items-center justify-center rounded-lg text-[#737b70] transition hover:bg-[#f3f3e7] disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSaveProduct}
                            className="space-y-5 p-6"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                    Product Name *
                                </label>

                                <input
                                    required
                                    value={form.name}
                                    onChange={(event) =>
                                        handleFormChange(
                                            "name",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="Product name"
                                />
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                    Product Image *
                                </label>

                                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cbd9c4] bg-white px-5 py-7 text-center transition hover:border-[#087b2b] hover:bg-[#f7faf4]">
                                    <Upload
                                        size={27}
                                        className="text-[#53745a]"
                                    />

                                    <span className="mt-3 text-sm font-semibold text-[#285637]">
                                        {selectedFile
                                            ? selectedFile.name
                                            : "Choose product image"}
                                    </span>

                                    <span className="mt-1 text-xs text-[#92998c]">
                                        JPG, PNG or WEBP · Maximum 5 MB
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(event) => {
                                            const file =
                                                event.target.files?.[0];

                                            if (!file) return;

                                            const allowedTypes = [
                                                "image/jpeg",
                                                "image/png",
                                                "image/webp",
                                            ];

                                            if (
                                                !allowedTypes.includes(
                                                    file.type
                                                )
                                            ) {
                                                toast.error(
                                                    "Only JPG, PNG and WEBP images are allowed"
                                                );
                                                event.target.value = "";
                                                return;
                                            }

                                            if (
                                                file.size >
                                                5 * 1024 * 1024
                                            ) {
                                                toast.error(
                                                    "Image size must be 5 MB or less"
                                                );
                                                event.target.value = "";
                                                return;
                                            }

                                            setSelectedFile(file);
                                        }}
                                    />
                                </label>

                                {form.image && !selectedFile && (
                                    <div className="mt-3 flex items-center gap-3">
                                        <div className="relative size-16 overflow-hidden rounded-lg">
                                            <Image
                                                src={form.image}
                                                alt="Current product"
                                                fill
                                                unoptimized
                                                className="object-cover"
                                            />
                                        </div>

                                        <p className="text-xs text-[#53745a]">
                                            Current image. Select another image
                                            to replace it.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                    Description
                                </label>

                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        handleFormChange(
                                            "description",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="Product description"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Category *
                                    </label>

                                    <select
                                        required
                                        value={form.category}
                                        onChange={(event) =>
                                            handleFormChange(
                                                "category",
                                                event.target.value
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Select category
                                        </option>

                                        {categories.map((category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Unit *
                                    </label>

                                    <input
                                        required
                                        value={form.unit}
                                        onChange={(event) =>
                                            handleFormChange(
                                                "unit",
                                                event.target.value
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="e.g. kg, piece, liter"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-3">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Price (৳) *
                                    </label>

                                    <input
                                        required
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={form.price}
                                        onChange={(event) =>
                                            handleFormChange(
                                                "price",
                                                event.target.value
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Discount (%) *
                                    </label>

                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={form.discount}
                                        onChange={(event) =>
                                            handleFormChange(
                                                "discount",
                                                event.target.value
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Stock *
                                    </label>

                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={form.stock}
                                        onChange={(event) =>
                                            handleFormChange(
                                                "stock",
                                                event.target.value
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {modalMode === "EDIT" && (
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#536454]">
                                        Product Status
                                    </label>

                                    <select
                                        value={isActive ? "ACTIVE" : "INACTIVE"}
                                        onChange={(event) =>
                                            setIsActive(
                                                event.target.value === "ACTIVE"
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="ACTIVE">
                                            Active
                                        </option>
                                        <option value="INACTIVE">
                                            Inactive
                                        </option>
                                    </select>

                                    {!isActive && (
                                        <p className="mt-2 text-xs text-amber-700">
                                            This product will not be visible
                                            to customers while inactive.
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-[#e8e8d5] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={resetModal}
                                    disabled={saving || uploading}
                                    className="rounded-xl border border-[#dce4d5] bg-white px-6 py-3 text-sm font-semibold text-[#536454] transition hover:bg-[#f3f3e7] disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || uploading}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {uploading ? (
                                        <>
                                            <Upload
                                                size={17}
                                                className="animate-pulse"
                                            />
                                            Uploading Image...
                                        </>
                                    ) : saving ? (
                                        <>
                                            <Save size={17} />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            {modalMode === "ADD" ? (
                                                <Plus size={17} />
                                            ) : (
                                                <Save size={17} />
                                            )}

                                            {modalMode === "ADD"
                                                ? "Add Product"
                                                : "Save Changes"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </main>
    );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import {
    ArrowLeft,
    CalendarDays,
    LoaderCircle,
    Package,
    RefreshCw,
    Store,
    XCircle,
} from "lucide-react";

interface OrderItem {
    productId: string;
    name: string;
    image: string;
    storeName: string;
    category: string;
    unit: string;
    price: number;
    discount: number;
    unitPrice: number;
    quantity: number;
    subtotal: number;
}

interface Order {
    _id: string;
    orderNumber: string;
    items: OrderItem[];
    status:
        | "PENDING"
        | "CONFIRMED"
        | "CANCELLED"
        | "READY_FOR_DELIVERY"
        | "OUT_FOR_DELIVERY"
        | "DELIVERED"
        | "PROCESSING";
    paymentStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED";
    totalAmount: number;
    createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function MyOrdersPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const fetchOrders = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/api/orders/customer/orders`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load orders");
            }

            setOrders(result.orders || []);
            setError("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        }
    }, []);

    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login?callbackUrl=/orders");
            return;
        }

        if (session.user.accountRole !== "USER") {
            router.replace("/dashboard");
            return;
        }

        const timer = setTimeout(() => {
            void (async () => {
                try {
                    await fetchOrders();
                } finally {
                    setLoading(false);
                }
            })();
        }, 0);

        return () => clearTimeout(timer);
    }, [session, isPending, router, fetchOrders]);

    const handleRefresh = async () => {
        if (refreshing) return;

        setRefreshing(true);

        try {
            await fetchOrders();
        } finally {
            setRefreshing(false);
        }
    };

    const handleCancelOrder = async (orderId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(orderId);
            setError("");

            const response = await fetch(
                `${API_URL}/api/orders/customer/orders/${orderId}/cancel`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to cancel order"
                );
            }

            await fetchOrders();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to cancel order"
            );
        } finally {
            setCancellingId(null);
        }
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    const formatAmount = (amount: number) =>
        `৳${amount.toLocaleString("en-BD", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "PAID":
            case "DELIVERED":
                return "bg-green-100 text-green-800";

            case "PENDING":
                return "bg-yellow-100 text-yellow-800";

            case "PROCESSING":
                return "bg-blue-100 text-blue-800";

            case "CONFIRMED":
                return "bg-blue-100 text-blue-800";

            case "READY_FOR_DELIVERY":
                return "bg-purple-100 text-purple-800";

            case "OUT_FOR_DELIVERY":
                return "bg-indigo-100 text-indigo-800";

            case "CANCELLED":
            case "FAILED":
            case "EXPIRED":
                return "bg-red-100 text-red-800";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    if (isPending || loading) {
        return (
            <main className="flex min-h-90 items-center justify-center bg-[#FAF9E9]">
                <div className="flex items-center gap-3 text-[#087B2B]">
                    <LoaderCircle className="h-6 w-6 animate-spin" />
                    <span className="font-medium">
                        Loading your orders...
                    </span>
                </div>
            </main>
        );
    }

    if (!session || session.user.accountRole !== "USER") {
        return (
            <main className="flex min-h-90 items-center justify-center bg-[#FAF9E9]">
                <LoaderCircle className="h-6 w-6 animate-spin text-[#087B2B]" />
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#FAF9E9] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/dashboard"
                        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#087B2B] transition hover:text-[#0B4A20]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#83A66C]">
                                Your Account
                            </p>

                            <h1 className="font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                                My Orders
                            </h1>

                            <p className="mt-2 text-sm text-[#55715D]">
                                View and manage your GreenBasket orders.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={refreshing}
                            aria-label="Refresh orders"
                            aria-busy={refreshing}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#087B2B]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#087B2B] transition-all duration-200 hover:bg-[#e8f2cf] disabled:cursor-not-allowed disabled:opacity-70 sm:self-auto"
                        >
                            <RefreshCw
                                className={`h-4 w-4 transition-transform ${
                                    refreshing ? "animate-spin" : ""
                                }`}
                            />
                            {refreshing ? "Refreshing..." : "Refresh Orders"}
                        </button>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {orders.length === 0 ? (
                    <div className="rounded-2xl border border-[#e8e7d7] bg-white px-5 py-16 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f2cf]">
                            <Package className="h-8 w-8 text-[#087B2B]" />
                        </div>

                        <h2 className="font-serif text-2xl font-bold text-[#0B4A20]">
                            No Orders Yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            You have not placed any orders yet. Explore our
                            fresh products and start shopping.
                        </p>

                        <Link
                            href="/shop"
                            className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#087B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0B4A20]"
                        >
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div
                        className={`space-y-5 transition-opacity duration-200 ${
                            refreshing ? "opacity-70" : "opacity-100"
                        }`}
                        aria-live="polite"
                    >
                        {orders.map((order) => {
                            const storeNames = [
                                ...new Set(
                                    order.items
                                        .map((item) => item.storeName)
                                        .filter(Boolean)
                                ),
                            ];

                            const canCancel =
                                order.status === "PENDING" &&
                                order.paymentStatus === "PENDING";

                            return (
                                <article
                                    key={order._id}
                                    className="overflow-hidden rounded-2xl border border-[#e8e7d7] bg-white shadow-sm transition hover:shadow-md"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-col gap-4 border-b border-gray-100 bg-[#fbfaf6] p-5 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Order Number
                                            </p>

                                            <h2 className="mt-1 text-lg font-bold text-[#0B4A20]">
                                                {order.orderNumber}
                                            </h2>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(order.paymentStatus)}`}
                                            >
                                                Payment: {order.paymentStatus}
                                            </span>

                                            <span
                                                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(order.status)}`}
                                            >
                                                Order: {order.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Order Information */}
                                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3">
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e8f2cf]">
                                                <Store className="h-5 w-5 text-[#087B2B]" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-gray-500">
                                                    Store Name
                                                </p>

                                                <p className="mt-1 wrap-break-word text-sm font-semibold text-[#123c25]">
                                                    {storeNames.length > 0
                                                        ? storeNames.join(", ")
                                                        : "GreenBasket Store"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e8f2cf]">
                                                <CalendarDays className="h-5 w-5 text-[#087B2B]" />
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Order Date
                                                </p>

                                                <p className="mt-1 text-sm font-semibold text-[#123c25]">
                                                    {formatDate(order.createdAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Total Amount
                                            </p>

                                            <p className="mt-1 text-xl font-bold text-[#087B2B]">
                                                {formatAmount(order.totalAmount)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Cancel Order */}
                                    {canCancel && (
                                        <div className="flex justify-end border-t border-gray-100 px-5 py-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCancelOrder(order._id)
                                                }
                                                disabled={
                                                    cancellingId === order._id
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {cancellingId === order._id ? (
                                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <XCircle className="h-4 w-4" />
                                                )}

                                                {cancellingId === order._id
                                                    ? "Cancelling..."
                                                    : "Cancel Order"}
                                            </button>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}

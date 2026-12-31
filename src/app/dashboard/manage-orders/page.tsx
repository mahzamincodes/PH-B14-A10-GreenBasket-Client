"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
    ArrowLeft,
    Package,
    MapPin,
    Phone,
    Mail,
    CalendarDays,
    ShoppingBag,
    RefreshCw,
    Search,
    Clock3,
    CheckCircle2,
    Truck,
    CreditCard,
    AlertCircle,
    ChevronDown,
    XCircle,
} from "lucide-react";
import Image from "next/image";

type OrderStatus =
    | "PENDING"
    | "CONFIRMED"
    | "CANCELLED"
    | "READY_FOR_DELIVERY"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "PROCESSING"; // legacy status, kept for backward compatibility

type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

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

interface DeliveryInfo {
    name?: string;
    phone?: string;
    contact?: string;
    address?: string;
}

interface ManagerOrder {
    _id: string;
    orderNumber: string;
    customerEmail: string;
    deliveryInfo: DeliveryInfo;
    status: OrderStatus;
    overallStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    paymentMethod: string;
    totalAmount: number;
    storeSubtotal: number;
    createdAt: string;
    items: OrderItem[];
    canUpdateStatus: boolean;
}

type StatusFilter = "ALL" | OrderStatus;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 2,
    }).format(amount);

const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });

const statusLabels: Record<OrderStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    CANCELLED: "Cancelled",
    READY_FOR_DELIVERY: "Ready for Delivery",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    PROCESSING: "Processing",
};

const statusStyles: Record<OrderStatus, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    CANCELLED: "bg-red-100 text-red-800",
    READY_FOR_DELIVERY: "bg-purple-100 text-purple-800",
    OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800",
    DELIVERED: "bg-green-100 text-green-800",
    PROCESSING: "bg-amber-100 text-amber-800",
};

const paymentStyles: Record<PaymentStatus, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    PAID: "bg-green-100 text-green-800",
    FAILED: "bg-red-100 text-red-800",
    EXPIRED: "bg-gray-100 text-gray-700",
};

const statusOptions: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "READY_FOR_DELIVERY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "PROCESSING",
];

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.1 },
    transition: { duration: 0.45 },
};

export default function ManageOrdersPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const [orders, setOrders] = useState<ManagerOrder[]>([]);
    const [storeName, setStoreName] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

    const loadOrders = useCallback(
        async (signal?: AbortSignal, isRefresh = false) => {
            try {
                if (isRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                setError("");

                const response = await fetch(`${API_URL}/api/manager/orders`, {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    signal,
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Failed to load orders");
                }

                setOrders(Array.isArray(result.data) ? result.data : []);
                setStoreName(result.storeName || "");
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                const message =
                    err instanceof Error ? err.message : "Something went wrong";

                setError(message);

                if (isRefresh) {
                    toast.error(message);
                }
            } finally {
                if (!signal?.aborted) {
                    if (isRefresh) {
                        setRefreshing(false);
                    } else {
                        setLoading(false);
                    }
                }
            }
        },
        [],
    );

    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login?callbackUrl=/dashboard/manage-orders");
            return;
        }

        if (session.user.accountRole !== "STORE_MANAGER") {
            router.replace("/dashboard");
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(() => {
            void loadOrders(controller.signal);
        }, 0);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [session, isPending, router, loadOrders]);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesStatus =
                statusFilter === "ALL" || order.status === statusFilter;

            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                !searchText ||
                order.orderNumber?.toLowerCase().includes(searchText) ||
                order.customerEmail?.toLowerCase().includes(searchText) ||
                order.deliveryInfo?.name?.toLowerCase().includes(searchText) ||
                order.items.some((item) =>
                    item.name.toLowerCase().includes(searchText),
                );

            return matchesStatus && matchesSearch;
        });
    }, [orders, search, statusFilter]);

    const summary = useMemo(
        () => ({
            total: orders.length,
            pending: orders.filter((order) => order.status === "PENDING")
                .length,
            confirmed: orders.filter(
                (order) => order.status === "CONFIRMED"
            ).length,
            readyForDelivery: orders.filter(
                (order) => order.status === "READY_FOR_DELIVERY"
            ).length,
            outForDelivery: orders.filter(
                (order) => order.status === "OUT_FOR_DELIVERY"
            ).length,
            delivered: orders.filter((order) => order.status === "DELIVERED")
                .length,
            cancelled: orders.filter((order) => order.status === "CANCELLED")
                .length,
        }),
        [orders],
    );

    const updateOrderStatus = async (
        order: ManagerOrder,
        nextStatus: OrderStatus
    ) => {
        if (!order.canUpdateStatus) return;

        const confirmationMessages: Record<OrderStatus, string> = {
            PENDING: "Do you want to set this order to pending?",
            CONFIRMED: "Do you want to confirm this order?",
            CANCELLED: "Are you sure you want to cancel this order?",
            READY_FOR_DELIVERY: "Mark this order as ready for delivery?",
            OUT_FOR_DELIVERY: "Mark this order as out for delivery?",
            DELIVERED: "Have you delivered this order?",
            PROCESSING: "Do you want to start processing this order?",
        };

        if (!window.confirm(confirmationMessages[nextStatus])) return;

        try {
            setUpdatingOrder(order._id);

            const response = await fetch(
                `${API_URL}/api/manager/orders/${order._id}/status`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: nextStatus,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update order");
            }

            toast.success(result.message || "Order status updated");
            await loadOrders();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to update order",
            );
        } finally {
            setUpdatingOrder(null);
        }
    };

    const getActionButtons = (order: ManagerOrder) => {
        if (!order.canUpdateStatus) return [];

        const config: Array<{
            nextStatus: OrderStatus;
            label: string;
            icon: React.ElementType;
            color: string;
        }> = [];

        switch (order.status) {
            case "PENDING":
                config.push(
                    {
                        nextStatus: "CONFIRMED",
                        label: "Confirm Order",
                        icon: CheckCircle2,
                        color:
                            "bg-[#087B2B] text-white hover:bg-[#0B4A20]",
                    },
                    {
                        nextStatus: "CANCELLED",
                        label: "Cancel Order",
                        icon: XCircle,
                        color:
                            "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
                    }
                );
                break;

            case "CONFIRMED":
                config.push(
                    {
                        nextStatus: "READY_FOR_DELIVERY",
                        label: "Ready for Delivery",
                        icon: Package,
                        color: "bg-blue-600 text-white hover:bg-blue-700",
                    },
                    {
                        nextStatus: "CANCELLED",
                        label: "Cancel Order",
                        icon: XCircle,
                        color:
                            "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
                    }
                );
                break;

            case "READY_FOR_DELIVERY":
                config.push({
                    nextStatus: "OUT_FOR_DELIVERY",
                    label: "Out for Delivery",
                    icon: Truck,
                    color: "bg-indigo-600 text-white hover:bg-indigo-700",
                });
                break;

            case "OUT_FOR_DELIVERY":
                config.push({
                    nextStatus: "DELIVERED",
                    label: "Mark as Delivered",
                    icon: CheckCircle2,
                    color: "bg-[#087B2B] text-white hover:bg-[#0B4A20]",
                });
                break;

            case "PROCESSING":
                // Legacy status: allow moving straight to ready for delivery
                config.push({
                    nextStatus: "READY_FOR_DELIVERY",
                    label: "Ready for Delivery",
                    icon: Package,
                    color: "bg-blue-600 text-white hover:bg-blue-700",
                });
                break;

            default:
                // Terminal statuses (DELIVERED, CANCELLED) have no actions
                break;
        }

        return config;
    };

    if (isPending || loading) {
        return (
            <div className="flex min-h-100 items-center justify-center bg-[#FAF9E9]">
                <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="h-8 w-8 animate-spin text-[#087B2B]" />
                    <p className="text-sm font-medium text-gray-500">
                        Loading orders...
                    </p>
                </div>
            </div>
        );
    }

    if (!session || session.user.accountRole !== "STORE_MANAGER") {
        return null;
    }

    const summaryCards = [
        {
            label: "Total Orders",
            value: summary.total,
            icon: Package,
            color: "text-[#087B2B]",
            bg: "bg-[#e8f2cf]",
        },
        {
            label: "Pending",
            value: summary.pending,
            icon: Clock3,
            color: "text-yellow-700",
            bg: "bg-yellow-100",
        },
        {
            label: "Confirmed",
            value: summary.confirmed,
            icon: CheckCircle2,
            color: "text-blue-700",
            bg: "bg-blue-100",
        },
        {
            label: "Ready for Delivery",
            value: summary.readyForDelivery,
            icon: Package,
            color: "text-purple-700",
            bg: "bg-purple-100",
        },
        {
            label: "Out for Delivery",
            value: summary.outForDelivery,
            icon: Truck,
            color: "text-indigo-700",
            bg: "bg-indigo-100",
        },
        {
            label: "Delivered",
            value: summary.delivered,
            icon: CheckCircle2,
            color: "text-green-700",
            bg: "bg-green-100",
        },
        {
            label: "Cancelled",
            value: summary.cancelled,
            icon: XCircle,
            color: "text-red-700",
            bg: "bg-red-100",
        },
    ];

    return (
        <main className="min-h-screen bg-[#FAF9E9] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => router.push("/dashboard")}
                        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#087B2B] transition-colors hover:text-[#0B4A20]"
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </motion.button>

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#83A66C] uppercase">
                                Store Management
                            </p>

                            <h1 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl">
                                Manage Orders
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                View and manage incoming orders from your
                                assigned store.
                            </p>

                            {storeName && (
                                <motion.p
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#087B2B]"
                                >
                                    <ShoppingBag size={15} />
                                    {storeName}
                                </motion.p>
                            )}
                        </div>

                        <motion.button
                            whileHover={{ y: -2, scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => void loadOrders(undefined, true)}
                            disabled={refreshing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#087B2B]/20 bg-white px-5 py-3 text-sm font-semibold text-[#087B2B] shadow-sm transition-all duration-300 hover:border-[#087B2B]/40 hover:bg-[#e8f2cf] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <RefreshCw
                                size={16}
                                className={
                                    refreshing
                                        ? "animate-spin"
                                        : "transition-transform duration-300 group-hover:rotate-180"
                                }
                            />
                            {refreshing ? "Refreshing..." : "Refresh Orders"}
                        </motion.button>
                    </div>
                </motion.div>

                {/* Error */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex items-center gap-3 text-red-700">
                            <AlertCircle size={21} />
                            <p className="text-sm font-medium">{error}</p>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => void loadOrders(undefined, true)}
                            disabled={refreshing}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                        >
                            Try Again
                        </motion.button>
                    </motion.div>
                )}

                {/* Summary Cards */}
                <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {summaryCards.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={item.label}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: index * 0.08,
                                    duration: 0.4,
                                }}
                                whileHover={{ y: -5 }}
                                className="group rounded-2xl border border-[#e5e5d6] bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#087B2B]/20 hover:shadow-lg"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-medium text-gray-500 sm:text-sm">
                                            {item.label}
                                        </p>

                                        <motion.p
                                            key={item.value}
                                            initial={{ opacity: 0.5, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-2 text-2xl font-bold text-[#123c25]"
                                        >
                                            {item.value}
                                        </motion.p>
                                    </div>

                                    <div
                                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${item.bg} ${item.color}`}
                                    >
                                        <Icon size={21} />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Orders Section */}
                <motion.section
                    {...fadeUp}
                    className="overflow-hidden rounded-2xl border border-[#e5e5d6] bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
                >
                    {/* Section Header */}
                    <div className="border-b border-gray-100 p-5 sm:p-6">
                        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#123c25]">
                                    Store Orders
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {filteredOrders.length}{" "}
                                    {filteredOrders.length === 1
                                        ? "order"
                                        : "orders"}{" "}
                                    found
                                </p>
                            </div>
                        </div>

                        {/* Search and Filter */}
                        <div className="flex flex-col gap-3 md:flex-row">
                            <div className="group relative flex-1">
                                <Search
                                    size={18}
                                    className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#087B2B]"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search order number, customer or product..."
                                    className="w-full rounded-xl border border-gray-200 bg-[#FAF9E9]/50 py-3 pr-4 pl-11 text-sm text-[#123c25] outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#087B2B] focus:bg-white focus:ring-4 focus:ring-[#087B2B]/10"
                                />
                            </div>

                            <div className="group relative md:w-52">
                                <select
                                    value={statusFilter}
                                    onChange={(event) =>
                                        setStatusFilter(
                                            event.target.value as StatusFilter,
                                        )
                                    }
                                    className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-sm font-medium text-gray-700 outline-none transition-all duration-300 focus:border-[#087B2B] focus:ring-4 focus:ring-[#087B2B]/10"
                                >
                                    <option value="ALL">All Status</option>
                                    {statusOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {statusLabels[status]}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown
                                    size={17}
                                    className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gray-500 transition-transform duration-300 group-focus-within:rotate-180"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Empty State */}
                    {!error && filteredOrders.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-5 py-16 text-center"
                        >
                            <motion.div
                                animate={{ y: [0, -5, 0] }}
                                transition={{
                                    duration: 2.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f2cf] text-[#087B2B]"
                            >
                                <Package size={30} />
                            </motion.div>

                            <h3 className="font-serif text-xl font-bold text-[#123c25]">
                                {orders.length === 0
                                    ? "No Orders Yet"
                                    : "No Matching Orders"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                                {orders.length === 0
                                    ? "Orders containing products from your assigned store will appear here."
                                    : "Try changing your search or order status filter."}
                            </p>
                        </motion.div>
                    )}

                    {/* Order Cards */}
                    <div className="divide-y divide-gray-100">
                        {filteredOrders.map((order, index) => (
                            <motion.article
                                key={order._id}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: Math.min(index * 0.05, 0.3),
                                    duration: 0.4,
                                }}
                                whileHover={{ backgroundColor: "#faf9e966" }}
                                className="p-5 transition-colors duration-300 sm:p-6"
                            >
                                {/* Order Header */}
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-base font-bold text-[#123c25]">
                                                #{order.orderNumber}
                                            </h3>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[order.status]}`}
                                            >
                                                Store: {statusLabels[order.status]}
                                            </span>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[order.overallStatus]}`}
                                            >
                                                Overall: {statusLabels[order.overallStatus]}
                                            </span>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${paymentStyles[order.paymentStatus]}`}
                                            >
                                                {order.paymentStatus}
                                            </span>
                                        </div>

                                        <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                            <CalendarDays size={14} />
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>

                                    <motion.div
                                        whileHover={{ scale: 1.03 }}
                                        className="rounded-xl bg-[#FAF9E9] px-4 py-3 transition-colors duration-300 hover:bg-[#e8f2cf] lg:text-right"
                                    >
                                        <p className="text-xs text-gray-500">
                                            Your Store Subtotal
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-[#087B2B]">
                                            {formatCurrency(
                                                order.storeSubtotal,
                                            )}
                                        </p>
                                    </motion.div>
                                </div>

                                {/* Customer Details */}
                                <div className="mt-5 grid gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4 transition-colors duration-300 hover:border-[#087B2B]/15 hover:bg-[#FAF9E9]/50 sm:grid-cols-2">
                                    <div>
                                        <p className="mb-2 text-xs font-bold tracking-wide text-gray-500 uppercase">
                                            Customer Information
                                        </p>

                                        {order.deliveryInfo?.name && (
                                            <p className="mb-2 text-sm font-semibold text-[#123c25]">
                                                {order.deliveryInfo.name}
                                            </p>
                                        )}

                                        <p className="flex items-center gap-2 break-all text-sm text-gray-600">
                                            <Mail
                                                size={15}
                                                className="shrink-0 text-[#83A66C]"
                                            />
                                            {order.customerEmail}
                                        </p>

                                        {(order.deliveryInfo?.phone ||
                                            order.deliveryInfo?.contact) && (
                                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                                                <Phone
                                                    size={15}
                                                    className="shrink-0 text-[#83A66C]"
                                                />
                                                {order.deliveryInfo.phone ||
                                                    order.deliveryInfo.contact}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs font-bold tracking-wide text-gray-500 uppercase">
                                            Delivery Address
                                        </p>

                                        <p className="flex items-start gap-2 text-sm leading-6 text-gray-600">
                                            <MapPin
                                                size={16}
                                                className="mt-1 shrink-0 text-[#83A66C]"
                                            />
                                            {order.deliveryInfo?.address ||
                                                "Address not available"}
                                        </p>
                                    </div>
                                </div>

                                {/* Products */}
                                <div className="mt-5">
                                    <p className="mb-3 text-xs font-bold tracking-wide text-gray-500 uppercase">
                                        Products from {storeName}
                                    </p>

                                    <div className="space-y-3">
                                        {order.items.map((item, itemIndex) => (
                                            <motion.div
                                                key={`${item.productId}-${itemIndex}`}
                                                whileHover={{ x: 3 }}
                                                className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-all duration-300 hover:border-[#087B2B]/20 hover:bg-[#FAF9E9]/60 hover:shadow-sm"
                                            >
                                                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#FAF9E9]">
                                                    {item.image ? (
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            width={64}
                                                            height={64}
                                                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                                                        />
                                                    ) : (
                                                        <Package
                                                            size={24}
                                                            className="text-[#83A66C]"
                                                        />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h4 className="line-clamp-2 text-sm font-semibold text-[#123c25]">
                                                        {item.name}
                                                    </h4>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {formatCurrency(
                                                            item.unitPrice,
                                                        )}{" "}
                                                        / {item.unit}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>
                                                </div>

                                                <p className="shrink-0 text-sm font-bold text-[#087B2B]">
                                                    {formatCurrency(
                                                        item.subtotal,
                                                    )}
                                                </p>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment and Order Total */}
                                <div className="mt-4 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CreditCard size={14} />
                                            {order.paymentMethod}
                                        </span>

                                        <span>
                                            Order Total:{" "}
                                            <strong className="text-[#123c25]">
                                                {formatCurrency(
                                                    order.totalAmount,
                                                )}
                                            </strong>
                                        </span>
                                    </div>

                                    {/* Status Actions */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        {getActionButtons(order).map(
                                            (action) => {
                                                const Icon = action.icon;

                                                return (
                                                    <motion.button
                                                        key={action.nextStatus}
                                                        whileHover={{
                                                            y: -2,
                                                            scale: 1.02,
                                                        }}
                                                        whileTap={{ scale: 0.97 }}
                                                        onClick={() =>
                                                            void updateOrderStatus(
                                                                order,
                                                                action.nextStatus,
                                                            )
                                                        }
                                                        disabled={
                                                            updatingOrder ===
                                                            order._id
                                                        }
                                                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${action.color}`}
                                                    >
                                                        <Icon size={15} />

                                                        {updatingOrder ===
                                                        order._id
                                                            ? "Updating..."
                                                            : action.label}
                                                    </motion.button>
                                                );
                                            }
                                        )}

                                        {order.paymentStatus !== "PAID" &&
                                            order.status !== "CANCELLED" &&
                                            order.status !== "DELIVERED" && (
                                                <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
                                                    Awaiting payment
                                                </span>
                                            )}

                                        {order.status === "DELIVERED" && (
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                                                <CheckCircle2 size={15} />
                                                Your Store Delivered
                                            </span>
                                        )}

                                        {order.status === "CANCELLED" && (
                                            <span className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                                                Order Cancelled
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </motion.section>
            </div>
        </main>
    );
}

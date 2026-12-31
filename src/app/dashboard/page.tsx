
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
    Package,
    Clock3,
    CheckCircle2,
    XCircle,
    ShoppingBag,
    UserRound,
    Mail,
    ArrowUpRight,
    ChartNoAxesColumnIncreasing,
    ShieldCheck,
    Users,
    Store,
    Boxes,
    AlertTriangle,
    TrendingUp,
    CreditCard,
    RefreshCw,
} from "lucide-react";

interface Order {
    _id: string;
    orderNumber: string;
    status:
        | "PENDING"
        | "CONFIRMED"
        | "CANCELLED"
        | "READY_FOR_DELIVERY"
        | "OUT_FOR_DELIVERY"
        | "DELIVERED"
        | "PROCESSING";
    totalAmount: number;
    createdAt: string;
}

interface DashboardData {
    stats: {
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        cancelledOrders: number;
    };
    recentOrders: Order[];
}

interface CustomerDashboardResponse {
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    recentOrders: Order[];
}

interface AdminDashboardData {
    stats: {
        totalCustomers: number;
        totalStoreManagers: number;
        totalStores: number;
        totalProducts: number;
        totalOrders: number;
        pendingOrders: number;
        deliveredOrders: number;
        totalRevenue: number | null;
    };
}

interface StoreManager {
    id: string;
    name: string;
    email: string;
    image: string | null;
    isActive: boolean;
    createdAt: string;
    assignedStoreName: string | null;
}

interface ManagerDashboardData {
    storeName: string;
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalSales: number;
}

interface Transaction {
    id: string;
    transactionId: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    amount: number;
    currency: string;
    paymentStatus: "PAID" | "PENDING" | "FAILED" | "EXPIRED";
    paymentMethod: string;
    createdAt: string | null;
    paidAt: string | null;
}

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.45 },
};

export default function DashboardPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const [dashboardData, setDashboardData] = useState<DashboardData | null>(
        null,
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
    const [adminLoading, setAdminLoading] = useState(false);
    const [adminError, setAdminError] = useState("");

    const [storeManagers, setStoreManagers] = useState<StoreManager[]>([]);
    const [managerLoading, setManagerLoading] = useState(false);
    const [managerError, setManagerError] = useState("");
    const [updatingManager, setUpdatingManager] = useState<string | null>(null);

    const [stores, setStores] = useState<string[]>([]);
    const [assigningManager, setAssigningManager] = useState<string | null>(
        null,
    );

    // Admin Transactions
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [transactionFilter, setTransactionFilter] = useState("ALL");
    const [transactionLoading, setTransactionLoading] = useState(false);
    const [transactionError, setTransactionError] = useState("");
    const [transactionRefreshKey, setTransactionRefreshKey] = useState(0);

    // Store Manager Dashboard
    const [managerData, setManagerData] = useState<ManagerDashboardData | null>(
        null,
    );
    const [managerDashboardLoading, setManagerDashboardLoading] =
        useState(false);
    const [managerDashboardError, setManagerDashboardError] = useState("");

    // Authentication and login notification
    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/login?callbackUrl=/dashboard");
            return;
        }

        const loginSuccess = sessionStorage.getItem(
            "greenbasket-login-success",
        );

        if (loginSuccess) {
            sessionStorage.removeItem("greenbasket-login-success");
            toast.success("Login successful!");
        }
    }, [session, isPending, router]);

    // Customer Dashboard API
    useEffect(() => {
        if (!session || session.user.accountRole !== "USER") return;

        const controller = new AbortController();

        const fetchDashboard = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/orders/customer/dashboard`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );

                const result: CustomerDashboardResponse = await response.json();

                if (!response.ok) {
                    throw new Error(
                        (result as unknown as { message?: string }).message ||
                            "Failed to load dashboard",
                    );
                }

                setDashboardData({
                    stats: {
                        totalOrders: result.totalOrders,
                        pendingOrders: result.pendingOrders,
                        completedOrders: result.deliveredOrders,
                        cancelledOrders: result.cancelledOrders,
                    },
                    recentOrders: result.recentOrders ?? [],
                });
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError(
                    err instanceof Error ? err.message : "Something went wrong",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        fetchDashboard();

        return () => controller.abort();
    }, [session]);

    // Admin Dashboard Overview API
    useEffect(() => {
        if (!session || session.user.accountRole !== "ADMIN") return;

        const controller = new AbortController();

        const fetchAdminDashboard = async () => {
            try {
                setAdminLoading(true);
                setAdminError("");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/overview`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load admin dashboard",
                    );
                }

                setAdminData(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setAdminError(
                    err instanceof Error ? err.message : "Something went wrong",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setAdminLoading(false);
                }
            }
        };

        fetchAdminDashboard();

        return () => controller.abort();
    }, [session]);

    // Store Managers API
    useEffect(() => {
        if (!session || session.user.accountRole !== "ADMIN") return;

        const controller = new AbortController();

        const fetchStoreManagers = async () => {
            try {
                setManagerLoading(true);
                setManagerError("");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/store-managers`,
                    {
                        method: "GET",
                        credentials: "include",
                        signal: controller.signal,
                    },
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load Store Managers",
                    );
                }

                setStoreManagers(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setManagerError(
                    err instanceof Error ? err.message : "Something went wrong",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setManagerLoading(false);
                }
            }
        };

        fetchStoreManagers();

        return () => controller.abort();
    }, [session]);

    // Existing Stores API
    useEffect(() => {
        if (!session || session.user.accountRole !== "ADMIN") return;

        const controller = new AbortController();

        const fetchStores = async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/stores`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to load stores");
                }

                setStores(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Failed to load stores",
                );
            }
        };

        fetchStores();

        return () => controller.abort();
    }, [session]);

    // Admin Transactions API
    useEffect(() => {
        if (!session || session.user.accountRole !== "ADMIN") return;

        const controller = new AbortController();

        const fetchTransactions = async () => {
            try {
                setTransactionLoading(true);
                setTransactionError("");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/admin/transactions?status=${transactionFilter}`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load transactions",
                    );
                }

                setTransactions(result.data ?? []);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setTransactionError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load transactions",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setTransactionLoading(false);
                }
            }
        };

        fetchTransactions();

        return () => controller.abort();
    }, [session, transactionFilter, transactionRefreshKey]);

    // Store Manager Dashboard API
    useEffect(() => {
        if (!session || session.user.accountRole !== "STORE_MANAGER") return;

        const controller = new AbortController();

        const fetchManagerDashboard = async () => {
            try {
                setManagerDashboardLoading(true);
                setManagerDashboardError("");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/manager/dashboard`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                            "Failed to load Store Manager dashboard",
                    );
                }

                setManagerData(result);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setManagerDashboardError(
                    err instanceof Error ? err.message : "Something went wrong",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setManagerDashboardLoading(false);
                }
            }
        };

        fetchManagerDashboard();

        return () => controller.abort();
    }, [session]);

    // Assign Store to Store Manager
    const handleStoreAssignment = async (
        manager: StoreManager,
        assignedStoreName: string,
    ) => {
        if (assigningManager || updatingManager) return;

        try {
            setAssigningManager(manager.id);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/admin/store-managers/${manager.id}/store`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        assignedStoreName: assignedStoreName || null,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to assign store");
            }

            setStoreManagers((previous) =>
                previous.map((item) =>
                    item.id === manager.id
                        ? {
                              ...item,
                              assignedStoreName: result.data.assignedStoreName,
                          }
                        : item,
                ),
            );

            toast.success(result.message);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Something went wrong",
            );
        } finally {
            setAssigningManager(null);
        }
    };

    // Activate / Deactivate Store Manager
    const handleManagerStatus = async (manager: StoreManager) => {
        if (updatingManager || assigningManager) return;

        try {
            setUpdatingManager(manager.id);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/admin/store-managers/${manager.id}/status`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isActive: !manager.isActive,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update manager status",
                );
            }

            setStoreManagers((previous) =>
                previous.map((item) =>
                    item.id === manager.id
                        ? { ...item, isActive: !manager.isActive }
                        : item,
                ),
            );

            toast.success(result.message);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Something went wrong",
            );
        } finally {
            setUpdatingManager(null);
        }
    };

    if (isPending || !session) {
        return (
            <main className="flex min-h-[60vh] items-center justify-center bg-[#faf9e9]">
                <p className="text-sm font-medium text-[#53745a]">
                    Loading dashboard...
                </p>
            </main>
        );
    }

    const role = session.user.accountRole;

    const dashboardTitle =
        role === "ADMIN"
            ? "Admin Dashboard"
            : role === "STORE_MANAGER"
              ? "Store Manager Dashboard"
              : "Customer Dashboard";

    const stats = dashboardData?.stats;

    const statCards = [
        {
            title: "Total Orders",
            value: stats?.totalOrders ?? 0,
            description: "All your orders",
            icon: Package,
            iconBg: "bg-[#e9f0e5]",
            iconColor: "text-[#285637]",
        },
        {
            title: "Pending Orders",
            value: stats?.pendingOrders ?? 0,
            description: "Awaiting completion",
            icon: Clock3,
            iconBg: "bg-[#fff2dc]",
            iconColor: "text-[#bd8126]",
        },
        {
            title: "Completed Orders",
            value: stats?.completedOrders ?? 0,
            description: "Successfully delivered",
            icon: CheckCircle2,
            iconBg: "bg-[#e5f3e9]",
            iconColor: "text-[#26804b]",
        },
        {
            title: "Cancelled Orders",
            value: stats?.cancelledOrders ?? 0,
            description: "Cancelled orders",
            icon: XCircle,
            iconBg: "bg-[#fbe9e7]",
            iconColor: "text-[#c65c50]",
        },
    ];

    const chartData = [
        {
            title: "Pending",
            value: stats?.pendingOrders ?? 0,
            color: "bg-amber-500",
        },
        {
            title: "Completed",
            value: stats?.completedOrders ?? 0,
            color: "bg-emerald-600",
        },
        {
            title: "Cancelled",
            value: stats?.cancelledOrders ?? 0,
            color: "bg-rose-500",
        },
    ];

    const chartMax = Math.max(...chartData.map((item) => item.value), 1);

    const getStatusStyle = (status: Order["status"]) => {
        switch (status) {
            case "DELIVERED":
                return "bg-emerald-50 text-emerald-700";
            case "CANCELLED":
                return "bg-rose-50 text-rose-700";
            case "PROCESSING":
                return "bg-blue-50 text-blue-700";
            case "CONFIRMED":
                return "bg-blue-50 text-blue-700";
            case "READY_FOR_DELIVERY":
                return "bg-purple-50 text-purple-700";
            case "OUT_FOR_DELIVERY":
                return "bg-indigo-50 text-indigo-700";
            default:
                return "bg-amber-50 text-amber-700";
        }
    };

    const getPaymentStatusStyle = (status: Transaction["paymentStatus"]) => {
        switch (status) {
            case "PAID":
                return "bg-emerald-50 text-emerald-700";
            case "FAILED":
                return "bg-rose-50 text-rose-700";
            case "EXPIRED":
                return "bg-slate-100 text-slate-600";
            default:
                return "bg-amber-50 text-amber-700";
        }
    };

    const adminStatCards = adminData
        ? [
              {
                  title: "Total Customers",
                  value: adminData.stats.totalCustomers,
                  icon: UserRound,
                  color: "text-[#285637]",
                  bg: "bg-[#e9f0e5]",
              },
              {
                  title: "Store Managers",
                  value: adminData.stats.totalStoreManagers,
                  icon: Users,
                  color: "text-blue-700",
                  bg: "bg-blue-50",
              },
              {
                  title: "Total Stores",
                  value: adminData.stats.totalStores,
                  icon: ShoppingBag,
                  color: "text-purple-700",
                  bg: "bg-purple-50",
              },
              {
                  title: "Total Products",
                  value: adminData.stats.totalProducts,
                  icon: Package,
                  color: "text-amber-700",
                  bg: "bg-amber-50",
              },
              {
                  title: "Total Orders",
                  value: adminData.stats.totalOrders,
                  icon: ChartNoAxesColumnIncreasing,
                  color: "text-blue-700",
                  bg: "bg-blue-50",
              },
              {
                  title: "Pending Orders",
                  value: adminData.stats.pendingOrders,
                  icon: Clock3,
                  color: "text-amber-700",
                  bg: "bg-amber-50",
              },
              {
                  title: "Delivered Orders",
                  value: adminData.stats.deliveredOrders,
                  icon: CheckCircle2,
                  color: "text-emerald-700",
                  bg: "bg-emerald-50",
              },
              {
                  title: "Total Revenue",
                  value:
                      adminData.stats.totalRevenue === null
                          ? "N/A"
                          : `৳${adminData.stats.totalRevenue.toLocaleString()}`,
                  icon: TrendingUp,
                  color: "text-emerald-700",
                  bg: "bg-emerald-50",
              },
          ]
        : [];

    const managerStatCards = managerData
        ? [
              {
                  title: "Total Products",
                  value: managerData.totalProducts,
                  description: "Products in your assigned store",
                  icon: Package,
                  color: "text-[#285637]",
                  bg: "bg-[#e9f0e5]",
              },
              {
                  title: "Available Products",
                  value: managerData.availableProducts,
                  description: "Products with sufficient stock",
                  icon: Boxes,
                  color: "text-emerald-700",
                  bg: "bg-emerald-50",
              },
              {
                  title: "Low Stock",
                  value: managerData.lowStockProducts,
                  description: "Products needing restock",
                  icon: AlertTriangle,
                  color: "text-amber-700",
                  bg: "bg-amber-50",
              },
              {
                  title: "Out of Stock",
                  value: managerData.outOfStockProducts,
                  description: "Products currently unavailable",
                  icon: XCircle,
                  color: "text-rose-700",
                  bg: "bg-rose-50",
              },
              {
                  title: "Total Orders",
                  value: managerData.totalOrders,
                  description: "Orders containing your products",
                  icon: ShoppingBag,
                  color: "text-blue-700",
                  bg: "bg-blue-50",
              },
              {
                  title: "Pending Orders",
                  value: managerData.pendingOrders,
                  description: "Orders awaiting completion",
                  icon: Clock3,
                  color: "text-amber-700",
                  bg: "bg-amber-50",
              },
              {
                  title: "Completed Orders",
                  value: managerData.completedOrders,
                  description: "Successfully delivered orders",
                  icon: CheckCircle2,
                  color: "text-emerald-700",
                  bg: "bg-emerald-50",
              },
              {
                  title: "Total Sales",
                  value: `৳${managerData.totalSales.toLocaleString()}`,
                  description: "Sales from paid, delivered orders",
                  icon: TrendingUp,
                  color: "text-purple-700",
                  bg: "bg-purple-50",
              },
          ]
        : [];

    return (
        <main className="min-h-screen bg-[#faf9e9] px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto w-full max-w-screen-2xl">
                {/* Welcome Header */}
                <motion.section
                    {...fadeUp}
                    className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#174F2B] via-[#0B4A20] to-[#063C19] px-6 py-12 text-center text-white shadow-lg sm:px-9 sm:py-16"
                >
                    <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-4 -top-12 size-52 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-28 left-1/4 size-56 rounded-full bg-white/5 blur-2xl" />

                    <div className="relative mx-auto max-w-2xl">
                        <p className="text-sm font-semibold tracking-widest text-[#b9d2a8]">
                            WELCOME TO GREENBASKET
                        </p>

                        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
                            {dashboardTitle}
                        </h1>

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                            Hello, {session.user.name}. Here&apos;s your account
                            overview and recent activity.
                        </p>
                    </div>
                </motion.section>

                {/* Admin Dashboard */}
                {role === "ADMIN" && (
                    <section className="mt-8">
                        {adminLoading ? (
                            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {Array.from({ length: 8 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="h-40 animate-pulse rounded-2xl border border-[#e8e8d5] bg-white"
                                    />
                                ))}
                            </div>
                        ) : adminError ? (
                            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
                                <p className="text-sm text-red-600">
                                    {adminError}
                                </p>

                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-5 rounded-lg bg-[#173d25] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#285637]"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : adminData ? (
                            <>
                                <div className="mb-6">
                                    <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                        Admin Overview
                                    </h2>

                                    <p className="mt-2 text-sm text-[#92998c]">
                                        Overview of GreenBasket marketplace
                                        activity.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    {adminStatCards.map((card, index) => {
                                        const Icon = card.icon;

                                        return (
                                            <motion.div
                                                key={card.title}
                                                {...fadeUp}
                                                transition={{
                                                    duration: 0.4,
                                                    delay: index * 0.05,
                                                }}
                                                className="rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <p className="text-sm font-medium text-[#737b70]">
                                                        {card.title}
                                                    </p>

                                                    <span
                                                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${card.bg} ${card.color}`}
                                                    >
                                                        <Icon
                                                            size={22}
                                                            strokeWidth={1.8}
                                                        />
                                                    </span>
                                                </div>

                                                <p className="mt-6 text-3xl font-bold tracking-tight text-[#173d25]">
                                                    {card.value}
                                                </p>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Manage Store Managers */}
                                <motion.section {...fadeUp} className="mt-10">
                                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                                    <ShieldCheck size={21} />
                                                </span>

                                                <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                                    Manage Store Managers
                                                </h2>
                                            </div>

                                            <p className="mt-2 text-sm text-[#92998c]">
                                                View and manage registered Store
                                                Manager accounts and their
                                                assigned stores.
                                            </p>
                                        </div>

                                        <span className="w-fit rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#53745a] shadow-sm">
                                            {storeManagers.length} Managers
                                        </span>
                                    </div>

                                    <div className="overflow-hidden rounded-2xl border border-[#e8e8d5] bg-white shadow-sm">
                                        {managerLoading ? (
                                            <div className="space-y-4 p-6">
                                                {[1, 2].map((item) => (
                                                    <div
                                                        key={item}
                                                        className="h-20 animate-pulse rounded-xl bg-[#f3f3e7]"
                                                    />
                                                ))}
                                            </div>
                                        ) : managerError ? (
                                            <div className="p-8 text-center">
                                                <p className="text-sm text-red-600">
                                                    {managerError}
                                                </p>

                                                <button
                                                    onClick={() =>
                                                        window.location.reload()
                                                    }
                                                    className="mt-4 rounded-lg bg-[#173d25] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#285637]"
                                                >
                                                    Try Again
                                                </button>
                                            </div>
                                        ) : storeManagers.length === 0 ? (
                                            <div className="px-5 py-12 text-center">
                                                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e9f0e5] text-[#285637]">
                                                    <Users size={25} />
                                                </span>

                                                <p className="mt-4 font-semibold text-[#173d25]">
                                                    No Store Managers Found
                                                </p>

                                                <p className="mt-2 text-sm text-[#92998c]">
                                                    Registered Store Managers
                                                    will appear here.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto">
                                                <table className="w-full min-w-225 text-left text-sm">
                                                    <thead className="bg-[#f3f3e7] text-[#536454]">
                                                        <tr>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Manager
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Email
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Assigned Store
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Status
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Action
                                                            </th>
                                                        </tr>
                                                    </thead>

                                                    <tbody className="divide-y divide-[#eeeeDF]">
                                                        {storeManagers.map(
                                                            (manager) => (
                                                                <tr
                                                                    key={
                                                                        manager.id
                                                                    }
                                                                    className="transition-colors hover:bg-[#faf9e9]"
                                                                >
                                                                    <td className="px-5 py-4">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e9f0e5] font-semibold text-[#285637]">
                                                                                {manager.image ? (
                                                                                    <Image
                                                                                        src={
                                                                                            manager.image
                                                                                        }
                                                                                        alt={
                                                                                            manager.name
                                                                                        }
                                                                                        fill
                                                                                        sizes="40px"
                                                                                        className="object-cover"
                                                                                    />
                                                                                ) : (
                                                                                    manager.name
                                                                                        ?.charAt(
                                                                                            0,
                                                                                        )
                                                                                        .toUpperCase()
                                                                                )}
                                                                            </div>

                                                                            <span className="font-semibold text-[#173d25]">
                                                                                {
                                                                                    manager.name
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                    </td>

                                                                    <td className="px-5 py-4 text-[#737b70]">
                                                                        {
                                                                            manager.email
                                                                        }
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <select
                                                                            value={
                                                                                manager.assignedStoreName ??
                                                                                ""
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                handleStoreAssignment(
                                                                                    manager,
                                                                                    event
                                                                                        .target
                                                                                        .value,
                                                                                )
                                                                            }
                                                                            disabled={
                                                                                assigningManager !==
                                                                                    null ||
                                                                                updatingManager !==
                                                                                    null ||
                                                                                stores.length ===
                                                                                    0
                                                                            }
                                                                            className="w-48 rounded-lg border border-[#dce4d5] bg-white px-3 py-2 text-sm text-[#173d25] outline-none transition focus:border-[#087b2b] disabled:cursor-not-allowed disabled:opacity-60"
                                                                        >
                                                                            <option value="">
                                                                                {stores.length ===
                                                                                0
                                                                                    ? "No stores available"
                                                                                    : "Select a store"}
                                                                            </option>

                                                                            {stores.map(
                                                                                (
                                                                                    store,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            store
                                                                                        }
                                                                                        value={
                                                                                            store
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            store
                                                                                        }
                                                                                    </option>
                                                                                ),
                                                                            )}
                                                                        </select>

                                                                        {assigningManager ===
                                                                            manager.id && (
                                                                            <p className="mt-1 text-xs text-[#53745a]">
                                                                                Updating...
                                                                            </p>
                                                                        )}
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <span
                                                                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                                                manager.isActive
                                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                                    : "bg-rose-50 text-rose-700"
                                                                            }`}
                                                                        >
                                                                            {manager.isActive
                                                                                ? "Active"
                                                                                : "Inactive"}
                                                                        </span>
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleManagerStatus(
                                                                                    manager,
                                                                                )
                                                                            }
                                                                            disabled={
                                                                                updatingManager !==
                                                                                    null ||
                                                                                assigningManager !==
                                                                                    null
                                                                            }
                                                                            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                                manager.isActive
                                                                                    ? "bg-rose-600 hover:bg-rose-700"
                                                                                    : "bg-emerald-600 hover:bg-emerald-700"
                                                                            }`}
                                                                        >
                                                                            {updatingManager ===
                                                                            manager.id
                                                                                ? "Updating..."
                                                                                : manager.isActive
                                                                                  ? "Deactivate"
                                                                                  : "Activate"}
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </motion.section>

                                {/* Manage Transactions */}
                                <motion.section
                                    {...fadeUp}
                                    className="mt-10"
                                >
                                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                                    <CreditCard size={21} />
                                                </span>

                                                <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                                    Manage Transactions
                                                </h2>
                                            </div>

                                            <p className="mt-2 text-sm text-[#92998c]">
                                                Review payment records and
                                                monitor customer transactions.
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#53745a] shadow-sm">
                                                {transactions.length} Records
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTransactionRefreshKey(
                                                        (previous) => previous + 1,
                                                    )
                                                }
                                                disabled={transactionLoading}
                                                className="flex items-center gap-2 rounded-lg border border-[#dce4d5] bg-white px-4 py-2.5 text-sm font-semibold text-[#285637] transition hover:bg-[#f3f3e7] disabled:opacity-50"
                                            >
                                                <RefreshCw
                                                    size={16}
                                                    className={
                                                        transactionLoading
                                                            ? "animate-spin"
                                                            : ""
                                                    }
                                                />
                                                Refresh
                                            </button>
                                        </div>
                                    </div>

                                    <div className="overflow-hidden rounded-2xl border border-[#e8e8d5] bg-white shadow-sm">
                                        <div className="flex flex-col gap-4 border-b border-[#eeeeDF] p-5 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h3 className="font-semibold text-[#173d25]">
                                                    Payment History
                                                </h3>

                                                <p className="mt-1 text-xs text-[#92998c]">
                                                    Filter transactions by
                                                    payment status.
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <label
                                                    htmlFor="transaction-status"
                                                    className="text-sm font-medium text-[#737b70]"
                                                >
                                                    Status:
                                                </label>

                                                <select
                                                    id="transaction-status"
                                                    value={transactionFilter}
                                                    onChange={(event) =>
                                                        setTransactionFilter(
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="w-full min-w-35 rounded-lg border border-[#dce4d5] bg-white px-3 py-2.5 text-sm text-[#173d25] outline-none transition focus:border-[#087b2b] sm:w-auto"
                                                >
                                                    <option value="ALL">
                                                        All Transactions
                                                    </option>
                                                    <option value="PAID">
                                                        Paid
                                                    </option>
                                                    <option value="PENDING">
                                                        Pending
                                                    </option>
                                                    <option value="FAILED">
                                                        Failed
                                                    </option>
                                                    <option value="EXPIRED">
                                                        Expired
                                                    </option>
                                                </select>
                                            </div>
                                        </div>

                                        {transactionLoading ? (
                                            <div className="space-y-4 p-6">
                                                {Array.from({
                                                    length: 4,
                                                }).map((_, index) => (
                                                    <div
                                                        key={index}
                                                        className="h-16 animate-pulse rounded-xl bg-[#f3f3e7]"
                                                    />
                                                ))}
                                            </div>
                                        ) : transactionError ? (
                                            <div className="px-5 py-12 text-center">
                                                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                                                    <AlertTriangle size={25} />
                                                </span>

                                                <p className="mt-4 font-semibold text-[#173d25]">
                                                    Unable to Load Transactions
                                                </p>

                                                <p className="mt-2 text-sm text-red-600">
                                                    {transactionError}
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setTransactionRefreshKey(
                                                            (previous) => previous + 1,
                                                        )
                                                    }
                                                    className="mt-5 rounded-lg bg-[#087d2c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#075f25]"
                                                >
                                                    Try Again
                                                </button>
                                            </div>
                                        ) : transactions.length === 0 ? (
                                            <div className="px-5 py-14 text-center">
                                                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e9f0e5] text-[#285637]">
                                                    <CreditCard size={25} />
                                                </span>

                                                <p className="mt-4 font-semibold text-[#173d25]">
                                                    No Transactions Found
                                                </p>

                                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#92998c]">
                                                    There are no transaction
                                                    records available for this
                                                    payment status.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto">
                                                <table className="w-full min-w-225 text-left text-sm">
                                                    <thead className="bg-[#f3f3e7] text-[#536454]">
                                                        <tr>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Transaction ID
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Order Number
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Customer
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Amount
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Payment Status
                                                            </th>
                                                            <th className="px-5 py-4 font-semibold">
                                                                Payment Date & Time
                                                            </th>
                                                        </tr>
                                                    </thead>

                                                    <tbody className="divide-y divide-[#eeeeDF]">
                                                        {transactions.map(
                                                            (transaction) => (
                                                                <tr
                                                                    key={
                                                                        transaction.id
                                                                    }
                                                                    className="transition-colors hover:bg-[#faf9e9]"
                                                                >
                                                                    <td className="px-5 py-4">
                                                                        <span
                                                                            className="block max-w-45 truncate font-medium text-[#173d25]"
                                                                            title={
                                                                                transaction.transactionId
                                                                            }
                                                                        >
                                                                            {transaction.transactionId ||
                                                                                "N/A"}
                                                                        </span>
                                                                    </td>

                                                                    <td className="px-5 py-4 font-semibold text-[#285637]">
                                                                        {transaction.orderNumber ||
                                                                            "N/A"}
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <p className="font-semibold text-[#173d25]">
                                                                            {
                                                                                transaction.customerName
                                                                            }
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-[#92998c]">
                                                                            {
                                                                                transaction.customerEmail
                                                                            }
                                                                        </p>
                                                                    </td>

                                                                    <td className="px-5 py-4 font-bold text-[#173d25]">
                                                                        {transaction.currency?.toLowerCase() ===
                                                                        "bdt"
                                                                            ? "৳"
                                                                            : `${transaction.currency?.toUpperCase() || ""} `}
                                                                        {Number(
                                                                            transaction.amount,
                                                                        ).toLocaleString()}
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <span
                                                                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getPaymentStatusStyle(
                                                                                transaction.paymentStatus,
                                                                            )}`}
                                                                        >
                                                                            {
                                                                                transaction.paymentStatus
                                                                            }
                                                                        </span>
                                                                    </td>

                                                                    <td className="whitespace-nowrap px-5 py-4 text-[#737b70]">
                                                                        {transaction.paymentStatus ===
                                                                        "PAID"
                                                                            ? transaction.paidAt
                                                                                ? new Date(
                                                                                      transaction.paidAt,
                                                                                  ).toLocaleString(
                                                                                      "en-GB",
                                                                                      {
                                                                                          day: "2-digit",
                                                                                          month: "2-digit",
                                                                                          year: "numeric",
                                                                                          hour: "2-digit",
                                                                                          minute: "2-digit",
                                                                                          second: "2-digit",
                                                                                          hour12: true,
                                                                                      },
                                                                                  )
                                                                                : "Payment time unavailable"
                                                                            : "—"}
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </motion.section>
                            </>
                        ) : null}
                    </section>
                )}

                {/* Store Manager Dashboard */}
                {role === "STORE_MANAGER" && (
                    <section className="mt-8">
                        {managerDashboardLoading ? (
                            <>
                                <div className="mb-6 h-20 animate-pulse rounded-2xl bg-white" />

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    {Array.from({ length: 8 }).map(
                                        (_, index) => (
                                            <div
                                                key={index}
                                                className="h-40 animate-pulse rounded-2xl border border-[#e8e8d5] bg-white"
                                            />
                                        ),
                                    )}
                                </div>
                            </>
                        ) : managerDashboardError ? (
                            <div className="rounded-2xl border border-[#e8e8d5] bg-white px-6 py-12 text-center shadow-sm">
                                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                                    <Store size={26} />
                                </span>

                                <h2 className="mt-4 font-serif text-xl font-bold text-[#173d25]">
                                    Unable to Load Store Dashboard
                                </h2>

                                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#737b70]">
                                    {managerDashboardError}
                                </p>

                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-6 rounded-xl bg-[#087d2c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25]"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : managerData ? (
                            <>
                                {/* Assigned Store */}
                                <motion.div
                                    {...fadeUp}
                                    className="mb-7 flex flex-col gap-4 rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                            <Store size={27} />
                                        </span>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-[#92998c]">
                                                Your Assigned Store
                                            </p>

                                            <h2 className="mt-1 font-serif text-2xl font-bold text-[#173d25]">
                                                {managerData.storeName}
                                            </h2>
                                        </div>
                                    </div>

                                    <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                                        Store Manager
                                    </span>
                                </motion.div>

                                {/* Store Management Links */}
                                <div className="mb-7 flex flex-wrap justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.push("/dashboard/my-store")
                                        }
                                        className="flex items-center gap-2 rounded-xl bg-[#087d2c] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#075f25]"
                                    >
                                        <Boxes size={17} />
                                        Manage My Store
                                        <ArrowUpRight size={17} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.push(
                                                "/dashboard/manage-orders",
                                            )
                                        }
                                        className="flex items-center gap-2 rounded-xl bg-[#F3B500] px-5 py-3 text-sm font-semibold text-[#173d25] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d9a200]"
                                    >
                                        <ShoppingBag size={17} />
                                        Manage Orders
                                        <ArrowUpRight size={17} />
                                    </button>
                                </div>

                                {/* Manager Overview */}
                                <div className="mb-6">
                                    <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                        Store Overview
                                    </h2>

                                    <p className="mt-2 text-sm text-[#92998c]">
                                        Inventory, order and sales summary for
                                        your assigned store.
                                    </p>
                                </div>

                                {/* Manager Statistics */}
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    {managerStatCards.map((card, index) => {
                                        const Icon = card.icon;

                                        return (
                                            <motion.div
                                                key={card.title}
                                                {...fadeUp}
                                                transition={{
                                                    duration: 0.4,
                                                    delay: index * 0.05,
                                                }}
                                                className="rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <p className="text-sm font-medium text-[#737b70]">
                                                        {card.title}
                                                    </p>

                                                    <span
                                                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${card.bg} ${card.color}`}
                                                    >
                                                        <Icon
                                                            size={22}
                                                            strokeWidth={1.8}
                                                        />
                                                    </span>
                                                </div>

                                                <p className="mt-6 text-3xl font-bold tracking-tight text-[#173d25]">
                                                    {card.value}
                                                </p>

                                                <p className="mt-2 text-xs leading-5 text-[#92998c]">
                                                    {card.description}
                                                </p>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Inventory Summary */}
                                <motion.section
                                    {...fadeUp}
                                    className="mt-8 rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm sm:p-7"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                            <Boxes size={21} />
                                        </span>

                                        <div>
                                            <h2 className="font-serif text-xl font-bold text-[#173d25]">
                                                Inventory Summary
                                            </h2>

                                            <p className="mt-1 text-sm text-[#92998c]">
                                                Current stock condition of your
                                                store products.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-7 grid gap-5 md:grid-cols-3">
                                        <div className="rounded-xl bg-emerald-50 p-5">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-emerald-800">
                                                    Available
                                                </p>
                                                <CheckCircle2
                                                    size={20}
                                                    className="text-emerald-700"
                                                />
                                            </div>

                                            <p className="mt-4 text-3xl font-bold text-emerald-800">
                                                {managerData.availableProducts}
                                            </p>

                                            <p className="mt-1 text-xs text-emerald-700">
                                                Stock above 5 units
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-amber-50 p-5">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-amber-800">
                                                    Low Stock
                                                </p>
                                                <AlertTriangle
                                                    size={20}
                                                    className="text-amber-700"
                                                />
                                            </div>

                                            <p className="mt-4 text-3xl font-bold text-amber-800">
                                                {managerData.lowStockProducts}
                                            </p>

                                            <p className="mt-1 text-xs text-amber-700">
                                                Stock from 1 to 5 units
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-rose-50 p-5">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-rose-800">
                                                    Out of Stock
                                                </p>
                                                <XCircle
                                                    size={20}
                                                    className="text-rose-700"
                                                />
                                            </div>

                                            <p className="mt-4 text-3xl font-bold text-rose-800">
                                                {managerData.outOfStockProducts}
                                            </p>

                                            <p className="mt-1 text-xs text-rose-700">
                                                No available stock
                                            </p>
                                        </div>
                                    </div>
                                </motion.section>

                                {/* Sales Summary */}
                                <motion.section
                                    {...fadeUp}
                                    className="mt-8 rounded-2xl bg-linear-to-br from-[#174F2B] via-[#0B4A20] to-[#063C19] p-7 text-white shadow-lg sm:p-9"
                                >
                                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-[#b9d2a8]">
                                                TOTAL STORE SALES
                                            </p>

                                            <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
                                                ৳
                                                {managerData.totalSales.toLocaleString()}
                                            </h2>

                                            <p className="mt-2 text-sm text-white/70">
                                                Revenue from paid and delivered
                                                orders belonging to your store.
                                            </p>
                                        </div>

                                        <span className="flex size-16 items-center justify-center rounded-2xl bg-white/10 text-[#d5e8c7]">
                                            <TrendingUp size={32} />
                                        </span>
                                    </div>
                                </motion.section>
                            </>
                        ) : null}
                    </section>
                )}

                {/* Customer Dashboard */}
                {role === "USER" && (
                    <>
                        {isLoading ? (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {statCards.map((card) => (
                                    <div
                                        key={card.title}
                                        className="h-40 animate-pulse rounded-2xl border border-[#e8e8d5] bg-white"
                                    />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="mt-8 rounded-2xl border border-red-200 bg-white p-8 text-center">
                                <p className="text-sm text-red-600">{error}</p>

                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-5 rounded-lg bg-[#173d25] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#285637]"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Statistics Cards */}
                                <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    {statCards.map((card, index) => {
                                        const Icon = card.icon;

                                        return (
                                            <motion.div
                                                key={card.title}
                                                {...fadeUp}
                                                transition={{
                                                    duration: 0.4,
                                                    delay: index * 0.07,
                                                }}
                                                className="group rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-medium text-[#737b70]">
                                                        {card.title}
                                                    </p>

                                                    <span
                                                        className={`flex size-12 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                                                    >
                                                        <Icon
                                                            size={22}
                                                            strokeWidth={1.8}
                                                        />
                                                    </span>
                                                </div>

                                                <p className="mt-6 text-3xl font-bold tracking-tight text-[#173d25]">
                                                    {card.value}
                                                </p>

                                                <p className="mt-2 text-xs text-[#92998c]">
                                                    {card.description}
                                                </p>
                                            </motion.div>
                                        );
                                    })}
                                </section>

                                {/* Statistics and Profile */}
                                <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                                    <motion.div
                                        {...fadeUp}
                                        className="rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm sm:p-7 lg:col-span-2"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="flex size-9 items-center justify-center rounded-lg bg-[#e9f0e5] text-[#285637]">
                                                        <ChartNoAxesColumnIncreasing
                                                            size={19}
                                                        />
                                                    </span>

                                                    <h2 className="font-serif text-xl font-bold text-[#173d25]">
                                                        Order Statistics
                                                    </h2>
                                                </div>

                                                <p className="mt-2 text-sm text-[#92998c]">
                                                    Overview of your order
                                                    status
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-[#f3f3e7] px-3 py-1.5 text-xs font-semibold text-[#53745a]">
                                                All Orders
                                            </span>
                                        </div>

                                        <div className="mt-9 space-y-7">
                                            {chartData.map((item) => (
                                                <div key={item.title}>
                                                    <div className="mb-3 flex items-center justify-between">
                                                        <span className="text-sm font-medium text-[#536454]">
                                                            {item.title}
                                                        </span>

                                                        <span className="text-sm font-bold text-[#173d25]">
                                                            {item.value}
                                                        </span>
                                                    </div>

                                                    <div className="h-3 overflow-hidden rounded-full bg-[#f1f1e7]">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                                                            style={{
                                                                width: `${(item.value / chartMax) * 100}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {!stats?.totalOrders && (
                                            <p className="mt-8 rounded-xl bg-[#faf9e9] px-4 py-4 text-center text-xs leading-5 text-[#92998c]">
                                                Your order statistics will
                                                appear here after your first
                                                order.
                                            </p>
                                        )}
                                    </motion.div>

                                    {/* My Profile */}
                                    <motion.div
                                        {...fadeUp}
                                        className="rounded-2xl border border-[#e8e8d5] bg-white p-6 shadow-sm sm:p-7"
                                    >
                                        <div className="flex items-center justify-between">
                                            <h2 className="font-serif text-xl font-bold text-[#173d25]">
                                                My Profile
                                            </h2>

                                            <span className="flex size-9 items-center justify-center rounded-lg bg-[#e9f0e5] text-[#285637]">
                                                <UserRound size={19} />
                                            </span>
                                        </div>

                                        <div className="mt-7 flex flex-col items-center border-b border-[#eeeeDF] pb-6 text-center">
                                            <div className="relative size-20 overflow-hidden rounded-full border-4 border-[#e9f0e5] bg-[#173d25]">
                                                {session.user.image ? (
                                                    <Image
                                                        src={session.user.image}
                                                        alt={
                                                            session.user.name ||
                                                            "Profile"
                                                        }
                                                        fill
                                                        sizes="80px"
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-full items-center justify-center font-serif text-3xl font-bold text-white">
                                                        {session.user.name
                                                            ?.charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                )}
                                            </div>

                                            <h3 className="mt-4 text-lg font-semibold text-[#173d25]">
                                                {session.user.name}
                                            </h3>

                                            <p className="mt-1 break-all text-sm text-[#92998c]">
                                                {session.user.email}
                                            </p>
                                        </div>

                                        <div className="mt-6 space-y-5">
                                            <div className="flex items-start gap-3">
                                                <span className="mt-0.5 text-[#83A66C]">
                                                    <UserRound size={17} />
                                                </span>

                                                <div>
                                                    <p className="text-xs text-[#92998c]">
                                                        Account Type
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-[#173d25]">
                                                        Customer
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <span className="mt-0.5 text-[#83A66C]">
                                                    <Mail size={17} />
                                                </span>

                                                <div className="min-w-0">
                                                    <p className="text-xs text-[#92998c]">
                                                        Email Address
                                                    </p>
                                                    <p className="mt-1 break-all text-sm font-semibold text-[#173d25]">
                                                        {session.user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() =>
                                                router.push("/profile")
                                            }
                                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087d2c] px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#075f25]"
                                        >
                                            View Profile
                                            <ArrowUpRight size={17} />
                                        </button>
                                    </motion.div>
                                </section>

                                {/* Recent Orders */}
                                <motion.section {...fadeUp} className="mt-8">
                                    <div className="mb-5 flex items-center gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#e9f0e5] text-[#285637]">
                                            <ShoppingBag size={20} />
                                        </span>

                                        <div>
                                            <h2 className="font-serif text-2xl font-bold text-[#173d25]">
                                                Recent Orders
                                            </h2>

                                            <p className="mt-1 text-sm text-[#92998c]">
                                                Track your latest purchases
                                            </p>
                                        </div>
                                    </div>

                                    <div className="overflow-hidden rounded-2xl border border-[#e8e8d5] bg-white shadow-sm">
                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-150 text-left text-sm">
                                                <thead className="bg-[#f3f3e7] text-[#536454]">
                                                    <tr>
                                                        <th className="px-5 py-4 font-semibold">
                                                            Order Number
                                                        </th>
                                                        <th className="px-5 py-4 font-semibold">
                                                            Date
                                                        </th>
                                                        <th className="px-5 py-4 font-semibold">
                                                            Amount
                                                        </th>
                                                        <th className="px-5 py-4 font-semibold">
                                                            Status
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-[#eeeeDF]">
                                                    {dashboardData?.recentOrders
                                                        .length ? (
                                                        dashboardData.recentOrders.map(
                                                            (order) => (
                                                                <tr
                                                                    key={
                                                                        order._id
                                                                    }
                                                                    className="transition-colors hover:bg-[#faf9e9]"
                                                                >
                                                                    <td className="px-5 py-4 font-semibold text-[#173d25]">
                                                                        {
                                                                            order.orderNumber
                                                                        }
                                                                    </td>

                                                                    <td className="px-5 py-4 text-[#737b70]">
                                                                        {new Date(
                                                                            order.createdAt,
                                                                        ).toLocaleDateString()}
                                                                    </td>

                                                                    <td className="px-5 py-4 font-semibold text-[#173d25]">
                                                                        ৳
                                                                        {order.totalAmount.toLocaleString()}
                                                                    </td>

                                                                    <td className="px-5 py-4">
                                                                        <span
                                                                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(order.status)}`}
                                                                        >
                                                                            {
                                                                                order.status
                                                                            }
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )
                                                    ) : (
                                                        <tr>
                                                            <td
                                                                colSpan={4}
                                                                className="px-5 py-14 text-center"
                                                            >
                                                                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#f3f3e7] text-[#53745a]">
                                                                    <ShoppingBag
                                                                        size={
                                                                            22
                                                                        }
                                                                    />
                                                                </div>

                                                                <p className="mt-4 font-semibold text-[#173d25]">
                                                                    You have no
                                                                    orders yet.
                                                                </p>

                                                                <p className="mt-2 text-xs text-[#92998c]">
                                                                    Your recent
                                                                    orders will
                                                                    appear here.
                                                                </p>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </motion.section>
                            </>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}

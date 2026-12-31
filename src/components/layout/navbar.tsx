"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Leaf,
    Menu,
    X,
    ShoppingCart,
    UserRound,
    LogOut,
    LayoutDashboard,
    ChevronDown,
    ClipboardList,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { useCart } from "@/providers/CartProvider";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
];

const linkClass =
    "inline-block origin-center text-[15px] font-normal text-black transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.08] hover:text-[#0B4A20]";

export default function Navbar() {
    const router = useRouter();
    const profileRef = useRef<HTMLDivElement>(null);

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [imageError, setImageError] = useState(false);

    const reduceMotion = useReducedMotion();

    const { data: session, isPending } = useSession();
    const { totalItems } = useCart();

    const user = session?.user;
    console.log("User session data:", user); // Debugging line to check user session data
    // Guests and Customers can use the cart.
    const isCustomer = !user || user.accountRole === "USER";

    const dashboardLabel =
        user?.accountRole === "ADMIN"
            ? "Admin Dashboard"
            : user?.accountRole === "STORE_MANAGER"
              ? "Store Manager Dashboard"
              : "My Dashboard";

    useEffect(() => {
        if (!isProfileOpen) return;

        const handleOutsideClick = (event: PointerEvent) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target as Node)
            ) {
                setIsProfileOpen(false);
            }
        };

        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscapeKey);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscapeKey);
        };
    }, [isProfileOpen]);

    const menuVariants = {
        hidden: {
            opacity: 0,
            y: reduceMotion ? 0 : -12,
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: reduceMotion ? 0 : 0.35,
                ease: "easeOut" as const,
                staggerChildren: reduceMotion ? 0 : 0.07,
            },
        },
        exit: {
            opacity: 0,
            y: reduceMotion ? 0 : -8,
            transition: {
                duration: reduceMotion ? 0 : 0.2,
                ease: "easeIn" as const,
            },
        },
    };

    const itemVariants = {
        hidden: {
            opacity: 0,
            y: reduceMotion ? 0 : 8,
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: reduceMotion ? 0 : 0.3,
            },
        },
    };

    const handleSignOut = async () => {
        try {
            const { error } = await signOut();

            if (error) {
                toast.error("Logout failed. Please try again.");
                return;
            }

            setIsProfileOpen(false);
            setIsMenuOpen(false);

            toast.success("Logged out successfully!");

            router.push("/login");
            router.refresh();
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    const handleImageError = () => {
        setImageError(true);
    };

    const closeMenus = () => {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
    };

    return (
        <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: reduceMotion ? 0 : 0.6,
                ease: "easeOut",
            }}
            className="sticky top-0 z-50 w-full border-b border-[#e7e9df]/80 bg-[#fbfaf6]/85 shadow-[0_2px_15px_rgba(39,65,38,0.04)] backdrop-blur-xl"
        >
            <nav
                className="mx-auto flex h-19 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
                aria-label="Main navigation"
            >
                {/* Brand */}
                <Link
                    href="/"
                    className="flex shrink-0 items-center gap-2.5"
                    aria-label="GreenBasket home"
                >
                    <motion.span
                        whileHover={
                            reduceMotion
                                ? undefined
                                : { scale: 1.08, rotate: -5 }
                        }
                        transition={{ duration: 0.3 }}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-[#0B4A20] to-[#83A66C] text-white shadow-sm"
                    >
                        <Leaf size={28} strokeWidth={2} />
                    </motion.span>

                    <span className="bg-linear-to-r from-[#0B4A20] to-[#83A66C] bg-clip-text font-serif text-[25px] font-bold tracking-tight text-transparent">
                        GreenBasket
                        <span className="text-[#83a66c]">.</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-9 md:flex">
                    {navLinks.map((link) => (
                        <motion.div
                            key={link.href}
                            whileHover={reduceMotion ? undefined : { y: -2 }}
                            transition={{ duration: 0.25 }}
                        >
                            <Link href={link.href} className={linkClass}>
                                {link.name}
                            </Link>
                        </motion.div>
                    ))}

                    {user && (
                        <motion.div
                            whileHover={reduceMotion ? undefined : { y: -2 }}
                            transition={{ duration: 0.25 }}
                        >
                            <Link href="/dashboard" className={linkClass}>
                                Dashboard
                            </Link>
                        </motion.div>
                    )}
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-5 md:flex">
                    {isCustomer && (
                        <Link
                            href="/cart"
                            aria-label={`Shopping cart with ${totalItems} items`}
                            className="relative flex items-center justify-center text-[#315b35] transition-colors hover:text-[#0B4A20]"
                        >
                            <ShoppingCart size={23} />

                            {totalItems > 0 && (
                                <span className="absolute -right-2.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B4A20] px-1 text-[11px] font-semibold text-white">
                                    {totalItems > 99 ? "99+" : totalItems}
                                </span>
                            )}
                        </Link>
                    )}

                    {isPending ? (
                        <div className="h-9 w-24 animate-pulse rounded-lg bg-[#e7e9df]" />
                    ) : user ? (
                        <div ref={profileRef} className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsProfileOpen(!isProfileOpen)
                                }
                                className="flex items-center gap-2 rounded-full border border-[#e7e9df] bg-white px-2 py-1.5 transition-colors hover:bg-[#edf2e9]"
                                aria-expanded={isProfileOpen}
                                aria-label="Open profile menu"
                                aria-haspopup="true"
                            >
                                {user.image && !imageError ? (
                                    <Image
                                        src={user.image}
                                        alt={user.name}
                                        width={32}
                                        height={32}
                                        unoptimized
                                        onError={handleImageError}
                                        className="h-8 w-8 rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                        <UserRound size={18} />
                                    </span>
                                )}

                                <span className="max-w-28 truncate text-sm font-medium text-[#315b35]">
                                    {user.name}
                                </span>

                                <ChevronDown
                                    size={16}
                                    className={`transition-transform ${
                                        isProfileOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 8 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-xl border border-[#e7e9df] bg-white p-2 shadow-lg"
                                    >
                                        <div className="border-b border-[#e7e9df] px-3 py-3">
                                            <p className="truncate text-sm font-semibold text-[#123c25]">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-xs text-[#626b5e]">
                                                {user.email}
                                            </p>
                                        </div>

                                        <Link
                                            href="/dashboard"
                                            onClick={closeMenus}
                                            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[#315b35] transition-colors hover:bg-[#edf2e9]"
                                        >
                                            <LayoutDashboard size={17} />
                                            {dashboardLabel}
                                        </Link>

                                        {user.accountRole === "USER" && (
                                            <>
                                                <Link
                                                    href="/orders"
                                                    onClick={closeMenus}
                                                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[#315b35] transition-colors hover:bg-[#edf2e9]"
                                                >
                                                    <ClipboardList size={17} />
                                                    My Orders
                                                </Link>

                                                <Link
                                                    href="/cart"
                                                    onClick={closeMenus}
                                                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-[#315b35] transition-colors hover:bg-[#edf2e9]"
                                                >
                                                    <span className="flex items-center gap-2">
                                                        <ShoppingCart size={17} />
                                                        My Cart
                                                    </span>

                                                    {totalItems > 0 && (
                                                        <span className="rounded-full bg-[#e8f2cf] px-2 py-0.5 text-xs font-semibold text-[#0B4A20]">
                                                            {totalItems}
                                                        </span>
                                                    )}
                                                </Link>
                                            </>
                                        )}

                                        <Link
                                            href="/profile"
                                            onClick={closeMenus}
                                            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[#315b35] transition-colors hover:bg-[#edf2e9]"
                                        >
                                            <UserRound size={17} />
                                            My Profile
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={handleSignOut}
                                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            <LogOut size={17} />
                                            Logout
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <>
                            <Link href="/login" className={linkClass}>
                                Login
                            </Link>

                            <Link href="/register" className={linkClass}>
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <motion.button
                    type="button"
                    whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#315b35] transition-colors duration-300 hover:bg-[#edf2e9] md:hidden"
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={isMenuOpen ? "close" : "menu"}
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, rotate: -90, scale: 0.8 }
                            }
                            animate={{ opacity: 1, rotate: 0, scale: 1 }}
                            exit={
                                reduceMotion
                                    ? undefined
                                    : { opacity: 0, rotate: 90, scale: 0.8 }
                            }
                            transition={{ duration: 0.2 }}
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </motion.span>
                    </AnimatePresence>
                </motion.button>
            </nav>

            {/* Mobile Navigation */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        variants={menuVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="overflow-hidden border-t border-[#e7e9df] bg-[#fbfaf6]/95 px-5 py-5 backdrop-blur-xl md:hidden"
                    >
                        <div className="mx-auto flex max-w-7xl flex-col gap-4">
                            {navLinks.map((link) => (
                                <motion.div
                                    key={link.href}
                                    variants={itemVariants}
                                >
                                    <Link
                                        href={link.href}
                                        onClick={closeMenus}
                                        className={linkClass}
                                    >
                                        {link.name}
                                    </Link>
                                </motion.div>
                            ))}

                            {isPending ? (
                                <div className="h-9 animate-pulse rounded-lg bg-[#e7e9df]" />
                            ) : user ? (
                                <>
                                    <motion.div
                                        variants={itemVariants}
                                        className="flex items-center gap-3 border-t border-[#e7e9df] pt-4"
                                    >
                                        {user.image && !imageError ? (
                                            <Image
                                                src={user.image}
                                                alt={user.name}
                                                width={40}
                                                height={40}
                                                unoptimized
                                                onError={handleImageError}
                                                className="h-10 w-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                                <UserRound size={20} />
                                            </span>
                                        )}

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-[#123c25]">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-xs text-[#626b5e]">
                                                {user.email}
                                            </p>
                                        </div>
                                    </motion.div>

                                    <motion.div variants={itemVariants}>
                                        <Link
                                            href="/dashboard"
                                            onClick={closeMenus}
                                            className="flex items-center gap-2 text-[15px] text-[#315b35]"
                                        >
                                            <LayoutDashboard size={18} />
                                            {dashboardLabel}
                                        </Link>
                                    </motion.div>

                                    {user.accountRole === "USER" && (
                                        <>
                                            <motion.div variants={itemVariants}>
                                                <Link
                                                    href="/orders"
                                                    onClick={closeMenus}
                                                    className="flex items-center gap-2 text-[15px] text-[#315b35]"
                                                >
                                                    <ClipboardList size={18} />
                                                    My Orders
                                                </Link>
                                            </motion.div>

                                            <motion.div variants={itemVariants}>
                                                <Link
                                                    href="/cart"
                                                    onClick={closeMenus}
                                                    className="flex items-center gap-2 text-[15px] text-[#315b35]"
                                                >
                                                    <ShoppingCart size={18} />
                                                    My Cart ({totalItems})
                                                </Link>
                                            </motion.div>
                                        </>
                                    )}

                                    <motion.div variants={itemVariants}>
                                        <Link
                                            href="/profile"
                                            onClick={closeMenus}
                                            className="flex items-center gap-2 text-[15px] text-[#315b35]"
                                        >
                                            <UserRound size={18} />
                                            My Profile
                                        </Link>
                                    </motion.div>

                                    <motion.div variants={itemVariants}>
                                        <button
                                            type="button"
                                            onClick={handleSignOut}
                                            className="flex items-center gap-2 text-[15px] text-red-600"
                                        >
                                            <LogOut size={18} />
                                            Logout
                                        </button>
                                    </motion.div>
                                </>
                            ) : (
                                <motion.div
                                    variants={itemVariants}
                                    className="mt-3 flex gap-3 border-t border-[#e7e9df] pt-4"
                                >
                                    <Link
                                        href="/login"
                                        onClick={closeMenus}
                                        className={`flex-1 text-center ${linkClass}`}
                                    >
                                        Login
                                    </Link>

                                    <Link
                                        href="/register"
                                        onClick={closeMenus}
                                        className={`flex-1 text-center ${linkClass}`}
                                    >
                                        Register
                                    </Link>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
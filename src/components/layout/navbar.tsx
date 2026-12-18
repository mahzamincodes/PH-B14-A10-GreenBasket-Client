
"use client";

import Link from "next/link";
import { useState } from "react";
import { Leaf, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
];

const linkClass =
    "inline-block origin-center text-[15px] font-normal text-black transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.08] hover:text-[#0B4A20]";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const reduceMotion = useReducedMotion();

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
                        whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -5 }}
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
                </div>

                {/* Desktop Auth Actions */}
                <div className="hidden items-center gap-3 md:flex">
                    <motion.div
                        whileHover={reduceMotion ? undefined : { y: -2 }}
                        transition={{ duration: 0.25 }}
                    >
                        <Link href="/login" className={linkClass}>
                            Login
                        </Link>
                    </motion.div>

                    <motion.div
                        whileHover={reduceMotion ? undefined : { y: -2 }}
                        transition={{ duration: 0.25 }}
                    >
                        <Link href="/register" className={linkClass}>
                            Register
                        </Link>
                    </motion.div>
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
                                        onClick={() => setIsMenuOpen(false)}
                                        className={linkClass}
                                    >
                                        {link.name}
                                    </Link>
                                </motion.div>
                            ))}

                            <motion.div
                                variants={itemVariants}
                                className="mt-3 flex gap-3 border-t border-[#e7e9df] pt-4"
                            >
                                <Link
                                    href="/login"
                                    onClick={() => setIsMenuOpen(false)}
                                    className={`flex-1 text-center ${linkClass}`}
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    onClick={() => setIsMenuOpen(false)}
                                    className={`flex-1 text-center ${linkClass}`}
                                >
                                    Register
                                </Link>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}

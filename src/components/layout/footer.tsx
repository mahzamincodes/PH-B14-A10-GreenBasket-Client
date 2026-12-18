
"use client";

import Image from "next/image";
import Link from "next/link";
import {
    ArrowUpRight,
    Leaf,
} from "lucide-react";
import {
    motion,
    useReducedMotion,
} from "motion/react";

const quickLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Categories", href: "/categories" },
    { name: "Featured Products", href: "/#featured-products" },
    { name: "Special Offers", href: "/#special-offers" },
];

const exploreLinks = [
    { name: "AI Shopping Assistant", href: "/ai-assistant" },
    { name: "My Account", href: "/dashboard" },
];

const socialLinks = [
    {
        name: "Facebook",
        href: "https://www.facebook.com/rimon.khan.512539/",
    },
    {
        name: "Instagram",
        href: "https://www.instagram.com/rimonnnnnnnnn/",
    },
    {
        name: "X",
        href: "https://x.com/Rimonnnnnnnnn",
    },
];

const columnVariants = {
    hidden: {
        opacity: 0,
        y: 24,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: "easeOut" as const,
        },
    },
};

export default function Footer() {
    const reduceMotion = useReducedMotion();

    const entranceVariants = reduceMotion
        ? {
              hidden: { opacity: 1, y: 0 },
              visible: { opacity: 1, y: 0 },
          }
        : columnVariants;

    return (
        <footer className="relative isolate mt-auto overflow-hidden bg-[#0b4a20] text-white">

            {/* Background Gradient */}
            <div className="pointer-events-none absolute inset-0 z-0 bg-linear-to-br from-[#174F2B] via-[#0B4A20] to-[#063C19]" />

            {/* Decorative Leaves */}
            <Image
                src="/images/footer-leaves.png"
                alt=""
                fill
                priority
                sizes="100vw"
                className="pointer-events-none z-0 object-cover object-center"
            />

            {/* Footer Content */}
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: reduceMotion ? 0 : 0.15,
                            },
                        },
                    }}
                    className="grid grid-cols-1 gap-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr_0.8fr] lg:gap-10 lg:py-12"
                >

                    {/* Brand */}
                    <motion.div
                        variants={entranceVariants}
                        className="max-w-xs"
                    >
                        <Link
                            href="/"
                            className="mb-3 inline-flex items-center gap-2.5"
                            aria-label="GreenBasket home"
                        >
                            <motion.span
                                whileHover={
                                    reduceMotion
                                        ? undefined
                                        : { scale: 1.08, rotate: -5 }
                                }
                                transition={{ duration: 0.3 }}
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#315b35] shadow-sm"
                            >
                                <Leaf size={28} strokeWidth={2} />
                            </motion.span>

                            <span className="font-serif text-[25px] font-bold tracking-tight text-white">
                                GreenBasket
                                <span className="text-[#83a66c]">.</span>
                            </span>
                        </Link>

                        <p className="text-sm leading-6 text-white/80">
                            Fresh choices. Happier homes. Discover quality
                            groceries and everyday essentials for a healthier
                            lifestyle.
                        </p>
                    </motion.div>

                    {/* Quick Links */}
                    <motion.div variants={entranceVariants}>
                        <h3 className="mb-4 font-serif text-base font-semibold">
                            Quick Links
                        </h3>

                        <ul className="space-y-2">
                            {quickLinks.map((link) => (
                                <motion.li
                                    key={link.href}
                                    whileHover={
                                        reduceMotion ? undefined : { x: 5 }
                                    }
                                    transition={{ duration: 0.25 }}
                                >
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-1 text-sm text-white/80 transition-colors duration-300 hover:text-[#c5e3a5]"
                                    >
                                        {link.name}

                                        <ArrowUpRight
                                            size={12}
                                            className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                        />
                                    </Link>
                                </motion.li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Explore GreenBasket */}
                    <motion.div variants={entranceVariants}>
                        <h3 className="mb-4 font-serif text-base font-semibold">
                            Explore GreenBasket
                        </h3>

                        <ul className="space-y-2">
                            {exploreLinks.map((link) => (
                                <motion.li
                                    key={link.href}
                                    whileHover={
                                        reduceMotion ? undefined : { x: 5 }
                                    }
                                    transition={{ duration: 0.25 }}
                                >
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-1 text-sm text-white/80 transition-colors duration-300 hover:text-[#c5e3a5]"
                                    >
                                        {link.name}

                                        <ArrowUpRight
                                            size={12}
                                            className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                        />
                                    </Link>
                                </motion.li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Stay Connected */}
                    <motion.div variants={entranceVariants}>
                        <h3 className="mb-4 font-serif text-base font-semibold">
                            Stay Connected
                        </h3>

                        <p className="mb-4 text-sm leading-6 text-white/80">
                            Follow along for fresh updates and more.
                        </p>

                        <div className="flex items-center gap-2.5">
                            {socialLinks.map((social) => (
                                <motion.div
                                    key={social.name}
                                    whileHover={
                                        reduceMotion
                                            ? undefined
                                            : { scale: 1.12, y: -3 }
                                    }
                                    whileTap={
                                        reduceMotion
                                            ? undefined
                                            : { scale: 0.95 }
                                    }
                                    transition={{ duration: 0.25 }}
                                >
                                    <Link
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Follow on ${social.name}`}
                                        title={social.name}
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0b4a20] transition-colors duration-300 hover:bg-[#c5e3a5]"
                                    >
                                        {social.name === "Facebook" && (
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            >
                                                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.2V13H10v8h3.5Z" />
                                            </svg>
                                        )}

                                        {social.name === "Instagram" && (
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            >
                                                <rect
                                                    x="3"
                                                    y="3"
                                                    width="18"
                                                    height="18"
                                                    rx="5"
                                                />
                                                <circle cx="12" cy="12" r="4" />
                                                <circle
                                                    cx="17.5"
                                                    cy="6.5"
                                                    r="1"
                                                    fill="currentColor"
                                                    stroke="none"
                                                />
                                            </svg>
                                        )}

                                        {social.name === "X" && (
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            >
                                                <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.38L5.6 22H2.47l7.25-8.3L1.9 2h6.4l4.43 6.75L18.9 2Zm-1.1 18h1.73L7.37 3.9H5.5L17.8 20Z" />
                                            </svg>
                                        )}
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>

                {/* Copyright */}
                <motion.div
                    initial={
                        reduceMotion ? false : { opacity: 0, y: 12 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                        duration: reduceMotion ? 0 : 0.5,
                        delay: reduceMotion ? 0 : 0.2,
                    }}
                    className="border-t border-white/20 py-5"
                >
                    <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
                        <p className="text-[.9rem] text-white/75">
                            © 2026 GreenBasket. All rights reserved.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-3 text-[.9rem] text-white/75">
                            <p className="transition-colors duration-300 hover:text-[#c5e3a5]">
                                Privacy Policy
                            </p>

                            <span className="text-white/40">|</span>

                            <p className="transition-colors duration-300 hover:text-[#c5e3a5]">
                                Terms &amp; Conditions
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </footer>
    );
}


"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";

const buttonBase =
    "group inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-7 py-4 text-sm font-semibold transition-all duration-300 hover:-translate-y-1";

export default function SpecialOffers() {
    return (
        <section className="bg-[#faf9e9] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">

                {/* Section Heading */}
                <div className="mb-10 text-center">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#087d2c]">
                        <Tag size={16} />
                        Special Offers
                    </div>

                    <h2 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl lg:text-5xl">
                        Fresh Deals, Better Savings
                    </h2>

                    <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#626b5e] sm:text-base">
                        Discover exclusive grocery deals and enjoy more
                        savings on your everyday essentials.
                    </p>
                </div>

                {/* Promotional Banner */}
                <div className="relative isolate flex min-h-52 items-center overflow-hidden rounded-2xl bg-[#123c25] px-6 py-8 sm:px-10 lg:min-h-56 lg:px-14">

                    {/* Background Image */}
                    <Image
                        src="/images/special-offers-banner.webp"
                        alt="Fresh seasonal vegetables and fruits"
                        fill
                        unoptimized
                        sizes="(max-width: 1280px) 100vw, 1280px"
                        className="absolute inset-0 -z-20 object-cover object-center"
                    />

                    {/* Dark Overlay */}
                    <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#123c25] via-[#123c25]/90 to-[#123c25]/20" />

                    {/* Offer Content */}
                    <div className="relative z-10 max-w-xl">
                        <h3 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                            Get{" "}
                            <span className="inline-block animate-[offer-float_2.5s_ease-in-out_infinite] text-[#ffc20e]">
                                30% OFF
                            </span>
                            <br />
                            on Fresh Produce
                        </h3>

                        <p className="mt-3 text-sm text-white sm:text-base">
                            Limited time offer on seasonal harvests
                        </p>

                        {/* Shop Now Button */}
                        <Link
                            href="/shop?discount=30"
                            className={`${buttonBase} mt-5 bg-[#ffc20e] text-[#172515] shadow-lg shadow-yellow-900/10 hover:bg-[#ffc20e] hover:text-[#172515]`}
                        >
                            Shop Now

                            <ArrowRight
                                size={19}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Floating Animation */}
            <style jsx>{`
                @keyframes offer-float {
                    0%, 100% {
                        transform: translateY(0);
                    }

                    50% {
                        transform: translateY(-5px);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    span {
                        animation: none !important;
                    }
                }
            `}</style>
        </section>
    );
}

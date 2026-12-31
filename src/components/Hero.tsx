
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    motion,
    AnimatePresence,
    useReducedMotion,
} from "motion/react";
import {
    Leaf,
    ShieldCheck,
    Truck,
    Star,
    Recycle,
    Smile,
    ArrowRight,
} from "lucide-react";

const slides = [
    {
        badge: "Good for You. Good for Nature.",
        titleStart: "Fresh From",
        titleHighlight: "Nature,",
        titleEnd: "Delivered to You",
        description:
            "Discover 100% organic groceries, farm-fresh produce, and wholesome essentials for a healthier, happier you.",
        image:
            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1100&q=90",
        imageAlt: "Fresh vegetables and organic groceries",
        natural: "100% Natural",
        naturalDescription: "No chemicals. No compromise.",
        delivery: "Same Day Delivery",
        deliveryDescription: "Freshness, delivered fast.",
        rating: "4.9/5",
        reviews: "12K Reviews",
    },
    {
        badge: "Everything You Need, All in One Place.",
        titleStart: "Your Daily",
        titleHighlight: "Needs,",
        titleEnd: "All in One Place",
        description:
            "From fresh fruits and vegetables to dairy, bakery, and everyday pantry essentials, find everything your family needs in one convenient place.",
        image:
            "https://images.unsplash.com/photo-1670684684445-a4504dca0bbc?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMTA3fDA%3D",
        imageAlt: "A variety of grocery products and everyday essentials",
        natural: "Wide Variety",
        naturalDescription: "Everyday essentials for everyone.",
        delivery: "Easy Grocery Shopping",
        deliveryDescription: "Your favorites, just a click away.",
        rating: "4.9/5",
        reviews: "12K Reviews",
    },
    {
        badge: "Freshness in Every Bite.",
        titleStart: "A World of",
        titleHighlight: "Fresh",
        titleEnd: "Fruits",
        description:
            "Explore a colorful selection of fresh, juicy fruits packed with natural goodness. Bring home the taste of freshness and make every day a little healthier.",
        image:
            "https://images2.minutemediacdn.com/image/upload/c_crop,x_0,y_854,w_8192,h_4608/c_fill,w_1440,ar_1440:810,f_auto,q_auto,g_auto/images/GettyImages/mmsport/mentalfloss/01jgyntmg3znahfh2mb4.jpg",
        imageAlt: "Fresh fruits arranged in a grocery store",
        natural: "Fresh & Natural",
        naturalDescription: "Nature's goodness in every bite.",
        delivery: "Fresh Fruits",
        deliveryDescription: "Picked for your everyday health.",
        rating: "4.9/5",
        reviews: "12K Reviews",
    },
];

const features = [
    {
        icon: Leaf,
        title: "100% Organic",
        description: "Certified & natural produce",
    },
    {
        icon: ShieldCheck,
        title: "Secure Payments",
        description: "Safe & encrypted checkout",
    },
    {
        icon: Recycle,
        title: "Sustainable Packaging",
        description: "Eco-friendly & recyclable",
    },
    {
        icon: Smile,
        title: "Happy Customers",
        description: "Trusted by thousands",
    },
];

const buttonBase =
    "group inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-7 py-4 text-sm font-semibold transition-all duration-300 hover:-translate-y-1";

export default function Hero() {
    const [activeSlide, setActiveSlide] = useState(0);
    const reduceMotion = useReducedMotion();

    const currentSlide = slides[activeSlide];

    useEffect(() => {
        if (reduceMotion) return;

        const interval = setInterval(() => {
            setActiveSlide((previous) => (previous + 1) % slides.length);
        }, 6000);

        return () => clearInterval(interval);
    }, [reduceMotion]);

    const floatingAnimation = (delay: number) =>
        reduceMotion
            ? {}
            : {
                  y: [0, -12, 0, 12, 0],
                  transition: {
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut" as const,
                      delay,
                  },
              };

    return (
        <section className="relative isolate overflow-hidden bg-[#faf9e9]">
            {/* Background Decoration */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#dcebb5]/50 blur-[100px]" />
                <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-[#d8e9a8]/40 blur-[110px]" />
                <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#f3e8b5]/40 blur-[100px]" />
            </div>

            {/* Hero Main Area */}
            <div className="relative mx-auto grid min-h-162.5 max-w-7xl items-center gap-8 px-5 pb-28 pt-16 sm:px-8 lg:grid-cols-2 lg:gap-6 lg:px-10 lg:pb-32 lg:pt-12">
                {/* Left Content */}
                <div className="relative z-20 flex flex-col items-start">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`content-${activeSlide}`}
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, y: 18 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                                reduceMotion
                                    ? undefined
                                    : { opacity: 0, y: -12 }
                            }
                            transition={{ duration: 0.55 }}
                            className="w-full"
                        >
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#155b27]">
                                <Leaf size={17} />
                                {currentSlide.badge}
                            </div>

                            <h1 className="max-w-2xl font-serif text-4xl leading-tight font-bold tracking-tight text-[#123c25] sm:text-5xl lg:text-6xl">
                                {currentSlide.titleStart}{" "}
                                <span className="text-[#168332]">
                                    {currentSlide.titleHighlight}
                                </span>
                                <br />
                                {currentSlide.titleEnd}
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-8 text-[#424a42] sm:text-lg">
                                {currentSlide.description}
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-4">
                                <Link
                                    href="/shop"
                                    className={`${buttonBase} bg-[#087d2c] text-white shadow-lg shadow-green-900/10 hover:bg-[#075f25] hover:shadow-xl`}
                                >
                                    Shop Now
                                    <ArrowRight
                                        size={19}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>

                                <Link
                                    href="/#featured-products"
                                    className={`${buttonBase} bg-[#ffc20e] text-[#172515] shadow-lg shadow-yellow-900/10 hover:bg-[#f3b500]`}
                                >
                                    Explore Products
                                    <ArrowRight
                                        size={19}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Right Product Image */}
                <div className="relative flex min-h-95 items-center justify-center sm:min-h-120 lg:min-h-137.5">
                    <div className="absolute inset-8 rounded-full bg-[#d9e9ad]/60 blur-[85px]" />

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`image-${activeSlide}`}
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, scale: 0.96 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            exit={
                                reduceMotion
                                    ? undefined
                                    : { opacity: 0, scale: 1.02 }
                            }
                            transition={{
                                duration: 0.8,
                                ease: "easeInOut",
                            }}
                            className="relative z-10 h-87.5 w-full sm:h-117.5 lg:h-135"
                            style={{
                                backgroundImage: `url("${currentSlide.image}")`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                borderRadius: "48% 48% 35% 35%",
                                maskImage:
                                    "radial-gradient(ellipse at center, black 48%, transparent 77%)",
                                WebkitMaskImage:
                                    "radial-gradient(ellipse at center, black 48%, transparent 77%)",
                            }}
                            role="img"
                            aria-label={currentSlide.imageAlt}
                        />
                    </AnimatePresence>

                    {/* Natural Floating Card */}
                    <motion.div
                        animate={floatingAnimation(0)}
                        className="absolute left-0 top-5 z-20 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-xl shadow-green-950/10 backdrop-blur-md sm:left-2 sm:top-5 sm:p-4"
                    >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f3d5] text-[#087d2c]">
                            <ShieldCheck size={29} />
                        </span>

                        <div>
                            <p className="text-base font-bold text-[#143c22]">
                                {currentSlide.natural}
                            </p>
                            <p className="text-sm leading-6 text-gray-600">
                                {currentSlide.naturalDescription}
                            </p>
                        </div>
                    </motion.div>

                    {/* Rating Floating Card */}
                    <motion.div
                        animate={floatingAnimation(1.4)}
                        className="absolute right-0 top-[42%] z-20 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-xl shadow-green-950/10 backdrop-blur-md sm:-right-1 sm:p-4"
                    >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff3d1] text-[#f5b400]">
                            <Star size={29} fill="currentColor" />
                        </span>

                        <div>
                            <p className="text-base font-bold text-[#172515]">
                                {currentSlide.rating}
                            </p>
                            <p className="text-sm leading-6 text-gray-600">
                                {currentSlide.reviews}
                            </p>
                        </div>
                    </motion.div>

                    {/* Delivery Floating Card */}
                    <motion.div
                        animate={floatingAnimation(2.7)}
                        className="absolute bottom-3 left-0 z-20 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-xl shadow-green-950/10 backdrop-blur-md sm:bottom-7 sm:-left-5 sm:p-4"
                    >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff3d1] text-[#d99b00]">
                            <Truck size={29} />
                        </span>

                        <div>
                            <p className="text-base font-bold text-[#143c22]">
                                {currentSlide.delivery}
                            </p>
                            <p className="text-sm leading-6 text-gray-600">
                                {currentSlide.deliveryDescription}
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Slide Indicators */}
                <div className="absolute bottom-12 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 lg:bottom-8">
                    {slides.map((slide, index) => (
                        <button
                            key={slide.badge}
                            type="button"
                            onClick={() => setActiveSlide(index)}
                            aria-label={`Go to slide ${index + 1}`}
                            aria-current={
                                activeSlide === index ? "true" : undefined
                            }
                            className={`h-2.5 rounded-full transition-all duration-500 ${
                                activeSlide === index
                                    ? "w-9 bg-[#087d2c]"
                                    : "w-2.5 bg-[#a9b99a] hover:bg-[#54865b]"
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Fixed Trust Bar */}
            <div className="relative z-30 mx-auto -mt-5 max-w-7xl px-5 pb-7 sm:px-8 lg:-mt-20 lg:px-10 lg:pb-9">
                <div className="grid grid-cols-1 gap-5 rounded-3xl bg-white/95 px-6 py-6 shadow-[0_12px_40px_rgba(39,65,38,0.12)] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-4 lg:py-7">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.title}
                                className={`flex items-center gap-3 lg:justify-center lg:px-4 ${
                                    index !== 0
                                        ? "lg:border-l lg:border-[#e6e9df]"
                                        : ""
                                }`}
                            >
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf5d9] text-[#087d2c]">
                                    <Icon size={29} strokeWidth={1.9} />
                                </span>

                                <div>
                                    <h3 className="text-base font-bold leading-6 text-[#202820]">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-600">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

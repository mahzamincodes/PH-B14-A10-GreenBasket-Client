
"use client";

import {
    ShoppingBasket,
    CreditCard,
    Truck,
    Leaf,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const steps = [
    {
        icon: ShoppingBasket,
        title: "Choose Your Groceries",
        description:
            "Explore our collection of fresh groceries and select your favorite products for your everyday needs.",
    },
    {
        icon: CreditCard,
        title: "Place Your Order",
        description:
            "Add your selected products to the cart and complete your purchase through our secure checkout.",
    },
    {
        icon: Truck,
        title: "Get It Delivered",
        description:
            "Sit back and relax while we deliver your fresh groceries conveniently right to your doorstep.",
    },
];

export default function HowGreenBasketWorks() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="bg-[#faf9e9] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">

                {/* Section Heading */}
                <motion.div
                    initial={
                        shouldReduceMotion
                            ? false
                            : { opacity: 0, y: 25 }
                    }
                    whileInView={{
                        opacity: 1,
                        y: 0,
                    }}
                    viewport={{
                        once: true,
                        amount: 0.3,
                    }}
                    transition={{ duration: 0.6 }}
                    className="mb-12 text-center"
                >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-sm font-semibold text-[#087d2c]">
                        <Leaf size={16} />
                        Simple & Convenient
                    </div>

                    <h2 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl lg:text-5xl">
                        How GreenBasket Works?
                    </h2>

                    <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#626b5e] sm:text-base">
                        Fresh groceries are just a few simple steps away.
                        Enjoy a smooth and convenient shopping experience
                        with GreenBasket.
                    </p>
                </motion.div>

                {/* Steps Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.title}
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : {
                                              opacity: 0,
                                              y: 25,
                                          }
                                }
                                whileInView={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                viewport={{
                                    once: true,
                                    amount: 0.2,
                                }}
                                transition={{
                                    duration: 0.5,
                                    delay: shouldReduceMotion
                                        ? 0
                                        : index * 0.1,
                                }}
                                whileHover={
                                    shouldReduceMotion
                                        ? undefined
                                        : { y: -6 }
                                }
                                className="group rounded-2xl border border-[#e8ebd9] bg-white p-6 text-center shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-7"
                            >
                                {/* Icon */}
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#e8f2cf] text-[#087d2c] transition-colors duration-300 group-hover:bg-[#087d2c] group-hover:text-white">
                                    <Icon size={30} strokeWidth={1.8} />
                                </div>

                                {/* Step Number */}
                                <p className="mt-4 text-xs font-bold tracking-widest text-[#087d2c]">
                                    STEP 0{index + 1}
                                </p>

                                {/* Title */}
                                <h3 className="mt-2 text-lg font-bold text-[#123c25]">
                                    {step.title}
                                </h3>

                                {/* Description */}
                                <p className="mt-3 text-sm leading-7 text-[#626b5e]">
                                    {step.description}
                                </p>
                            </motion.div>
                        );
                    })}

                </div>
            </div>
        </section>
    );
}

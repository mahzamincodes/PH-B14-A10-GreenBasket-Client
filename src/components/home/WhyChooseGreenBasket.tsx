
"use client";

import {
    Leaf,
    BadgeDollarSign,
    Truck,
    ShieldCheck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const benefits = [
    {
        icon: Leaf,
        title: "Fresh & Quality Products",
        description:
            "Enjoy fresh, carefully selected products that bring quality and goodness to your everyday meals.",
    },
    {
        icon: BadgeDollarSign,
        title: "Affordable Prices",
        description:
            "Get the best value for your money with quality groceries at prices that fit your budget.",
    },
    {
        icon: Truck,
        title: "Fast Home Delivery",
        description:
            "Get your everyday grocery essentials delivered conveniently right to your doorstep.",
    },
    {
        icon: ShieldCheck,
        title: "Secure Payment System",
        description:
            "Shop with confidence through a safe and reliable payment experience.",
    },
];

export default function WhyChooseGreenBasket() {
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
                        Why GreenBasket
                    </div>

                    <h2 className="font-serif text-3xl font-bold text-[#123c25] sm:text-4xl lg:text-5xl">
                        Why Choose GreenBasket?
                    </h2>

                    <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#626b5e] sm:text-base">
                        Your trusted partner for fresh, quality groceries
                        and a better shopping experience.
                    </p>
                </motion.div>

                {/* Benefits Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {benefits.map((benefit, index) => {
                        const Icon = benefit.icon;

                        return (
                            <motion.div
                                key={benefit.title}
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

                                {/* Title */}
                                <h3 className="mt-5 text-lg font-bold text-[#123c25]">
                                    {benefit.title}
                                </h3>

                                {/* Description */}
                                <p className="mt-3 text-sm leading-7 text-[#626b5e]">
                                    {benefit.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

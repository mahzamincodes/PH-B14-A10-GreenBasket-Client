
"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import Hero from "@/components/Hero";
import Categories from "@/components/home/Categories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HowGreenBasketWorks from "@/components/home/HowGreenBasketWorks";
import SpecialOffers from "@/components/home/SpecialOffers";
import WhyChooseGreenBasket from "@/components/home/WhyChooseGreenBasket";

export default function Home() {
    useEffect(() => {
        // Remove any old logout flag from previous attempts.
        sessionStorage.removeItem("greenbasket-logout-success");

        const loginSuccess = sessionStorage.getItem(
            "greenbasket-login-success"
        );

        if (loginSuccess) {
            sessionStorage.removeItem("greenbasket-login-success");
            toast.success("Login successful!");
        }
    }, []);

    return (
        <main>
            <Hero />
            <Categories />
            <FeaturedProducts />
            <SpecialOffers />
            <WhyChooseGreenBasket />
            <HowGreenBasketWorks />
        </main>
    );
}

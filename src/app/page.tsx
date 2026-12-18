import Hero from "@/components/Hero";
import Categories from "@/components/home/Categories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import SpecialOffers from "@/components/home/SpecialOffers";

export default function Home() {
    return (
        <main>
            <Hero />
            <Categories /> 
            <FeaturedProducts />
            <SpecialOffers /> 
        </main>
    );
}

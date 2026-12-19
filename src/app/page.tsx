import Hero from "@/components/Hero";
import Categories from "@/components/home/Categories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HowGreenBasketWorks from "@/components/home/HowGreenBasketWorks";
import SpecialOffers from "@/components/home/SpecialOffers";
import WhyChooseGreenBasket from "@/components/home/WhyChooseGreenBasket";

export default function Home() {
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

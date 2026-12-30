import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { CartProvider } from "@/providers/CartProvider";
import { Toaster } from "sonner";
import AIAssistantWidget from "@/components/ai-assistant/AIAssistantWidget";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "GreenBasket | Smart Grocery Marketplace",
    description: "Shop fresh groceries at affordable prices with GreenBasket.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <CartProvider>
                    <Navbar />
                    {children}
                    <Footer />

                    <AIAssistantWidget />
                </CartProvider>

                <Toaster position="top-right" richColors closeButton />
            </body>
        </html>
    );
}
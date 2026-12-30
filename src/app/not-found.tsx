import Link from "next/link";
import { ArrowLeft, Home, Search } from "lucide-react";

export default function NotFound() {
    return (
        <main className="flex flex-1 items-center justify-center bg-[#FAF9E9] px-5 py-20">
            <div className="mx-auto w-full max-w-xl text-center">
                <div className="mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-full bg-[#e8f2cf]">
                    <Search className="h-11 w-11 text-[#087B2B]" />
                </div>

                <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-[#087B2B]">
                    Page Not Found
                </p>

                <h1 className="mb-5 font-serif text-7xl font-bold text-[#0B4A20] sm:text-8xl">
                    404
                </h1>

                <h2 className="mb-4 font-serif text-2xl font-bold text-[#123c25] sm:text-3xl">
                    Oops! This page is missing.
                </h2>

                <p className="mx-auto mb-9 max-w-md text-base leading-7 text-[#55705b]">
                    The page you are looking for may have been moved,
                    removed, or is temporarily unavailable.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-full bg-[#087B2B] px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#0B4A20]"
                    >
                        <Home size={18} />
                        Back to Home
                    </Link>

                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 rounded-full border border-[#087B2B] px-7 py-3.5 font-semibold text-[#087B2B] transition-colors hover:bg-[#e8f2cf]"
                    >
                        <ArrowLeft size={18} />
                        Explore Shop
                    </Link>
                </div>
            </div>
        </main>
    );
}

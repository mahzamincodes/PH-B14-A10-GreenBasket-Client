"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("GreenBasket application error:", error);
    }, [error]);

    return (
        <main className="flex flex-1 items-center justify-center bg-[#FAF9E9] px-5 py-20">
            <div className="mx-auto w-full max-w-xl text-center">
                <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
                    <AlertTriangle className="h-10 w-10 text-red-600" />
                </div>

                <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
                    Something went wrong
                </p>

                <h1 className="mb-4 font-serif text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                    We hit an unexpected problem.
                </h1>

                <p className="mx-auto mb-9 max-w-md leading-7 text-[#55705b]">
                    Sorry for the inconvenience. You can try again or return
                    to the GreenBasket homepage.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                    <button
                        onClick={() => reset()}
                        className="inline-flex items-center gap-2 rounded-full bg-[#087B2B] px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#0B4A20]"
                    >
                        <RefreshCw size={18} />
                        Try Again
                    </button>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-full border border-[#087B2B] px-7 py-3.5 font-semibold text-[#087B2B] transition-colors hover:bg-[#e8f2cf]"
                    >
                        <Home size={18} />
                        Go Home
                    </Link>
                </div>
            </div>
        </main>
    );
}

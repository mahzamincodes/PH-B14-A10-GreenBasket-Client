"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("GreenBasket root application error:", error);
    }, [error]);

    return (
        <html lang="en">
            <body className="flex min-h-screen items-center justify-center bg-[#FAF9E9] px-5 py-20 font-sans">
                <main className="w-full max-w-xl text-center">
                    <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
                        <AlertTriangle className="h-10 w-10 text-red-600" />
                    </div>

                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
                        Application Error
                    </p>

                    <h1 className="mb-4 text-3xl font-bold text-[#0B4A20] sm:text-4xl">
                        GreenBasket needs a fresh start.
                    </h1>

                    <p className="mx-auto mb-9 max-w-md leading-7 text-[#55705b]">
                        An unexpected application error occurred.
                        Please try reloading the application.
                    </p>

                    <button
                        onClick={() => reset()}
                        className="inline-flex items-center gap-2 rounded-full bg-[#087B2B] px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#0B4A20]"
                    >
                        <RefreshCw size={18} />
                        Reload Application
                    </button>
                </main>
            </body>
        </html>
    );
}

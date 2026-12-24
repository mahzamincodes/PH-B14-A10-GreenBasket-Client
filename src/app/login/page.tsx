
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Leaf,
    LockKeyhole,
    Mail,
    ShieldCheck,
    ShoppingBasket,
    Sprout,
} from "lucide-react";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";

function getRedirectPath() {
    const callbackUrl = new URLSearchParams(
        window.location.search
    ).get("callbackUrl");

    if (!callbackUrl) return "/";

    try {
        const target = new URL(callbackUrl, window.location.origin);

        if (target.origin === window.location.origin) {
            return `${target.pathname}${target.search}${target.hash}`;
        }
    } catch {
        // Fall back to homepage.
    }

    return "/";
}

export default function LoginPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSubmitting || isGoogleSubmitting) return;

        setIsSubmitting(true);

        try {
            const { error } = await signIn.email({
                email: formData.email.trim(),
                password: formData.password,
            });

            if (error) {
                toast.error(error.message || "Login failed. Please try again.");
                return;
            }

            sessionStorage.setItem("greenbasket-login-success", "true");

            router.push(getRedirectPath());
            router.refresh();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleSignIn = async () => {
        if (isSubmitting || isGoogleSubmitting) return;

        setIsGoogleSubmitting(true);

        try {
            const { error } = await signIn.social({
                provider: "google",
                callbackURL: `${window.location.origin}${getRedirectPath()}`,
            });

            if (error) {
                toast.error(
                    error.message || "Google login failed. Please try again."
                );
                setIsGoogleSubmitting(false);
            }
        } catch {
            toast.error("Something went wrong. Please try again.");
            setIsGoogleSubmitting(false);
        }
    };

    return (
        <main className="flex flex-1 items-center justify-center bg-[#faf9f2] px-4 py-10 sm:px-6 lg:py-14">
            <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_rgba(18,60,37,0.09)] lg:grid-cols-2">

                {/* Left Branding Panel */}
                <section className="relative hidden min-h-150 flex-col justify-between overflow-hidden bg-[#123c25] p-10 text-white lg:flex xl:p-14">

                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

                    <div className="relative z-10">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                                <Leaf size={27} />
                            </span>
                            <span className="font-serif text-2xl font-bold tracking-tight">
                                GreenBasket<span className="text-[#a7ce78]">.</span>
                            </span>
                        </Link>

                        <div className="mt-24 max-w-md">
                            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium tracking-wide text-[#d5e9c2]">
                                <Sprout size={15} />
                                FRESHNESS AT YOUR DOORSTEP
                            </span>

                            <h1 className="font-serif text-4xl leading-tight font-bold xl:text-5xl">
                                Fresh choices,
                                <br />
                                <span className="text-[#a7ce78]">
                                    healthier living.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
                                Welcome back to GreenBasket. Your everyday
                                essentials and fresh groceries are just a
                                few clicks away.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 mt-16 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#a7ce78]/20 text-[#c5e8a3]">
                                <ShoppingBasket size={23} />
                            </div>
                            <div>
                                <p className="font-semibold">
                                    Your groceries, simplified.
                                </p>
                                <p className="mt-1 text-xs text-white/60">
                                    Shop fresh. Live better.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="relative z-10 mt-8 text-xs text-white/45">
                        © 2026 GreenBasket. All rights reserved.
                    </p>
                </section>

                {/* Login Form */}
                <section className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-12 xl:px-16">
                    <div className="w-full max-w-md">

                        <Link
                            href="/"
                            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#315b35] lg:hidden"
                        >
                            <Leaf size={21} />
                            GreenBasket
                        </Link>

                        <div className="mb-9">
                            <p className="mb-3 text-sm font-semibold tracking-wider text-[#83a66c] uppercase">
                                Welcome back
                            </p>

                            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#173d25] sm:text-4xl">
                                Sign in to your account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#737b70]">
                                Enter your details to access your GreenBasket
                                account.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-[#344b37]"
                                >
                                    Email Address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        required
                                        value={formData.email}
                                        onChange={(event) =>
                                            setFormData({
                                                ...formData,
                                                email: event.target.value,
                                            })
                                        }
                                        disabled={isSubmitting || isGoogleSubmitting}
                                        className="h-13 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-semibold text-[#344b37]"
                                    >
                                        Password
                                    </label>

                                    <Link
                                        href="/forgot-password"
                                        className="text-xs font-semibold text-[#39834a] transition-colors hover:text-[#123c25]"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]"
                                    />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        value={formData.password}
                                        onChange={(event) =>
                                            setFormData({
                                                ...formData,
                                                password: event.target.value,
                                            })
                                        }
                                        disabled={isSubmitting || isGoogleSubmitting}
                                        className="h-13 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-12 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute top-1/2 right-4 -translate-y-1/2 text-[#91a08d] transition-colors hover:text-[#315b35]"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || isGoogleSubmitting}
                                className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#17652f] text-sm font-semibold text-white shadow-[0_7px_18px_rgba(23,101,47,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#123c25] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isSubmitting ? "Signing In..." : "Sign In"}
                                {!isSubmitting && (
                                    <ArrowRight
                                        size={18}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="my-7 flex items-center gap-4">
                            <div className="h-px flex-1 bg-[#e8ece5]" />
                            <span className="text-xs font-medium text-[#9ba398]">
                                OR CONTINUE WITH
                            </span>
                            <div className="h-px flex-1 bg-[#e8ece5]" />
                        </div>

                        {/* Google Login */}
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isSubmitting || isGoogleSubmitting}
                            className="flex h-13 w-full items-center justify-center gap-3 rounded-xl border border-[#e3e9df] bg-white text-sm font-semibold text-[#344b37] transition-all hover:border-[#39834a] hover:bg-[#fcfdfb] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <svg
                                width="19"
                                height="19"
                                viewBox="0 0 48 48"
                                aria-hidden="true"
                            >
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 37.93 46.98 31.89 46.98 24.55Z" />
                                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z" />
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                            </svg>

                            {isGoogleSubmitting
                                ? "Connecting to Google..."
                                : "Continue with Google"}
                        </button>

                        {/* Register Link */}
                        <p className="mt-8 text-center text-sm text-[#737b70]">
                            Don&apos;t have an account?{" "}
                            <Link
                                href="/register"
                                className="font-bold text-[#26733a] transition-colors hover:text-[#123c25]"
                            >
                                Create account
                            </Link>
                        </p>

                        {/* Security Note */}
                        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#91a08d]">
                            <ShieldCheck size={16} />
                            Secure access to your GreenBasket account
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

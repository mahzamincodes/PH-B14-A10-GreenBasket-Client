
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Leaf, Mail, ShieldCheck, Sprout } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSubmitting) return;

        setIsSubmitting(true);

        try {
            const { error } = await authClient.requestPasswordReset({
                email: email.trim(),
                redirectTo: `${window.location.origin}/reset-password`,
            });

            if (error) {
                toast.error(
                    error.message || "Unable to send password reset email."
                );
                return;
            }

            setIsSubmitted(true);
            toast.success("Password reset email sent successfully!");
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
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
                                YOUR ACCOUNT SECURITY
                            </span>

                            <h1 className="font-serif text-4xl leading-tight font-bold xl:text-5xl">
                                A fresh start,
                                <br />
                                <span className="text-[#a7ce78]">
                                    just one step away.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
                                Forgot your password? Don&apos;t worry.
                                We&apos;ll help you get back to your
                                GreenBasket account securely.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 mt-16 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#a7ce78]/20 text-[#c5e8a3]">
                                <ShieldCheck size={23} />
                            </div>

                            <div>
                                <p className="font-semibold">
                                    Your security matters.
                                </p>
                                <p className="mt-1 text-xs text-white/60">
                                    Secure password recovery.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="relative z-10 mt-8 text-xs text-white/45">
                        © 2026 GreenBasket. All rights reserved.
                    </p>
                </section>

                {/* Forgot Password Form */}
                <section className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-12 xl:px-16">
                    <div className="w-full max-w-md">

                        <Link
                            href="/"
                            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#315b35] lg:hidden"
                        >
                            <Leaf size={21} />
                            GreenBasket
                        </Link>

                        <Link
                            href="/login"
                            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#53745a] transition-colors hover:text-[#123c25]"
                        >
                            <ArrowLeft size={17} />
                            Back to Login
                        </Link>

                        <div className="mb-9">
                            <p className="mb-3 text-sm font-semibold tracking-wider text-[#83a66c] uppercase">
                                Account Recovery
                            </p>

                            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#173d25] sm:text-4xl">
                                Forgot your password?
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#737b70]">
                                Enter the email address associated with your
                                GreenBasket account. We&apos;ll send you a
                                password reset link.
                            </p>
                        </div>

                        {isSubmitted ? (
                            <div className="rounded-2xl border border-[#dce9d5] bg-[#f6faf3] p-6">
                                <div className="flex size-12 items-center justify-center rounded-full bg-[#e5f1df] text-[#26733a]">
                                    <Mail size={23} />
                                </div>

                                <h3 className="mt-5 text-lg font-bold text-[#173d25]">
                                    Check your email
                                </h3>

                                <p className="mt-3 break-all text-sm leading-6 text-[#53745a]">
                                    If an account exists for {email.trim()},
                                    you&apos;ll receive a password reset link.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setIsSubmitted(false)}
                                    className="mt-6 text-sm font-semibold text-[#26733a] transition-colors hover:text-[#123c25]"
                                >
                                    Try another email
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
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
                                            value={email}
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            disabled={isSubmitting}
                                            className="h-13 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10 disabled:opacity-60"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#17652f] text-sm font-semibold text-white shadow-[0_7px_18px_rgba(23,101,47,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#123c25] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {isSubmitting
                                        ? "Sending Reset Link..."
                                        : "Send Reset Link"}

                                    {!isSubmitting && (
                                        <ArrowRight
                                            size={18}
                                            className="transition-transform duration-300 group-hover:translate-x-1"
                                        />
                                    )}
                                </button>
                            </form>
                        )}

                        <p className="mt-8 text-center text-sm text-[#737b70]">
                            Remember your password?{" "}
                            <Link
                                href="/login"
                                className="font-bold text-[#26733a] transition-colors hover:text-[#123c25]"
                            >
                                Sign In
                            </Link>
                        </p>

                        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#91a08d]">
                            <ShieldCheck size={16} />
                            Secure password recovery
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

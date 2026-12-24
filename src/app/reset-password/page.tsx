
"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Leaf, LockKeyhole, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { resetPassword } from "@/lib/auth-client";

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const token = searchParams.get("token");
    const error = searchParams.get("error");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!token) {
            toast.error("Invalid or expired password reset link.");
            return;
        }

        if (password.length < 6 || password.length > 128) {
            toast.error("Password must be between 6 and 128 characters.");
            return;
        }

        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
            toast.error(
                "Password must contain at least one uppercase and one lowercase letter."
            );
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await resetPassword({
                newPassword: password,
                token,
            });

            if (error) {
                toast.error(error.message || "Unable to reset password.");
                return;
            }

            toast.success("Password reset successfully. Please log in.");
            router.replace("/login");
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!token || error) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#faf9f2] px-4 py-10">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
                    <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <LockKeyhole size={25} />
                    </div>
                    <h1 className="text-2xl font-bold text-[#123c25]">
                        Invalid Reset Link
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#737b70]">
                        This password reset link is invalid or has expired.
                        Please request a new one.
                    </p>
                    <Link
                        href="/forgot-password"
                        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#17652f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123c25]"
                    >
                        Request New Link <ArrowRight size={16} />
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#faf9f2] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-lg sm:p-9">
                <Link
                    href="/"
                    className="mb-8 inline-flex items-center gap-2 text-xl font-bold text-[#123c25]"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#e8f2cf] text-[#17652f]">
                        <Leaf size={22} />
                    </span>
                    GreenBasket
                </Link>

                <div className="mb-7">
                    <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#e8f2cf] text-[#17652f]">
                        <LockKeyhole size={23} />
                    </div>
                    <h1 className="text-2xl font-bold text-[#123c25]">
                        Reset Your Password
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-[#737b70]">
                        Create a new password for your GreenBasket account.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-semibold text-[#263c2c]"
                        >
                            New Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                required
                                minLength={6}
                                maxLength={128}
                                autoComplete="new-password"
                                className="w-full rounded-xl border border-[#e2e7dc] bg-white px-4 py-3 pr-12 text-sm text-[#263c2c] outline-none transition placeholder:text-[#a0a79c] focus:border-[#17652f] focus:ring-2 focus:ring-[#17652f]/10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute top-1/2 right-4 -translate-y-1/2 text-[#737b70]"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-semibold text-[#263c2c]"
                        >
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                required
                                minLength={6}
                                maxLength={128}
                                autoComplete="new-password"
                                className="w-full rounded-xl border border-[#e2e7dc] bg-white px-4 py-3 pr-12 text-sm text-[#263c2c] outline-none transition placeholder:text-[#a0a79c] focus:border-[#17652f] focus:ring-2 focus:ring-[#17652f]/10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                className="absolute top-1/2 right-4 -translate-y-1/2 text-[#737b70]"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#17652f] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#123c25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Resetting Password..." : "Reset Password"}
                        {!loading && <ArrowRight size={17} />}
                    </button>
                </form>

                <p className="mt-7 text-center text-sm text-[#737b70]">
                    Remember your password?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-[#17652f] hover:underline"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </main>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-[#faf9f2]">
                    <p className="text-sm text-[#737b70]">Loading...</p>
                </main>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}

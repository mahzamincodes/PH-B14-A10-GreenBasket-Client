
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
    UserRound,
    ImagePlus,
    Sprout,
    ShieldCheck,
    Store,
} from "lucide-react";
import { toast } from "sonner";
import { signIn, signUp } from "@/lib/auth-client";

export default function RegisterPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        image: "",
        role: "USER",
        password: "",
    });

    const [passwordError, setPasswordError] = useState("");

    const validatePassword = (password: string) => {
        if (password.length < 6) {
            return "Password must be at least 6 characters long.";
        }

        if (!/[A-Z]/.test(password)) {
            return "Password must contain at least one uppercase letter.";
        }

        if (!/[a-z]/.test(password)) {
            return "Password must contain at least one lowercase letter.";
        }

        return "";
    };

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        if (name === "password") {
            setPasswordError(validatePassword(value));
        }
    };

    const handleGoogleSignIn = async () => {
        setIsGoogleSubmitting(true);

        try {
            const { error } = await signIn.social({
                provider: "google",
                callbackURL: window.location.origin,
            });

            if (error) {
                toast.error(error.message || "Google registration failed.");
                setIsGoogleSubmitting(false);
            }
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";

            toast.error(message);
            setIsGoogleSubmitting(false);
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const validationError = validatePassword(formData.password);

        setPasswordError(validationError);

        if (validationError) {
            toast.error("Please fix the password requirements.");
            return;
        }

        setIsSubmitting(true);

        try {
            const { error } = await signUp.email({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                image: formData.image.trim() || undefined,
                accountRole: formData.role,
            });

            if (error) {
                toast.error(error.message || "Registration failed.");
                return;
            }

            toast.success("Account created successfully!");
            router.push("/login");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";

            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const isGoogleDisabled = isSubmitting || isGoogleSubmitting;

    return (
        <main className="flex flex-1 items-center justify-center bg-[#faf9f2] px-4 py-10 sm:px-6 lg:py-14">
            <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_rgba(18,60,37,0.09)] lg:grid-cols-2">

                {/* Left Branding Panel */}
                <section className="relative hidden min-h-175 flex-col justify-between overflow-hidden bg-[#123c25] p-10 text-white lg:flex xl:p-14">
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
                                JOIN THE GREENBASKET FAMILY
                            </span>

                            <h1 className="font-serif text-4xl leading-tight font-bold xl:text-5xl">
                                A fresher way
                                <br />
                                <span className="text-[#a7ce78]">
                                    to shop and live.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
                                Create your GreenBasket account and discover
                                a smarter way to shop for fresh groceries
                                and everyday essentials.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 mt-12 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#a7ce78]/20 text-[#c5e8a3]">
                                <Store size={23} />
                            </div>
                            <div>
                                <p className="font-semibold">
                                    Shop or grow with us.
                                </p>
                                <p className="mt-1 text-xs text-white/60">
                                    One platform, more possibilities.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="relative z-10 mt-8 text-xs text-white/45">
                        © 2026 GreenBasket. All rights reserved.
                    </p>
                </section>

                {/* Registration Form */}
                <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
                    <div className="w-full max-w-md">
                        <Link
                            href="/"
                            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#315b35] lg:hidden"
                        >
                            <Leaf size={21} />
                            GreenBasket
                        </Link>

                        <div className="mb-7">
                            <p className="mb-3 text-sm font-semibold tracking-wider text-[#83a66c] uppercase">
                                Get started today
                            </p>

                            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#173d25] sm:text-4xl">
                                Create your account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#737b70]">
                                Join GreenBasket and enjoy a fresher shopping
                                experience.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Full Name */}
                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#344b37]">
                                    Full Name <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <UserRound size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]" />

                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        autoComplete="name"
                                        required
                                        disabled={isGoogleDisabled}
                                        className="h-12 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#344b37]">
                                    Email Address <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <Mail size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]" />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        required
                                        disabled={isGoogleDisabled}
                                        className="h-12 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />
                                </div>
                            </div>

                            {/* Photo URL - Optional */}
                            <div>
                                <label htmlFor="image" className="mb-2 block text-sm font-semibold text-[#344b37]">
                                    Profile Photo URL
                                    <span className="ml-2 text-xs font-normal text-[#91a08d]">
                                        (Optional)
                                    </span>
                                </label>

                                <div className="relative">
                                    <ImagePlus size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]" />

                                    <input
                                        id="image"
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleChange}
                                        placeholder="https://example.com/photo.jpg"
                                        disabled={isGoogleDisabled}
                                        className="h-12 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />
                                </div>
                            </div>

                            {/* Role Selection */}
                            <div>
                                <label htmlFor="role" className="mb-2 block text-sm font-semibold text-[#344b37]">
                                    Account Type <span className="text-red-500">*</span>
                                </label>

                                <select
                                    id="role"
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    required
                                    disabled={isGoogleDisabled}
                                    className="h-12 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] px-4 text-sm text-[#344b37] outline-none transition-all focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                >
                                    <option value="USER">Normal User</option>
                                    <option value="STORE_MANAGER">Store Manager</option>
                                </select>
                            </div>

                            {/* Password */}
                            <div>
                                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#344b37]">
                                    Password <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <LockKeyhole size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]" />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        autoComplete="new-password"
                                        required
                                        disabled={isGoogleDisabled}
                                        aria-invalid={Boolean(passwordError)}
                                        aria-describedby="password-help password-error"
                                        className="h-12 w-full rounded-xl border border-[#e3e9df] bg-[#fcfdfb] pr-12 pl-11 text-sm text-[#263b2b] outline-none transition-all placeholder:text-[#aab3a7] focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute top-1/2 right-4 -translate-y-1/2 text-[#91a08d] transition-colors hover:text-[#315b35]"
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                <p id="password-help" className="mt-2 text-xs text-[#929b8e]">
                                    Use at least 6 characters with uppercase and lowercase letters.
                                </p>

                                {passwordError && (
                                    <p id="password-error" className="mt-1 text-xs text-red-600">
                                        {passwordError}
                                    </p>
                                )}
                            </div>

                            {/* Register Button */}
                            <button
                                type="submit"
                                disabled={isGoogleDisabled}
                                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#17652f] text-sm font-semibold text-white shadow-[0_7px_18px_rgba(23,101,47,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#123c25] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? "Creating Account..." : "Create Account"}
                                {!isSubmitting && (
                                    <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="my-5 flex items-center gap-4">
                            <div className="h-px flex-1 bg-[#e8ece5]" />
                            <span className="text-xs font-medium text-[#9ba398]">
                                OR SIGN UP WITH
                            </span>
                            <div className="h-px flex-1 bg-[#e8ece5]" />
                        </div>

                        {/* Google Registration */}
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isGoogleDisabled}
                            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#e3e9df] bg-white text-sm font-semibold text-[#344b37] transition-colors hover:bg-[#f5f8f3] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 37.93 46.98 31.89 46.98 24.55Z" />
                                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z" />
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                            </svg>
                            {isGoogleSubmitting ? "Connecting to Google..." : "Continue with Google"}
                        </button>

                        {/* Login Link */}
                        <p className="mt-6 text-center text-sm text-[#737b70]">
                            Already have an account?{" "}
                            <Link href="/login" className="font-bold text-[#26733a] transition-colors hover:text-[#123c25]">
                                Sign in
                            </Link>
                        </p>

                        {/* Security Note */}
                        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#91a08d]">
                            <ShieldCheck size={16} />
                            Your information is protected and secure
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

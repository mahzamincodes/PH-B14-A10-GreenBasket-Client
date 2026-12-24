"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
    ArrowLeft,
    Camera,
    Check,
    CheckCircle2,
    CircleUserRound,
    Edit3,
    Leaf,
    LoaderCircle,
    Mail,
    ShieldCheck,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";

type ProfileUser = NonNullable<
    ReturnType<typeof useSession>["data"]
>["user"];

export default function ProfilePage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=/profile");
        }
    }, [isPending, session, router]);

    if (isPending || !session) {
        return (
            <main className="flex min-h-[60vh] items-center justify-center bg-[#faf9e9]">
                <LoaderCircle
                    size={32}
                    className="animate-spin text-[#087d2c]"
                />
            </main>
        );
    }

    return <ProfileContent key={session.user.id} user={session.user} />;
}

function ProfileContent({ user }: { user: ProfileUser }) {
    const reduceMotion = useReducedMotion();

    const [name, setName] = useState(user.name || "");
    const [image, setImage] = useState(user.image || "");
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const accountType =
        user.accountRole === "STORE_MANAGER"
            ? "Store Manager"
            : user.accountRole === "ADMIN"
              ? "Admin"
              : "Customer";

    const isVerified = Boolean(user.emailVerified);

    const handleCancel = () => {
        setName(user.name || "");
        setImage(user.image || "");
        setIsEditing(false);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = name.trim();
        const trimmedImage = image.trim();

        if (!trimmedName) {
            toast.error("Please enter your full name.");
            return;
        }

        setIsSaving(true);

        try {
            const { error } = await authClient.updateUser({
                name: trimmedName,
                image: trimmedImage || null,
            });

            if (error) {
                toast.error(error.message || "Profile update failed.");
                return;
            }

            setIsEditing(false);
            toast.success("Profile updated successfully!");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#faf9e9] px-4 py-10 sm:px-6 lg:py-14">
            {/* Background Decoration */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-32 size-96 rounded-full bg-[#dcebb5]/40 blur-[100px]" />
                <div className="absolute top-1/2 -left-40 size-96 rounded-full bg-[#e5edc9]/50 blur-[110px]" />
            </div>

            <div className="relative mx-auto max-w-6xl">
                {/* Back Link */}
                <Link
                    href="/dashboard"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#53745a] transition hover:text-[#087d2c]"
                >
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                {/* Page Heading */}
                <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-9"
                >
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wider text-[#168332]">
                        <Leaf size={17} />
                        MY ACCOUNT
                    </div>

                    <h1 className="font-serif text-4xl font-bold tracking-tight text-[#123c25] sm:text-5xl">
                        Profile Settings
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-[#737b70] sm:text-base">
                        Manage and update your personal profile information.
                    </p>
                </motion.div>

                {/* Main Layout */}
                <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.65fr]"
                >
                    {/* Profile Card */}
                    <section className="overflow-hidden rounded-3xl border border-[#e5eadb] bg-white shadow-[0_12px_40px_rgba(39,65,38,0.07)]">
                        <div className="h-28 bg-[#123c25]">
                            <div className="flex h-full items-center justify-end overflow-hidden px-6">
                                <Leaf
                                    size={100}
                                    strokeWidth={0.7}
                                    className="translate-x-3 translate-y-5 text-white/10"
                                />
                            </div>
                        </div>

                        <div className="px-6 pb-7">
                            {/* Avatar */}
                            <div className="-mt-14 flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#e8f2cf] shadow-md">
                                {image ? (
                                    <Image
                                        src={image}
                                        alt="Profile"
                                        width={112}
                                        height={112}
                                        unoptimized
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <span className="font-serif text-4xl font-bold text-[#155b27]">
                                        {name.charAt(0).toUpperCase() || "U"}
                                    </span>
                                )}
                            </div>

                            <h2 className="mt-5 wrap-break-word font-serif text-2xl font-bold text-[#123c25]">
                                {name || "Your Name"}
                            </h2>

                            <p className="mt-2 break-all text-sm text-[#737b70]">
                                {user.email}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-2 rounded-full bg-[#e8f2cf] px-4 py-2 text-xs font-semibold text-[#155b27]">
                                    <CircleUserRound size={15} />
                                    {accountType}
                                </span>

                                <span
                                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                                        isVerified
                                            ? "bg-[#e8f5e9] text-[#23733b]"
                                            : "bg-[#fff3df] text-[#9b681d]"
                                    }`}
                                >
                                    <CheckCircle2 size={15} />
                                    {isVerified ? "Verified" : "Not Verified"}
                                </span>
                            </div>

                            <div className="my-6 border-t border-[#edf0e8]" />

                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#92998c]">
                                        Account Type
                                    </span>
                                    <span className="font-semibold text-[#315b35]">
                                        {accountType}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#92998c]">
                                        Email Status
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            isVerified
                                                ? "text-[#23733b]"
                                                : "text-[#9b681d]"
                                        }`}
                                    >
                                        {isVerified ? "Verified" : "Pending"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Personal Information */}
                    <section className="rounded-3xl border border-[#e5eadb] bg-white p-6 shadow-[0_12px_40px_rgba(39,65,38,0.07)] sm:p-9">
                        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#edf0e8] pb-6">
                            <div>
                                <h2 className="font-serif text-2xl font-bold text-[#123c25]">
                                    Edit Profile
                                </h2>
                                <p className="mt-2 text-sm text-[#737b70]">
                                    Personal Information
                                </p>
                            </div>

                            {!isEditing && (
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#087d2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25]"
                                >
                                    <Edit3 size={16} />
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        <p className="mb-7 text-sm leading-6 text-[#737b70]">
                            Your account information and personal details.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div className="space-y-6">
                                {/* Full Name */}
                                <div>
                                    <label
                                        htmlFor="profile-name"
                                        className="mb-3 block text-sm font-semibold text-[#344b37]"
                                    >
                                        Full Name
                                    </label>

                                    {isEditing ? (
                                        <input
                                            id="profile-name"
                                            type="text"
                                            value={name}
                                            onChange={(event) =>
                                                setName(event.target.value)
                                            }
                                            disabled={isSaving}
                                            required
                                            placeholder="Enter your full name"
                                            className="h-13 w-full rounded-xl border border-[#dce5d7] bg-[#fcfdfb] px-4 text-sm text-[#263b2b] outline-none transition focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                        />
                                    ) : (
                                        <div className="flex min-h-13 items-center rounded-xl bg-[#f5f7f0] px-4 text-sm font-semibold text-[#344b37]">
                                            {user.name || "Not provided"}
                                        </div>
                                    )}
                                </div>

                                {/* Email Address */}
                                <div>
                                    <label className="mb-3 block text-sm font-semibold text-[#344b37]">
                                        Email Address
                                    </label>

                                    <div className="flex min-h-13 items-center gap-3 rounded-xl bg-[#f5f7f0] px-4 text-sm text-[#536052]">
                                        <Mail
                                            size={17}
                                            className="shrink-0 text-[#81947e]"
                                        />
                                        <span className="break-all">
                                            {user.email}
                                        </span>
                                        <span className="ml-auto shrink-0 text-xs font-medium text-[#92998c]">
                                            Read only
                                        </span>
                                    </div>
                                </div>

                                {/* Account Role */}
                                <div>
                                    <label className="mb-3 block text-sm font-semibold text-[#344b37]">
                                        Account Role
                                    </label>

                                    <div className="flex min-h-13 items-center gap-3 rounded-xl bg-[#f5f7f0] px-4 text-sm text-[#536052]">
                                        <ShieldCheck
                                            size={17}
                                            className="shrink-0 text-[#81947e]"
                                        />
                                        <span>{accountType}</span>
                                        <span className="ml-auto text-xs font-medium text-[#92998c]">
                                            Read only
                                        </span>
                                    </div>
                                </div>

                                {/* Email Verification */}
                                <div>
                                    <label className="mb-3 block text-sm font-semibold text-[#344b37]">
                                        Email Verification
                                    </label>

                                    <div className="flex min-h-13 items-center gap-3 rounded-xl bg-[#f5f7f0] px-4">
                                        {isVerified ? (
                                            <>
                                                <CheckCircle2
                                                    size={18}
                                                    className="text-[#278044]"
                                                />
                                                <span className="text-sm font-semibold text-[#278044]">
                                                    Verified
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <ShieldCheck
                                                    size={18}
                                                    className="text-[#b17b27]"
                                                />
                                                <span className="text-sm font-semibold text-[#9b681d]">
                                                    Not Verified
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Profile Photo URL */}
                                {isEditing && (
                                    <div>
                                        <label
                                            htmlFor="profile-image"
                                            className="mb-3 block text-sm font-semibold text-[#344b37]"
                                        >
                                            Profile Photo URL
                                        </label>

                                        <div className="relative">
                                            <Camera
                                                size={18}
                                                className="absolute top-1/2 left-4 -translate-y-1/2 text-[#91a08d]"
                                            />
                                            <input
                                                id="profile-image"
                                                type="url"
                                                value={image}
                                                onChange={(event) =>
                                                    setImage(event.target.value)
                                                }
                                                disabled={isSaving}
                                                placeholder="https://example.com/photo.jpg"
                                                className="h-13 w-full rounded-xl border border-[#dce5d7] bg-[#fcfdfb] pr-4 pl-11 text-sm text-[#263b2b] outline-none transition focus:border-[#39834a] focus:ring-4 focus:ring-[#39834a]/10"
                                            />
                                        </div>

                                        <p className="mt-2 text-xs text-[#92998c]">
                                            Leave empty to remove your profile
                                            photo.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Edit Actions */}
                            {isEditing && (
                                <div className="mt-8 flex flex-wrap gap-3 border-t border-[#edf0e8] pt-6">
                                    <button
                                        type="submit"
                                        disabled={isSaving || !name.trim()}
                                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087d2c] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#075f25] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isSaving ? (
                                            <>
                                                <LoaderCircle
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Check size={17} />
                                                Save Changes
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#dce5d7] bg-white px-7 py-3 text-sm font-semibold text-[#53745a] transition hover:bg-[#f5f7f0] disabled:opacity-60"
                                    >
                                        <X size={17} />
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </form>
                    </section>
                </motion.div>
            </div>
        </main>
    );
}
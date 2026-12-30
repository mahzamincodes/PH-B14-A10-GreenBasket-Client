"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
    Bot,
    Send,
    UserRound,
    Sparkles,
    ShoppingBasket,
    RotateCcw,
    MessageCircle,
    X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ChatMessage {
    role: "user" | "model";
    text: string;
}

const suggestions = [
    "Create a weekly grocery shopping list for me.",
    "Suggest groceries for a healthy breakfast.",
    "Recommend affordable vegetables and fruits.",
    "What can I buy for a family dinner?",
];

export default function AIAssistantWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({
                behavior: "smooth",
            });
        }
    }, [messages, loading, isOpen]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    const sendMessage = async (
        event?: FormEvent,
        suggestion?: string
    ) => {
        event?.preventDefault();

        const message = (suggestion || input).trim();

        if (!message || loading) return;

        if (message.length > 1000) {
            toast.error("Message cannot exceed 1000 characters.");
            return;
        }

        const previousMessages = messages;

        const updatedMessages: ChatMessage[] = [
            ...previousMessages,
            { role: "user", text: message },
        ];

        setMessages(updatedMessages);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/ai-assistant/chat`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        message,
                        history: previousMessages.slice(-10),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to get an AI response."
                );
            }

            setMessages((current) => [
                ...current,
                {
                    role: "model",
                    text: result.data.answer,
                },
            ]);
        } catch (error) {
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";

            toast.error(errorMessage);

            setMessages((current) => current.slice(0, -1));
            setInput(message);
        } finally {
            setLoading(false);
        }
    };

    const clearConversation = () => {
        if (loading) return;

        setMessages([]);
        setInput("");
    };

    return (
        <>
            {/* Floating Chatbot Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.section
                        initial={{ opacity: 0, x: 35, scale: 0.96 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 35, scale: 0.96 }}
                        transition={{
                            duration: 0.25,
                            ease: "easeOut",
                        }}
                        className="fixed bottom-24 left-3 right-3 z-50 flex max-h-140 flex-col overflow-hidden rounded-2xl border border-[#e3e8d9] bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-96"
                        aria-label="GreenBasket AI Assistant"
                    >
                        {/* Header */}
                        <div className="flex shrink-0 items-center justify-between border-b border-[#e7e9df] bg-[#fbfaf6] px-4 py-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                    <Sparkles size={21} />
                                </div>

                                <div>
                                    <h2 className="text-sm font-bold text-[#123c25]">
                                        GreenBasket AI
                                    </h2>

                                    <p className="text-xs text-[#71806a]">
                                        Your grocery shopping companion
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={clearConversation}
                                    disabled={
                                        messages.length === 0 || loading
                                    }
                                    aria-label="New chat"
                                    title="New chat"
                                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#315b35] transition-colors hover:bg-[#e8f2cf] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <RotateCcw size={16} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Close chat"
                                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#315b35] transition-colors hover:bg-[#e8f2cf]"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="h-80 space-y-4 overflow-y-auto bg-white px-3 py-4 sm:h-96 sm:px-4">
                            {messages.length === 0 ? (
                                <div className="flex min-h-full flex-col items-center justify-center text-center">
                                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf2e9] text-[#0B4A20]">
                                        <ShoppingBasket size={24} />
                                    </div>

                                    <h3 className="text-base font-semibold text-[#123c25]">
                                        How can I help you today?
                                    </h3>

                                    <p className="mt-2 max-w-xs text-xs leading-6 text-[#71806a]">
                                        Ask me about groceries, product
                                        alternatives, meal planning or
                                        your weekly shopping list.
                                    </p>

                                    <div className="mt-5 grid w-full gap-2">
                                        {suggestions.map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() =>
                                                    sendMessage(undefined, item)
                                                }
                                                disabled={loading}
                                                className="rounded-xl border border-[#e3e8d9] bg-[#fbfaf6] px-3 py-2.5 text-left text-xs leading-5 text-[#315b35] transition-all hover:border-[#83A66C] hover:bg-[#edf2e9] disabled:opacity-50"
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                messages.map((message, index) => (
                                    <div
                                        key={`${index}-${message.role}`}
                                        className={`flex gap-2 ${
                                            message.role === "user"
                                                ? "justify-end"
                                                : "justify-start"
                                        }`}
                                    >
                                        {message.role === "model" && (
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                                <Bot size={17} />
                                            </div>
                                        )}

                                        <div
                                            className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3 py-2.5 text-xs leading-6 ${
                                                message.role === "user"
                                                    ? "rounded-tr-sm bg-[#0B4A20] text-white"
                                                    : "rounded-tl-sm bg-[#f3f5ed] text-[#263d29]"
                                            }`}
                                        >
                                            {message.text}
                                        </div>

                                        {message.role === "user" && (
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                                <UserRound size={17} />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}

                            {loading && (
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f2cf] text-[#0B4A20]">
                                        <Bot size={17} />
                                    </div>

                                    <div className="flex items-center gap-1 rounded-2xl bg-[#f3f5ed] px-4 py-3">
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#83A66C]" />
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#83A66C] [animation-delay:150ms]" />
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#83A66C] [animation-delay:300ms]" />
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form
                            onSubmit={sendMessage}
                            className="shrink-0 border-t border-[#e7e9df] bg-[#fbfaf6] p-3"
                        >
                            <div className="flex items-end gap-2 rounded-xl border border-[#dfe6d8] bg-white p-2 transition-colors focus-within:border-[#83A66C]">
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={(event) =>
                                        setInput(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === "Enter" &&
                                            !event.shiftKey
                                        ) {
                                            event.preventDefault();
                                            sendMessage();
                                        }
                                    }}
                                    placeholder="Ask about grocery shopping..."
                                    maxLength={1000}
                                    rows={2}
                                    disabled={loading}
                                    className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-xs text-[#263d29] outline-none placeholder:text-[#9aa394] disabled:opacity-60"
                                />

                                <button
                                    type="submit"
                                    disabled={!input.trim() || loading}
                                    aria-label="Send message"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#087B2B] text-white transition-colors hover:bg-[#0B4A20] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Send size={17} />
                                </button>
                            </div>

                            <p className="mt-2 text-center text-[10px] text-[#899183]">
                                AI responses may contain mistakes.
                                Check product prices before ordering.
                            </p>
                        </form>
                    </motion.section>
                )}
            </AnimatePresence>

            {/* Fixed Floating Button */}
            <motion.button
                type="button"
                onClick={() => setIsOpen((current) => !current)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                aria-label={
                    isOpen
                        ? "Close GreenBasket AI Assistant"
                        : "Open GreenBasket AI Assistant"
                }
                aria-expanded={isOpen}
                className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#087B2B] text-white shadow-xl shadow-[#0B4A20]/25 transition-colors hover:bg-[#0B4A20] sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
            >
                <AnimatePresence mode="wait" initial={false}>
                    {isOpen ? (
                        <motion.span
                            key="close"
                            initial={{ opacity: 0, rotate: -45 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 45 }}
                        >
                            <X size={27} />
                        </motion.span>
                    ) : (
                        <motion.span
                            key="chat"
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                        >
                            <MessageCircle size={27} />
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.button>
        </>
    );
}
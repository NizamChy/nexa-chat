"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, loginError } = useAuth();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/chat");
    }
  }, [isAuthenticated, router]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    setError("");

    const cleanPhone = phone.trim();
    const cleanName = name.trim();

    if (!cleanPhone) {
      setError("Please enter your phone number.");
      return;
    }

    if (!cleanName) {
      setError("Please enter your name.");
      return;
    }

    try {
      await login({
        phone: cleanPhone,
        name: cleanName,
      });

      router.replace("/chat");
    } catch {
      setError(
        "Unable to sign in. Please check your information and try again.",
      );
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <ThemeToggle className="absolute right-4 top-4 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white" />
      <div className="w-full max-w-md">
        <div className="mb-8 text-center text-slate-900 dark:text-white">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white dark:bg-white/10">
            <Link href="/">
              <MessageCircle size={28} />
            </Link>
          </div>

          <h1 className="text-3xl font-bold">Welcome to Nexa</h1>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Conversations that feel instant.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 dark:ring-1 dark:ring-slate-800"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Phone number
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+15551234567"
                autoComplete="tel"
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-400 dark:focus:ring-slate-800"
              />
            </div>

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Your name
              </label>

              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ada Lovelace"
                autoComplete="name"
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-400 dark:focus:ring-slate-800"
              />
            </div>

            {(error || loginError) && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
                {error || "Something went wrong. Please try again."}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-slate-950 py-3 font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Signing in..." : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

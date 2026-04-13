"use client";

import { useState } from "react";
import { signupAction } from "@/modules/auth/infrastructure/actions/auth.action";
import Link from "next/link";

export default function SignUpPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    try {
      const result = await signupAction(formData);
      if (result && !result.success) {
        setError(result.error);
      }
    } catch {
      // Next.js redirect block
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-20 -right-20 h-96 w-96 rounded-full bg-primary/10 blur-[120px]" />
      
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-xl relative z-10">
        <h1 className="text-2xl font-bold mb-2">Create an Account</h1>
        <p className="text-muted-foreground mb-8 text-sm">Join ProLens to elevate your game</p>

        {error && (
          <div className="mb-6 rounded-lg bg-destructive/15 p-3 text-sm text-destructive border border-destructive/20">
            {error}
          </div>
        )}

        <form action={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Username</label>
            <input
              name="username"
              type="text"
              required
              className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Faker99"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Email</label>
            <input
              name="email"
              type="email"
              required
              className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="you@example.com"
            />
          </div>

          <div className="flex flex-col gap-2 mb-2">
            <label className="text-sm font-medium">Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-primary py-2.5 font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
          >
            {isLoading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

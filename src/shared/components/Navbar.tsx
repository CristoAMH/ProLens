import Link from "next/link";
import { createServerClient } from "../lib/supabase/server";
import { signoutAction } from "@/modules/auth/infrastructure/actions/auth.action";

/**
 * Navbar — Global navigation component.
 * Displays the ProLens logo and user profile logic.
 */
export async function Navbar() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <nav className="glass sticky top-0 z-50 border-b border-border">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 border border-primary/30 transition-all duration-300 group-hover:bg-primary/30 group-hover:border-primary/50">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="text-primary"
            >
              <path
                d="M12 2L2 7L12 12L22 7L12 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 17L12 22L22 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12L12 17L22 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-xl font-bold gradient-text">ProLens</span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-card"
            >
              Dashboard
            </Link>
          </div>

          {!user ? (
            <Link
              href="/login"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Sign In
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <form action={signoutAction}>
                 <button
                   className="text-xs text-muted-foreground hover:text-foreground"
                   type="submit"
                 >
                   Log out
                 </button>
              </form>
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-sm font-semibold text-primary"
                title={user.email}
              >
                {user.email?.[0].toUpperCase() || "U"}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

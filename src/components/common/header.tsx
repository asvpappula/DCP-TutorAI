
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { getAuth, signOut } from "firebase/auth";
import { app } from "@/lib/firebase";
import { AuthTabs } from "@/components/auth/auth-tabs";

export function Header() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    const auth = getAuth(app);
    await signOut(auth);
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  const isAdminPage = pathname.startsWith("/admin");
  const isAuthPage =
    pathname.includes("/login") || pathname.includes("/signup");

  const getActiveTab = () => {
    if (pathname === "/login") return "login";
    if (pathname === "/signup") return "signup";
    if (pathname === "/admin/login") return "admin-login";
    if (pathname === "/admin/signup") return "admin-signup";
    return undefined;
  };

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-headline text-lg font-bold text-primary">
            DCP TutorAI
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          {!loading && user && !isAdminPage && (
            <Button asChild variant={pathname === "/" ? "secondary" : "ghost"}>
              <Link href="/">Chat</Link>
            </Button>
          )}
          {!loading &&
            user?.email?.endsWith("@dreamcollegepath.com") &&
            user.email_verified && (
              <Button
                asChild
                variant={
                  pathname.startsWith("/admin") && !pathname.includes("login")
                    ? "secondary"
                    : "ghost"
                }
              >
                <Link href="/admin">Admin Dashboard</Link>
              </Button>
            )}
          {!loading && user && <Button onClick={handleLogout}>Logout</Button>}
          
          {!loading && !user && !isAuthPage && (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

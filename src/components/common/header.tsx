"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";

export function Header() {
  const pathname = usePathname();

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
          <Button asChild variant={pathname === "/" ? "secondary" : "ghost"}>
            <Link href="/">Student Chat</Link>
          </Button>
          <Button
            asChild
            variant={pathname.startsWith("/admin") ? "secondary" : "ghost"}
          >
            <Link href="/admin">Admin Dashboard</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

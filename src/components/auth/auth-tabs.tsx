
"use client";

import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AuthTabsProps = {
  activeTab: "login" | "signup" | "admin-login" | "admin-signup";
};

export function AuthTabs({ activeTab }: AuthTabsProps) {
  return (
    <Tabs defaultValue={activeTab}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login" asChild>
          <Link href="/login">Sign In</Link>
        </TabsTrigger>
        <TabsTrigger value="signup" asChild>
          <Link href="/signup">Sign Up</Link>
        </TabsTrigger>
        <TabsTrigger value="admin-login" asChild>
          <Link href="/admin/login">Admin Sign In</Link>
        </TabsTrigger>
        <TabsTrigger value="admin-signup" asChild>
          <Link href="/admin/signup">Admin Sign Up</Link>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

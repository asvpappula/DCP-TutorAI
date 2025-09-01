

import { redirect } from "next/navigation";
import { getAuth } from "firebase-admin/auth";
import { app } from "@/lib/firebase-admin";
import { cookies } from "next/headers";
import AdminLayoutClient from "@/components/admin/admin-layout-client";
import { headers } from 'next/headers'


async function getUser() {
  const sessionCookie = cookies().get("session")?.value;
  if (!sessionCookie) {
    return null;
  }

  try {
    const decodedClaims = await getAuth(app).verifySessionCookie(
      sessionCookie,
      true
    );
    return decodedClaims;
  } catch (error) {
    return null;
  }
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = headers().get('next-url')
  
  if (pathname === '/admin/login' || pathname === '/admin/signup') {
    return <>{children}</>
  }

  const user = await getUser();

  const isAdmin =
    user?.email?.endsWith("@dreamcollegepath.com") && user.email_verified;

  if (!user) {
    return redirect("/admin/login");
  }

  if (!isAdmin) {
    return redirect("/?error=admin-required");
  }

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

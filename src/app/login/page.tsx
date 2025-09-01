
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getAuth,
  signInWithEmailAndPassword,
  type User,
} from "firebase/auth";
import { app } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { AuthTabs } from "@/components/auth/auth-tabs";

async function handleLogin(user: User) {
  const token = await user.getIdToken();
  const response = await fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
  });
  return response.ok;
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const error = searchParams.get("error");
  const success = searchParams.get("success");

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const auth = getAuth(app);

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const user = result.user;

      const success = await handleLogin(user);
      if (success) {
        if (user.email?.endsWith("@dreamcollegepath.com")) {
          // This is a fallback, but admins should use the admin login page
          router.push("/admin");
        } else {
          router.push("/");
        }
      } else {
        throw new Error("Login failed after authentication.");
      }
    } catch (error: any) {
      console.error("Authentication error:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description:
          "Invalid email or password. Please try again or sign up.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex h-full items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <AuthTabs activeTab="login" />
        <Card className="rounded-t-none">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-2xl">
              Welcome Back
            </CardTitle>
            <CardDescription>
              Enter your credentials to access your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error === "admin-required" && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Access Denied</AlertTitle>
                <AlertDescription>
                  You must be an admin to access this page. Please sign in with
                  a @dreamcollegepath.com email address.
                </AlertDescription>
              </Alert>
            )}
            {success === "signup" && (
              <Alert
                variant="default"
                className="border-green-500 text-green-700 [&>svg]:text-green-700"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Signup Successful</AlertTitle>
                <AlertDescription>
                  You can now log in with your new account.
                </AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !email || !password}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col items-center justify-center gap-4 text-sm">
            <p>
              Don't have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  User,
} from "firebase/auth";
import { app } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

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
  const [isLoading, setIsLoading] = useState(false);
  const error = searchParams.get("error");

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email?.endsWith("@dreamcollegepath.com")) {
        // Admin user
        const success = await handleLogin(user);
        if (success) {
          router.push("/admin");
        } else {
          throw new Error("Admin login failed.");
        }
      } else {
        // Student user
        const success = await handleLogin(user);
        if (success) {
          router.push("/");
        } else {
          throw new Error("Student login failed.");
        }
      }
    } catch (error: any) {
      console.error("Authentication error:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description:
          error.code === "auth/popup-closed-by-user"
            ? "Login cancelled."
            : "An error occurred during sign-in. Please try again.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex h-full items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">
            Welcome to DCP TutorAI
          </CardTitle>
          <CardDescription>
            Sign in to access your student or admin dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error === "admin-required" && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Access Denied</AlertTitle>
              <AlertDescription>
                You must be an admin to access this page. Please sign in with a
                @dreamcollegepath.com email address.
              </AlertDescription>
            </Alert>
          )}
          <Button
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in with Google"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}


'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/common/logo';
import { Mail, Lock, Eye, EyeOff, Loader2, User } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';

const schema = z.object({
  email: z
    .string()
    .email({ message: 'Enter a valid email' })
    .refine((email) => email.endsWith('@dreamcollegepath.com'), {
      message: 'Only @dreamcollegepath.com emails can log in here',
    }),
  password: z
    .string()
    .min(1, { message: 'Password is required' }),
});

type SignInFormValues = z.infer<typeof schema>;

export default function AdminSignInPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
  });

  const { register, handleSubmit, formState: { errors, isValid } } = form;

  const handleLogin = async (user: FirebaseUser) => {
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        throw new Error('Failed to create session');
      }
      return true;
    } catch (error) {
      console.error('Login error:', error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
      return false;
    }
  };

  const handleSignIn = async (values: SignInFormValues) => {
    setIsLoading(true);
    const auth = getAuth(app);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );

      if (!userCredential.user.email_verified) {
        toast({
          variant: 'destructive',
          title: 'Verification Needed',
          description: 'Please verify your email address before logging in.',
        });
        setIsLoading(false);
        return;
      }
      
      const success = await handleLogin(userCredential.user);
      if (success) {
        router.push('/admin');
      }

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Invalid credentials. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-4">
      <div className="w-full max-w-md">
         <div className="mb-4 flex justify-center">
            <div className="flex items-center gap-2">
                <Logo className="text-indigo-600 h-8 w-8" />
                <span className="text-2xl font-bold text-slate-800">DCP TutorAI</span>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg w-full">
            <div className="flex mb-6 rounded-lg bg-slate-100 p-1">
                <button
                    onClick={() => router.push('/login')}
                    className="w-1/2 px-4 py-1.5 text-sm font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md"
                >
                    Student
                </button>
                <button
                    className="w-1/2 px-4 py-1.5 text-sm font-medium bg-white text-indigo-600 shadow-sm rounded-md"
                >
                    Admin
                </button>
            </div>
            
            <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Admin Sign In</h1>
                <p className="text-slate-500 mt-1">
                Access the admin dashboard.
                </p>
            </div>

            <form onSubmit={handleSubmit(handleSignIn)} className="space-y-5">
                <div className="space-y-2">
                    <label
                        htmlFor="email"
                        className="text-sm font-medium text-slate-700"
                    >
                        Email
                    </label>
                    <div className="relative">
                        <Mail
                        className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                        />
                        <Input
                        id="email"
                        type="email"
                        placeholder="admin@dreamcollegepath.com"
                        className="pl-10"
                        {...register('email')}
                        aria-invalid={!!errors.email}
                        />
                    </div>
                    {errors.email && (
                        <p className="text-xs text-red-500">{errors.email.message}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                         <label
                            htmlFor="password"
                            className="text-sm font-medium text-slate-700"
                        >
                            Password
                        </label>
                         <Link href="#" className="text-sm text-indigo-600 hover:underline">
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <Lock
                        className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                        />
                        <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="pl-10"
                        {...register('password')}
                        aria-invalid={!!errors.password}
                        />
                        <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5 text-slate-400" />
                        ) : (
                            <Eye className="h-5 w-5 text-slate-400" />
                        )}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="text-xs text-red-500">{errors.password.message}</p>
                    )}
                </div>
                
                <Button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                    disabled={!isValid || isLoading}
                >
                    {isLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Sign In
                </Button>
            </form>
            
            <p className="mt-6 text-center text-sm text-slate-600">
                Don't have an admin account?{' '}
                <Link href="/signup" className="font-semibold text-indigo-600 hover:underline">
                Sign Up
                </Link>
            </p>
        </div>
      </div>
    </div>
  );
}

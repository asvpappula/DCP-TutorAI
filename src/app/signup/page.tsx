
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { app } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/common/logo';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const schema = z
  .object({
    email: z.string().email({ message: 'Enter a valid email' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type Role = 'student' | 'admin';
type SignUpFormValues = z.infer<typeof schema>;


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [role, setRole] = useState<Role>('student');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const { register, handleSubmit, formState: { errors, isValid } } = form;

  const handleSignUp = async (values: SignUpFormValues) => {
    setIsLoading(true);

    if (role === 'admin' && !values.email.endsWith('@dreamcollegepath.com')) {
      form.setError(
        'email',
        { type: 'manual', message: 'Admin accounts require a @dreamcollegepath.com email' }
      );
      setIsLoading(false);
      return;
    }

    const auth = getAuth(app);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      await sendEmailVerification(userCredential.user);
      toast({
        title: 'Account created.',
        description: 'Verification email sent. Please check your inbox.',
      });
      // In a real app, you might want to redirect after a short delay
      setTimeout(() => {
        router.push(role === 'admin' ? '/admin/login' : '/login');
      }, 2000)
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        form.setError('email', { type: 'manual', message: 'This email is already in use' });
      } else {
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: error.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    const auth = getAuth(app);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      if (role === 'admin' && (!user.email || !user.email.endsWith('@dreamcollegepath.com'))) {
        await user.delete();
        toast({
            variant: 'destructive',
            title: 'Admin Access Restricted',
            description: 'Only users with a @dreamcollegepath.com email can sign up as an admin.',
        });
        await auth.signOut();
      } else {
        toast({
          title: 'Account created!',
          description: "You've successfully signed up with Google.",
        });
        router.push(role === 'admin' ? '/admin' : '/');
      }
    } catch (error: any) {
       toast({
          variant: 'destructive',
          title: 'Google Sign-Up Failed',
          description: 'Could not complete sign up with Google. Please try again.',
        });
    } finally {
      setIsGoogleLoading(false);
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
            <div className="flex items-center justify-between mb-6">
                <div className="flex rounded-lg bg-slate-100 p-1">
                    <button
                        onClick={() => router.push('/login')}
                        className="px-4 py-1.5 text-sm font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md"
                    >
                        Sign In
                    </button>
                    <button
                        className="px-4 py-1.5 text-sm font-medium bg-white text-indigo-600 shadow-sm rounded-md"
                    >
                        Sign Up
                    </button>
                </div>
                 <div className="p-1 bg-slate-100 rounded-lg flex text-sm">
                    <button
                    onClick={() => setRole('student')}
                    className={cn(
                        "py-1 px-3 rounded-md transition-colors",
                        role === 'student' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:bg-slate-200'
                    )}
                    >
                    Student
                    </button>
                    <button
                    onClick={() => setRole('admin')}
                    className={cn(
                        "py-1 px-3 rounded-md transition-colors",
                        role === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:bg-slate-200'
                    )}
                    >
                    Admin
                    </button>
                </div>
            </div>

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-900">
              Create your account
            </h1>
            <p className="text-slate-500 mt-1">
              Sign up to get started with DCP TutorAI.
            </p>
          </div>

          <form onSubmit={handleSubmit(handleSignUp)} className="space-y-5">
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
                  placeholder="your@email.com"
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
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-700"
              >
                Password
              </label>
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
              <p className="text-xs text-slate-500">Must be at least 8 characters.</p>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirm-password"
                className="text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="pl-10"
                  {...register('confirmPassword')}
                  aria-invalid={!!errors.confirmPassword}
                />
                 <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-slate-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-slate-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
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
              Create Account
            </Button>
          </form>
          
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-300" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-500">Or continue with</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignUp}
            disabled={isGoogleLoading}
          >
            {isGoogleLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <svg
                className="mr-2 h-4 w-4"
                aria-hidden="true"
                focusable="false"
                data-prefix="fab"
                data-icon="google"
                role="img"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 488 512"
              >
                <path
                  fill="currentColor"
                  d="M488 261.8C488 403.3 381.5 512 244 512 109.8 512 0 402.2 0 256S109.8 0 244 0c73 0 135.7 28.7 182.5 73.4l-78.6 78.6C324.7 112.3 287.5 96 244 96c-85.6 0-154.5 68.9-154.5 160s68.9 160 154.5 160c97.2 0 131.3-72.8 136.8-109.9H244V261.8h244z"
                ></path>
              </svg>
            )}
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

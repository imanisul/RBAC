'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Mail, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/providers/AuthProvider';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isAuthLoading && user) {
      if (user.role === 'ADMIN') router.replace('/admin');
      else if (user.role === 'MANAGER') router.replace('/manager');
      else router.replace('/employee');
    }
  }, [isAuthenticated, isAuthLoading, user, router]);

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      await login(data);
      toast.success('Welcome back!');
      // Redirection is handled by the useEffect above when user state updates
    } catch (err: unknown) {
      const error = err as import('@/types').ApiError;
      const message = error.response?.data?.message || 'Failed to login. Please check your credentials.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent flash of login form while checking auth status
    if (isAuthLoading || isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center" suppressHydrationWarning>
          <div className="skeleton w-12 h-12 rounded-full" suppressHydrationWarning />
        </div>
      );
    }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-float" />
      <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-purple-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] bg-emerald-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-float" style={{ animationDelay: '4s' }} />

      <div className="w-full max-w-md relative z-10">
        <div className="glass-card rounded-3xl p-8 sm:p-10 shadow-2xl animate-slide-up">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-brand rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/30 mb-4 text-white">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-3xl font-black text-white tracking-wide neon-text">NexaCRM</h1>
            <p className="text-slate-400 text-sm mt-2 font-medium">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              icon={<Mail size={18} />}
              {...register('email')}
              error={errors.email?.message}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={<Lock size={18} />}
              {...register('password')}
              error={errors.password?.message}
            />

            <Button
              type="submit"
              className="w-full h-11 text-base mt-2"
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="bg-brand-500/10 text-brand-200 border border-brand-500/20 text-xs p-4 rounded-xl flex flex-col gap-2">
              <p className="font-bold text-brand-300">Development Credentials:</p>
              <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <span>Admin:</span> <span className="font-mono text-white">admin@nexacrm.local</span>
                <span>Manager:</span> <span className="font-mono text-white">manager@nexacrm.local</span>
                <span>Employee:</span> <span className="font-mono text-white">employee@nexacrm.local</span>
                <span className="mt-1 col-span-2 text-brand-300">Password: <span className="font-mono text-white">Admin@12345</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';

export default function DashboardRedirectPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace('/login');
      } else {
        switch (user?.role) {
          case UserRole.ADMIN:
            router.replace('/admin');
            break;
          case UserRole.MANAGER:
            router.replace('/manager');
            break;
          case UserRole.EMPLOYEE:
            router.replace('/employee');
            break;
          default:
            router.replace('/login');
        }
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  // Stable, deterministic loading state (rendered the same on Server and Client)
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c]" suppressHydrationWarning>
      <div className="flex flex-col items-center space-y-4" suppressHydrationWarning>
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium animate-pulse">Redirecting to your workspace...</p>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Redirect to login if not authenticated or not EMPLOYEE
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace('/login');
      } else if (user?.role !== UserRole.EMPLOYEE) {
        // Redirect non-employees to their respective dashboards
        const target = user?.role === UserRole.ADMIN ? '/admin' : '/manager';
        router.replace(target);
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    const t = setTimeout(() => setIsSidebarOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  if (isLoading || !isAuthenticated || user?.role !== UserRole.EMPLOYEE) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="skeleton w-12 h-12 rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="lg:pl-64 flex flex-col min-h-screen transition-all duration-300">
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in overflow-x-hidden">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { UserRole } from '@/types';

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    const t = setTimeout(() => setIsSidebarOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <ProtectedRoute allowedRoles={[UserRole.EMPLOYEE]}>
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
    </ProtectedRoute>
  );
}

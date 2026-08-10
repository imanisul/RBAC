'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  Activity,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';
import { cn } from '@/components/ui/Button';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Users', href: '/users', icon: Users, roles: [UserRole.ADMIN] },
    { name: 'Projects', href: '/projects', icon: Briefcase, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Audit Logs', href: '/audit-logs', icon: Activity, roles: [UserRole.ADMIN, UserRole.MANAGER] },
  ];

  const filteredNavigation = navigation.filter((item) => item.roles.includes(user.role));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar component */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-slate-300 transition-transform duration-300 ease-in-out flex flex-col',
          !isOpen && '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo area */}
        <div className="h-16 flex items-center px-6 bg-slate-950/50 border-b border-slate-800">
          <ShieldCheck className="text-blue-500 mr-3" size={24} />
          <span className="text-white text-lg font-bold tracking-wide">NexaCRM</span>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-3">
            Menu
          </div>
          {filteredNavigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                  isActive 
                    ? 'bg-blue-600/10 text-blue-400' 
                    : 'hover:bg-slate-800 hover:text-white'
                )}
                onClick={() => setIsOpen(false)} // Close on mobile click
              >
                <item.icon 
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0 transition-colors',
                    isActive ? 'text-blue-500' : 'text-slate-400 group-hover:text-slate-300'
                  )} 
                />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Bottom actions */}
        <div className="p-4 bg-slate-950/50 border-t border-slate-800">
          <div className="flex items-center px-3 py-2 mb-4 bg-slate-800/50 rounded-lg">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center px-3 py-2 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

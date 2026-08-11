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
  ShieldCheck,
  Settings,
  User as UserIcon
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

  const getBasePath = (role: string) => {
    if (role === UserRole.ADMIN) return '/admin';
    if (role === UserRole.MANAGER) return '/manager';
    return '/employee';
  };
  const basePath = getBasePath(user.role);

  const navigation = [
    { name: 'Dashboard', href: `${basePath}`, icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Users', href: `${basePath}/users`, icon: Users, roles: [UserRole.ADMIN] },
    { name: 'Projects', href: `${basePath}/projects`, icon: Briefcase, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Tasks', href: `${basePath}/tasks`, icon: CheckSquare, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Team', href: `${basePath}/team`, icon: Users, roles: [UserRole.MANAGER] },
    { name: 'Audit Logs', href: `${basePath}/audit-logs`, icon: Activity, roles: [UserRole.ADMIN] },
    { name: 'Profile', href: `${basePath}/profile`, icon: UserIcon, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE] },
    { name: 'Settings', href: `${basePath}/settings`, icon: Settings, roles: [UserRole.ADMIN] },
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
          'fixed top-0 left-0 z-50 h-screen w-64 glass-card border-r-0 rounded-none transition-transform duration-300 ease-in-out flex flex-col',
          !isOpen && '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo area */}
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center mr-3 shadow-lg shadow-brand-500/30">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <span className="text-white text-xl font-bold tracking-wide text-gradient neon-text">NexaCRM</span>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-2">
            Main Navigation
          </div>
          {filteredNavigation.map((item) => {
            // Need to match exactly for Dashboard so /admin doesn't highlight everything
            const isDashboard = item.name === 'Dashboard';
            const isActive = isDashboard ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden',
                  isActive 
                    ? 'text-white shadow-lg shadow-brand-500/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}
                onClick={() => setIsOpen(false)} // Close on mobile click
              >
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-brand-600/40 to-brand-400/10 opacity-100" />
                )}
                <item.icon 
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0 transition-all duration-300 relative z-10',
                    isActive ? 'text-brand-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.8)]' : 'text-slate-500 group-hover:text-slate-300'
                  )} 
                />
                <span className="relative z-10">{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom actions */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center px-4 py-3 mb-4 bg-white/5 rounded-xl border border-white/5 backdrop-blur-sm">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <p className="text-xs text-brand-400 font-medium truncate capitalize tracking-wide">{user.role.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center justify-center px-4 py-3 text-sm font-medium text-slate-400 rounded-xl hover:bg-danger-500/10 hover:text-danger-400 border border-transparent hover:border-danger-500/20 transition-all duration-300 group"
          >
            <LogOut className="mr-2 h-4 w-4 group-hover:animate-slide-in-right" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

'use client';

import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';

interface NavbarProps {
  onMenuClick: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <header className="h-20 glass border-b-0 sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8 mb-6 mt-4 mx-4 sm:mx-6 lg:mx-8 rounded-2xl">
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="p-2 mr-4 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 lg:hidden focus:outline-none transition-all duration-300"
        >
          <Menu size={24} />
        </button>
      </div>

      <div className="flex items-center space-x-6">
        {/* Notifications (Mock UI) */}
        <button className="p-2 rounded-xl text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 relative focus:outline-none transition-all duration-300">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
        </button>

        <div className="h-8 w-px bg-white/10 mx-2 hidden sm:block"></div>

        {/* User profile */}
        <div className="flex items-center gap-4 cursor-pointer group rounded-full pl-2 pr-1 py-1 hover:bg-white/5 border border-transparent hover:border-white/10 transition-all duration-300">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">{user.name}</span>
            <Badge variant="info" className="text-[10px] px-2 py-0.5 mt-0.5 bg-brand-500/20 text-brand-300 border border-brand-500/30">
              {user.role}
            </Badge>
          </div>
          <div className="ring-2 ring-brand-500/50 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            <Avatar name={user.name} size="sm" />
          </div>
        </div>
      </div>
    </header>
  );
}

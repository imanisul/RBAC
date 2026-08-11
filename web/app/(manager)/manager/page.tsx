'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Users, 
  Briefcase, 
  CheckSquare, 
  Clock, 
  TrendingUp,
  AlertCircle,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { useAuth } from '@/providers/AuthProvider';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { formatDistanceToNow } from 'date-fns';

const StatCard = ({ title, value, icon: Icon, colorClass, isLoading }: { title: string; value: string | number | undefined; icon: React.ElementType; colorClass: string; isLoading?: boolean }) => (
  <div className="glass-card rounded-2xl overflow-hidden animate-fade-in group relative">
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="p-6 relative z-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{title}</p>
          <h3 className="text-4xl font-black text-white drop-shadow-md">
            {isLoading ? <div className="skeleton h-10 w-20 rounded-lg" /> : value || 0}
          </h3>
        </div>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${colorClass} group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={28} className="text-white drop-shadow-md" />
        </div>
      </div>
    </div>
  </div>
);

export default function ManagerDashboardPage() {
  const { user } = useAuth();
  
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardService.getStats,
  });

  if (!user) return null;

  const stats = response?.data;


  return (
    <div className="space-y-6">
      <PageHeader 
        title={`Welcome back, ${user.name.split(' ')[0]}!`}
        description="Here is your team's project overview."
      />

      {error && (
        <div className="bg-danger-500/10 text-danger-400 p-4 rounded-xl border border-danger-500/20 flex items-start">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <p>Failed to load dashboard statistics. Please try refreshing the page.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Team Projects" 
          value={stats?.totalProjects} 
          icon={Briefcase}
          colorClass="bg-gradient-to-br from-brand-500 to-brand-700 shadow-brand-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Active Tasks" 
          value={stats?.activeTasks} 
          icon={Activity}
          colorClass="bg-gradient-to-br from-purple-500 to-purple-700 shadow-purple-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Completed Tasks" 
          value={stats?.completedTasks} 
          icon={CheckCircle2}
          colorClass="bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Team Members" 
          value={stats?.teamSize} 
          icon={Users}
          colorClass="bg-gradient-to-br from-amber-500 to-amber-700 shadow-amber-500/40"
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Users, 
  Briefcase, 
  Clock, 
  ListTodo,
  TrendingUp,
  AlertCircle,
  Activity,
  CheckSquare
} from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { useAuth } from '@/providers/AuthProvider';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { formatDistanceToNow } from 'date-fns';
import { ClientOnly } from '@/components/layout/ClientOnly';

const StatCard = ({ title, value, icon: Icon, trend, trendLabel, colorClass, isLoading }: { title: string; value: string | number | undefined; icon: React.ElementType; trend?: number; trendLabel?: string; colorClass: string; isLoading?: boolean }) => (
  <div className="glass-card rounded-2xl overflow-hidden animate-fade-in group relative">
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="p-6 relative z-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{title}</p>
          <h3 className="text-4xl font-black text-white drop-shadow-md">
            {isLoading ? <div className="skeleton h-10 w-20 rounded-lg" /> : value ?? 0}
          </h3>
        </div>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${colorClass} group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={28} className="text-white drop-shadow-md" />
        </div>
      </div>
      {(trend !== undefined || trendLabel) && !isLoading && (
        <div className="mt-6 flex items-center text-sm font-medium">
          {trend !== undefined && (
            <span className={`flex items-center px-2 py-1 rounded-md ${trend > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'}`}>
              {trend > 0 && <TrendingUp size={14} className="mr-1.5" />}
              {trend > 0 ? '+' : ''}{trend}%
            </span>
          )}
          <span className="text-slate-500 ml-3">{trendLabel}</span>
        </div>
      )}
    </div>
  </div>
);

export default function AdminDashboardPage() {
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
        description="Here is your global administrative overview."
      />

      {error && (
        <div className="bg-danger-500/10 text-danger-400 p-4 rounded-xl border border-danger-500/20 flex items-start">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <p>Failed to load dashboard statistics. Please try refreshing the page.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Users" 
          value={stats?.totalUsers} 
          icon={Users}
          colorClass="bg-gradient-to-br from-brand-500 to-brand-700 shadow-brand-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Active Projects" 
          value={stats?.activeProjects} 
          icon={Briefcase}
          colorClass="bg-gradient-to-br from-purple-500 to-purple-700 shadow-purple-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Total Tasks" 
          value={stats?.totalTasks} 
          icon={ListTodo}
          colorClass="bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/40"
          isLoading={isLoading}
        />
        <StatCard 
          title="Pending Tasks" 
          value={stats?.pendingTasks} 
          icon={Clock}
          colorClass="bg-gradient-to-br from-amber-500 to-amber-700 shadow-amber-500/40"
          isLoading={isLoading}
        />
      </div>

      <div className="mt-8">
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions performed across the system</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="skeleton h-4 w-3/4" />
                      <div className="skeleton h-3 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : stats?.recentActivity && stats.recentActivity.length > 0 ? (
              <div className="space-y-6">
                {stats.recentActivity.map((log: { _id: string; action: string; user?: { name: string }; createdAt: string; resource?: string }) => (
                  <div key={log._id} className="flex items-start gap-4 relative group">
                    <div className="absolute left-5 top-10 bottom-[-1.5rem] w-px bg-slate-900/10 last:hidden" />
                    
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center flex-shrink-0 z-10 text-slate-400 group-hover:bg-brand-500/20 group-hover:text-brand-400 group-hover:border-brand-500/30 transition-colors duration-300">
                      {log.action.includes('CREATED') ? <CheckSquare size={18} /> : 
                       log.action.includes('DELETED') ? <AlertCircle size={18} /> : 
                       log.action.includes('LOGIN') ? <Users size={18} /> : 
                       <Activity size={18} />}
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-300">
                        <span className="font-bold text-white">{log.user?.name || 'System'}</span>
                        {' '}
                        {log.action.replace(/_/g, ' ').toLowerCase()}
                        {' '}
                        <span className="font-medium text-brand-300">{log.resource}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        <ClientOnly fallback={<span>Just now</span>}>
                          {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                        </ClientOnly>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <Activity className="mx-auto h-12 w-12 text-slate-600 mb-3" />
                <p>No recent activity found.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Users, 
  Briefcase, 
  CheckSquare, 
  Clock, 
  CheckCircle2, 
  ListTodo,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuth();
  
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardService.getStats,
  });

  if (!user) return null;

  const stats = response?.data;

  // Render stat card helper
  const StatCard = ({ title, value, icon: Icon, trend, trendLabel, colorClass }: any) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-slate-900">
              {isLoading ? <div className="skeleton h-9 w-16" /> : value || 0}
            </h3>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
            <Icon size={24} />
          </div>
        </div>
        {(trend || trendLabel) && !isLoading && (
          <div className="mt-4 flex items-center text-sm">
            {trend && (
              <span className={`flex items-center font-medium ${trend > 0 ? 'text-emerald-600' : 'text-slate-500'}`}>
                {trend > 0 && <TrendingUp size={16} className="mr-1" />}
                {trend}%
              </span>
            )}
            <span className="text-slate-500 ml-2">{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title={`Welcome back, ${user.name.split(' ')[0]}!`}
        description="Here's what's happening in your workspace today."
      />

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-start">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <p>Failed to load dashboard statistics. Please try refreshing the page.</p>
        </div>
      )}

      {/* Admin View */}
      {user.role === UserRole.ADMIN && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Users" 
            value={stats?.totalUsers} 
            icon={Users}
            trend={12}
            trendLabel="vs last month"
            colorClass="bg-blue-100 text-blue-600"
          />
          <StatCard 
            title="Active Projects" 
            value={stats?.activeProjects} 
            icon={Briefcase}
            trend={5}
            trendLabel="vs last month"
            colorClass="bg-violet-100 text-violet-600"
          />
          <StatCard 
            title="Total Tasks" 
            value={stats?.totalTasks} 
            icon={ListTodo}
            colorClass="bg-amber-100 text-amber-600"
          />
          <StatCard 
            title="Completed Tasks" 
            value={stats?.completedTasks} 
            icon={CheckSquare}
            colorClass="bg-emerald-100 text-emerald-600"
          />
        </div>
      )}

      {/* Manager View */}
      {user.role === UserRole.MANAGER && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="My Projects" 
            value={stats?.totalProjects} 
            icon={Briefcase}
            colorClass="bg-violet-100 text-violet-600"
          />
          <StatCard 
            title="Active Tasks" 
            value={stats?.activeTasks} 
            icon={Clock}
            colorClass="bg-blue-100 text-blue-600"
          />
          <StatCard 
            title="Completed Tasks" 
            value={stats?.completedTasks} 
            icon={CheckSquare}
            colorClass="bg-emerald-100 text-emerald-600"
          />
          <StatCard 
            title="Team Size" 
            value={stats?.teamSize} 
            icon={Users}
            colorClass="bg-orange-100 text-orange-600"
          />
        </div>
      )}

      {/* Employee View */}
      {user.role === UserRole.EMPLOYEE && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="My Tasks" 
            value={stats?.myTasks} 
            icon={ListTodo}
            colorClass="bg-blue-100 text-blue-600"
          />
          <StatCard 
            title="To Do" 
            value={stats?.todoTasks} 
            icon={CheckSquare}
            colorClass="bg-amber-100 text-amber-600"
          />
          <StatCard 
            title="In Progress" 
            value={stats?.inProgressTasks} 
            icon={Clock}
            colorClass="bg-violet-100 text-violet-600"
          />
          <StatCard 
            title="Completed" 
            value={stats?.completedTasks} 
            icon={CheckCircle2}
            colorClass="bg-emerald-100 text-emerald-600"
          />
        </div>
      )}

      {/* Recent Activity Section */}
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
                {stats.recentActivity.map((log: any) => (
                  <div key={log._id} className="flex items-start gap-4 relative">
                    {/* Connection line */}
                    <div className="absolute left-5 top-10 bottom-[-1.5rem] w-px bg-slate-200 last:hidden" />
                    
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 z-10 text-slate-500">
                      {log.action.includes('CREATED') ? <CheckSquare size={18} /> : 
                       log.action.includes('DELETED') ? <AlertCircle size={18} /> : 
                       log.action.includes('LOGIN') ? <Users size={18} /> : 
                       <Activity size={18} />}
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-900">
                        <span className="font-semibold">{log.userId?.name || 'System'}</span>
                        {' '}
                        {log.action.replace(/_/g, ' ').toLowerCase()}
                        {' '}
                        <span className="font-medium text-slate-700">{log.resource}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <Activity className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                <p>No recent activity found.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

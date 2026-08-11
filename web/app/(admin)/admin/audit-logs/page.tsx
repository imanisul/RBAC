'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Activity, Users, Shield, ShieldAlert, Monitor, Server, FileText } from 'lucide-react';
import { format } from 'date-fns';

import { auditLogService } from '@/services/auditLog.service';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';

export default function AuditLogsPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  
  // State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');


  // Fetch logs
  const { data: response, isLoading } = useQuery({
    queryKey: ['auditLogs', { page, search, action: actionFilter, resource: resourceFilter }],
    queryFn: () => auditLogService.getAuditLogs({ 
      page, 
      limit: 15, 
      search, 
      action: actionFilter,
      resource: resourceFilter
    }),
  });

  // Check permissions (Admin/Manager only)
  if (!currentUser || (currentUser.role !== UserRole.ADMIN && currentUser.role !== UserRole.MANAGER)) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-900">Access Denied</h2>
        <p className="text-slate-500 mt-2">You don&apos;t have permission to view audit logs.</p>
      </div>
    );
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on search
    queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
  };

  const logs = response?.data || [];
  const meta = response?.pagination;

  const getActionIcon = (action: string) => {
    if (action.includes('LOGIN')) return <Monitor className="w-4 h-4" />;
    if (action.includes('ROLE')) return <Shield className="w-4 h-4" />;
    if (action.includes('CREATED')) return <PlusIcon />;
    if (action.includes('UPDATED') || action.includes('CHANGED')) return <EditIcon />;
    if (action.includes('DELETED')) return <TrashIcon />;
    return <Activity className="w-4 h-4" />;
  };

  const getActionBadgeVariant = (action: string) => {
    if (action.includes('CREATED') || action.includes('LOGIN_SUCCESS')) return 'success';
    if (action.includes('UPDATED') || action.includes('CHANGED')) return 'info';
    if (action.includes('DELETED') || action.includes('FAILED')) return 'danger';
    return 'default';
  };

  const formatMetadata = (metadata: Record<string, unknown> | undefined | null) => {
    if (!metadata) return null;
    
    // Format JSON object into readable strings
    return Object.entries(metadata).map(([key, value]) => {
      // Don't show complex objects, just primitives or simple arrays
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) return null;
      
      const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
      return (
        <div key={key} className="text-xs text-slate-600 bg-slate-100 rounded px-2 py-1">
          <span className="font-medium text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span> {displayValue}
        </div>
      );
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Audit Logs"
        description="Track all system activity, user actions, and security events."
      />

      {/* Filters */}
      <Card className="p-4 flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by action, resource, or metadata..." 
              className="w-full h-10 pl-9 pr-4 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Select 
            className="w-full md:w-40"
            value={resourceFilter}
            onChange={(e) => {
              setResourceFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Resources', value: '' },
              { label: 'Users', value: 'user' },
              { label: 'Projects', value: 'project' },
              { label: 'Tasks', value: 'task' },
              { label: 'Auth', value: 'auth' },
            ]}
          />
          <Select 
            className="w-full md:w-40"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Actions', value: '' },
              { label: 'Created', value: 'CREATED' },
              { label: 'Updated', value: 'UPDATED' },
              { label: 'Deleted', value: 'DELETED' },
              { label: 'Logins', value: 'LOGIN' },
            ]}
          />
        </div>
      </Card>

      {/* Logs Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Timestamp</th>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Action</th>
                <th className="px-6 py-4 font-semibold">Resource</th>
                <th className="px-6 py-4 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-slate-500">Loading audit logs...</p>
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <Activity className="mx-auto h-8 w-8 text-slate-300 mb-3" />
                    No audit logs found matching your criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="bg-white hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      <div className="font-medium text-slate-700">{format(new Date(log.createdAt), 'MMM d, yyyy')}</div>
                      <div className="text-xs">{format(new Date(log.createdAt), 'h:mm:ss a')}</div>
                    </td>
                    <td className="px-6 py-4">
                      {log.userId ? (
                        <div className="flex items-center gap-3">
                          <Avatar name={(log.userId as { name: string }).name || 'System'} size="sm" />
                          <div>
                            <div className="font-medium text-slate-900">{(log.userId as { name: string }).name}</div>
                            <div className="text-xs text-slate-500">{log.ipAddress || 'Unknown IP'}</div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                            <Server className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">System</div>
                            <div className="text-xs text-slate-500">{log.ipAddress || 'Unknown IP'}</div>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getActionBadgeVariant(log.action)} className="flex w-fit items-center gap-1.5 px-2 py-1">
                        {getActionIcon(log.action)}
                        {log.action.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        {log.resource === 'user' && <Users className="w-4 h-4 text-blue-500" />}
                        {log.resource === 'project' && <FileText className="w-4 h-4 text-violet-500" />}
                        {log.resource === 'task' && <Activity className="w-4 h-4 text-emerald-500" />}
                        {log.resource === 'auth' && <Shield className="w-4 h-4 text-orange-500" />}
                        <span className="capitalize">{log.resource}</span>
                      </div>
                      {log.resourceId && (
                        <div className="text-[10px] text-slate-400 font-mono mt-1" title={log.resourceId}>
                          ID: {log.resourceId.substring(0, 8)}...
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {log.metadata && Object.keys(log.metadata).length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {formatMetadata(log.metadata)}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No additional details</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of <span className="font-medium">{meta.total}</span> logs
            </span>
            <div className="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page === meta.totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// Small icon components for the table
function PlusIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
}

function EditIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
}

function TrashIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
}

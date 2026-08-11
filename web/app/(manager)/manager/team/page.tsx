'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { userService } from '@/services/user.service';
import { UserRole } from '@/types';

export default function ManagerTeamPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['users', 'team'],
    queryFn: () => userService.getUsers({ limit: 50 }),
  });

  // Filter out admins
  const teamMembers = response?.data?.filter(u => u.role !== UserRole.ADMIN) || [];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Team"
        description="View and manage the members of your team."
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="skeleton w-12 h-12 rounded-full flex-shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : teamMembers.length === 0 ? (
        <Card className="py-16 text-center">
          <UsersIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No team members found</h3>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teamMembers.map((member) => (
            <Card key={member._id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar name={member.name} size="lg" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{member.name}</h3>
                    <p className="text-sm text-slate-500 truncate">{member.email}</p>
                    <div className="mt-2 flex gap-2">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        member.role === UserRole.MANAGER 
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {member.role.toLowerCase()}
                      </span>
                      {member.isActive ? (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

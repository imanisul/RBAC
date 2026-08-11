'use client';

import React from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/providers/AuthProvider';
import { User, Mail, Shield, Calendar, Save } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Profile updated successfully (Mock)');
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Profile"
        description="Manage your account settings and personal information."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center mb-4">
                  <User size={48} />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{user.name}</h3>
                <p className="text-sm text-brand-300 capitalize font-medium">{user.role.toLowerCase()}</p>
                <div className="mt-4 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20">
                  {user.isActive ? 'Active Account' : 'Inactive'}
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex items-center text-sm">
                  <Mail className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="text-slate-300">{user.email}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Shield className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="text-slate-300 capitalize">{user.role.toLowerCase()} Privileges</span>
                </div>
                <div className="flex items-center text-sm">
                  <Calendar className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="text-slate-300">Joined {format(new Date(user.createdAt), 'MMMM yyyy')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Full Name" defaultValue={user.name} />
                  <Input label="Email Address" defaultValue={user.email} disabled />
                </div>
                <Button type="submit"><Save className="w-4 h-4 mr-2"/> Save Changes</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your password to keep your account secure.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <Input label="Current Password" type="password" placeholder="••••••••" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="New Password" type="password" placeholder="••••••••" />
                  <Input label="Confirm New Password" type="password" placeholder="••••••••" />
                </div>
                <Button type="submit" variant="secondary">Update Password</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

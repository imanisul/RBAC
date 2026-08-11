'use client';

import React from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Shield, Clock, Server, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Settings saved successfully (Mock)');
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Settings"
        description="Manage global application settings and security."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Server className="w-5 h-5 mr-2 text-brand-400" />
                Application Settings
              </CardTitle>
              <CardDescription>Configure basic application information.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <Input label="Application Name" defaultValue="NexaCRM" />
                <Input label="Support Email" defaultValue="support@nexacrm.local" />
                <Select 
                  label="Timezone"
                  options={[
                    { label: 'UTC', value: 'UTC' },
                    { label: 'America/New_York', value: 'America/New_York' },
                    { label: 'Europe/London', value: 'Europe/London' },
                  ]}
                  defaultValue="UTC"
                />
                <Button type="submit"><Save className="w-4 h-4 mr-2"/> Save Changes</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2 text-brand-400" />
                Security Settings
              </CardTitle>
              <CardDescription>Configure authentication and security parameters.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <Select 
                  label="Session Security (Access Token Expiry)"
                  options={[
                    { label: '15 Minutes', value: '15m' },
                    { label: '1 Hour', value: '1h' },
                    { label: '24 Hours', value: '24h' },
                  ]}
                  defaultValue="15m"
                />
                <Select 
                  label="Refresh Token Expiry"
                  options={[
                    { label: '7 Days', value: '7d' },
                    { label: '30 Days', value: '30d' },
                  ]}
                  defaultValue="7d"
                />
                <Select 
                  label="Login Rate Limiting"
                  options={[
                    { label: 'Strict (5 attempts / 15 min)', value: 'strict' },
                    { label: 'Normal (10 attempts / 15 min)', value: 'normal' },
                    { label: 'Off', value: 'off' },
                  ]}
                  defaultValue="strict"
                />
                <Button type="submit"><Save className="w-4 h-4 mr-2"/> Save Security Settings</Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2 text-brand-400" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Version</p>
                  <p className="font-mono text-slate-200">v1.0.0-rc.1</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Environment</p>
                  <p className="font-mono text-emerald-400">production</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Database</p>
                  <p className="font-mono text-emerald-400">Connected (MongoDB)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
